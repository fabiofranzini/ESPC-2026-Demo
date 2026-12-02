import { createParser, type EventSourceMessage } from 'eventsource-parser';

export class InvalidEventStreamError extends Error {
  public constructor() {
    super('The response was not an event stream.');
    Object.setPrototypeOf(this, InvalidEventStreamError.prototype);
  }
}

export class EventStreamInterruptedError extends Error {
  public constructor() {
    super('The event stream ended before completion.');
    Object.setPrototypeOf(this, EventStreamInterruptedError.prototype);
  }
}

export async function awaitWithAbort<T>(operation: Promise<T>, signal: AbortSignal): Promise<T> {
  let onAbort!: () => void;
  const aborted = new Promise<never>((_resolve, reject) => {
    onAbort = () => reject(signal.reason);
    signal.addEventListener('abort', onAbort, { once: true });
    if (signal.aborted) onAbort();
  });
  try {
    const result = await Promise.race([operation, aborted]);
    signal.throwIfAborted();
    return result;
  } finally {
    signal.removeEventListener('abort', onAbort);
  }
}

/** Reads one SSE response. Returning true from onEvent marks authoritative completion. */
export async function readServerSentEvents(
  response: Response,
  signal: AbortSignal,
  onEvent: (event: EventSourceMessage) => boolean
): Promise<void> {
  signal.throwIfAborted();
  const contentType = response.headers.get('Content-Type');
  if (!response.body || contentType?.split(';')[0].trim().toLowerCase() !== 'text/event-stream') {
    throw new InvalidEventStreamError();
  }

  let complete = false;
  const events = createParser({
    onEvent: event => {
      if (!complete) {
        signal.throwIfAborted();
        complete = onEvent(event);
      }
    }
  });
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  try {
    for (;;) {
      let next: ReadableStreamReadResult<Uint8Array>;
      try {
        signal.throwIfAborted();
        next = await awaitWithAbort(reader.read(), signal);
      } catch {
        signal.throwIfAborted();
        throw new EventStreamInterruptedError();
      }
      events.feed(decoder.decode(next.value, { stream: !next.done }));
      if (complete) return;
      if (next.done) throw new EventStreamInterruptedError();
    }
  } finally {
    // Cancel resolves pending reads synchronously, but the upstream cleanup may still be pending.
    reader.cancel().catch(() => undefined);
    reader.releaseLock();
  }
}
