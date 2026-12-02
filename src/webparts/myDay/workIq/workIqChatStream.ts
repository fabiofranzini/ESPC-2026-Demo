import { z } from 'zod';

import { EventStreamInterruptedError, InvalidEventStreamError, readServerSentEvents } from '../services/serverSentEvents';

const conversationUpdate = z.object({
  state: z.string().optional(),
  turnCount: z.number().int(),
  messages: z.array(z.object({ text: z.string().nullish() }))
});

export class WorkIqRefusalError extends Error {
  public constructor() {
    super('Work IQ declined to generate this plan.');
    Object.setPrototypeOf(this, WorkIqRefusalError.prototype);
  }
}

export class WorkIqStreamInterruptedError extends Error {
  public constructor() {
    super('The Work IQ stream ended before the plan was complete.');
    Object.setPrototypeOf(this, WorkIqStreamInterruptedError.prototype);
  }
}

/** Reads one fresh conversation turn and returns only the authoritative assistant text. */
export async function readWorkIqChatStream(
  response: Response,
  prompt: string,
  signal: AbortSignal,
  onText: (text: string) => void
): Promise<string> {
  let finalText: string | undefined;
  let latestText: string | undefined;
  try {
    await readServerSentEvents(response, signal, ({ data }) => {
      const update = conversationUpdate.parse(JSON.parse(data));
      if (update.state === 'disengagedForRai') throw new WorkIqRefusalError();
      const text = update.messages.map(message => message.text)
        .filter((message): message is string => !!message?.trim() && message.trim() !== prompt.trim())
        .pop();
      if (update.turnCount > 0) {
        if (text === undefined) throw new Error('Work IQ returned no final answer.');
        finalText = text;
        return true;
      }
      if (text !== undefined && text !== latestText) {
        latestText = text;
        onText(text);
      }
      return false;
    });
  } catch (error) {
    if (error instanceof EventStreamInterruptedError) throw new WorkIqStreamInterruptedError();
    if (error instanceof InvalidEventStreamError) throw new Error('Work IQ did not return an event stream.');
    throw error;
  }
  return finalText!;
}
