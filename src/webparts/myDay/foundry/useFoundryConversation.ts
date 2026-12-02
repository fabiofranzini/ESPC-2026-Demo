import * as React from 'react';

import { FoundryChatError, type FoundryChat, type FoundryChatEvent, type FoundryChatMessage } from './foundryChat';
import type { IPlanSnapshot } from '../services/dashboardSnapshot';

type ToolActivity = Extract<FoundryChatEvent, { type: 'tool' }>;
type TurnStatus = 'sending' | 'processing' | 'answering' | 'complete' | 'stopped' | 'failed';

export interface IFoundryTurn {
  id: number;
  prompt: string;
  answer: string;
  summary: string;
  tools: ToolActivity[];
  status: TurnStatus;
  error?: FoundryChatError;
  retryAt?: number;
}

interface IActiveTurn {
  turn: IFoundryTurn;
  controller: AbortController;
  frame?: number;
}

export interface IFoundryConversation {
  turns: IFoundryTurn[];
  draft: string;
  setDraft: (value: string) => void;
  start: (prompt: string) => boolean;
  stop: () => void;
  retry: () => boolean;
  busy: boolean;
  retryable: boolean;
  retryWaiting: boolean;
}

const isRetryable = (error?: FoundryChatError): boolean =>
  error?.kind === 'transient' || error?.kind === 'timeout' || error?.kind === 'rate-limit';

export function useFoundryConversation(
  chat: FoundryChat | undefined, getSnapshot: () => IPlanSnapshot, visible: boolean, hostWindow?: Window
): IFoundryConversation {
  const [turns, setTurns] = React.useState<IFoundryTurn[]>([]);
  const [draft, setDraft] = React.useState('');
  const [retryReadyAt, setRetryReadyAt] = React.useState(0);
  const active = React.useRef<IActiveTurn>();
  const nextId = React.useRef(0);
  const last = turns[turns.length - 1];
  const retryAt = last?.retryAt;

  const publish = React.useCallback((turn: IFoundryTurn): void => {
    setTurns(current => current.map(item => item.id === turn.id ? turn : item));
  }, []);

  const cancel = React.useCallback((attempt: IActiveTurn): void => {
    active.current = undefined;
    attempt.controller.abort();
    if (attempt.frame !== undefined) hostWindow?.cancelAnimationFrame(attempt.frame);
  }, [hostWindow]);

  const stop = React.useCallback((): void => {
    const attempt = active.current;
    if (!attempt) return;
    cancel(attempt);
    publish({ ...attempt.turn, status: 'stopped' });
  }, [cancel, publish]);

  React.useLayoutEffect(() => { if (!visible) stop(); }, [visible, stop]);
  React.useLayoutEffect(() => () => {
    if (active.current) cancel(active.current);
  }, [cancel]);

  React.useEffect(() => {
    if (retryAt === undefined) return;
    let timer: ReturnType<typeof setTimeout>;
    const check = (): void => {
      const remaining = retryAt - Date.now();
      if (remaining <= 0) setRetryReadyAt(retryAt);
      else timer = setTimeout(check, Math.min(remaining, 2_147_483_647));
    };
    check();
    return () => clearTimeout(timer);
  }, [retryAt]);

  const start = (value: string, retryId?: number): boolean => {
    const prompt = value.trim();
    if (!visible || !chat || !prompt || active.current) return false;
    const id = retryId ?? ++nextId.current;
    const attempt: IActiveTurn = {
      controller: new AbortController(),
      turn: { id, prompt, answer: '', summary: '', tools: [], status: 'sending' }
    };
    active.current = attempt;
    if (retryId === undefined) setTurns(current => [...current, attempt.turn]);
    else publish(attempt.turn);

    const messages: FoundryChatMessage[] = [];
    for (const turn of turns) {
      if (turn.id < id && turn.status === 'complete') {
        messages.push({ role: 'user', content: turn.prompt }, { role: 'assistant', content: turn.answer });
      }
    }
    messages.push({ role: 'user', content: prompt });

    const receive = (event: FoundryChatEvent): void => {
      if (active.current !== attempt) return;
      const turn = attempt.turn;
      switch (event.type) {
        case 'processing':
          if (turn.status === 'sending') attempt.turn = { ...turn, status: 'processing' };
          break;
        case 'text':
          attempt.turn = { ...turn, answer: event.text, status: 'answering' };
          break;
        case 'summary':
          attempt.turn = { ...turn, summary: event.text };
          break;
        case 'tool': {
          const knownTool = turn.tools.some(tool => tool.id === event.id);
          const tools = knownTool
            ? turn.tools.map(tool => tool.id === event.id ? event : tool)
            : [...turn.tools, event];
          attempt.turn = { ...turn, tools };
          break;
        }
      }
      if (attempt.frame !== undefined) return;
      if (!hostWindow?.requestAnimationFrame) publish(attempt.turn);
      else attempt.frame = hostWindow.requestAnimationFrame(() => {
        attempt.frame = undefined;
        if (active.current === attempt) publish(attempt.turn);
      });
    };

    const finish = (status: 'complete' | 'failed', error?: FoundryChatError): void => {
      if (active.current !== attempt) return;
      active.current = undefined;
      if (attempt.frame !== undefined) hostWindow?.cancelAnimationFrame(attempt.frame);
      const retryAt = error?.retryAfterMs ? Date.now() + error.retryAfterMs : undefined;
      const turn = error?.kind === 'refusal' ? { ...attempt.turn, answer: '', summary: '' } : attempt.turn;
      publish({ ...turn, status, error, retryAt });
    };
    Promise.resolve().then(async () => {
      if (active.current !== attempt) return;
      await chat(getSnapshot(), messages, attempt.controller.signal, receive);
      finish('complete');
    }).catch((error: unknown) => {
      finish('failed', error instanceof FoundryChatError ? error : new FoundryChatError('transient'));
    });
    return true;
  };

  const retry = (): boolean => {
    if (last?.status !== 'failed' || !isRetryable(last.error) || (retryAt ?? 0) > Date.now()) return false;
    return start(last.prompt, last.id);
  };

  return {
    turns, draft, setDraft, start, stop, retry,
    busy: last?.status === 'sending' || last?.status === 'processing' || last?.status === 'answering',
    retryable: last?.status === 'failed' && isRetryable(last.error),
    retryWaiting: retryAt !== undefined && retryAt !== retryReadyAt && retryAt > Date.now()
  };
}
