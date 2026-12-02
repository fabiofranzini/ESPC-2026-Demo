import { FOUNDRY_CHAT_CONFIG } from './foundryChatConfig';
import { FoundryChatError, streamFoundryChat, type FoundryChatMessage } from './foundryChat';
import type { IPlanSnapshot } from '../services/dashboardSnapshot';

const { TextEncoder: NodeEncoder, TextDecoder: NodeDecoder } =
  jest.requireActual<{ TextEncoder: typeof TextEncoder; TextDecoder: typeof TextDecoder }>('node:util');
Object.assign(globalThis, { TextEncoder: NodeEncoder, TextDecoder: NodeDecoder });

const snapshot: IPlanSnapshot = {
  now: '2026-12-02T09:00:00Z', timeZone: 'Europe/Amsterdam',
  meetings: [], tasks: [], mail: [], news: []
};
const history: FoundryChatMessage[] = [
  { role: 'user', content: 'What is my priority?' },
  { role: 'assistant', content: 'Review the agenda.' },
  { role: 'user', content: 'When should I start?' }
];
const getToken = async (): Promise<string> => 'delegated-token';
const completed = { type: 'response.completed', response: { status: 'completed' } };
const delta = (text: string): object => ({
  type: 'response.output_text.delta', item_id: 'message', output_index: 0, content_index: 0, delta: text
});

function eventStream(events: object[], holdOpen = false): {
  response: object; cancel: jest.Mock; releaseLock: jest.Mock; read: jest.Mock;
} {
  const encoded = new TextEncoder().encode(events.map(event => 'data: ' + JSON.stringify(event) + '\r\n\r\n').join(''));
  const chunks: Uint8Array[] = [];
  for (let offset = 0; offset < encoded.length; offset += 7) chunks.push(encoded.subarray(offset, offset + 7));
  const read = jest.fn(async () => {
    const value = chunks.shift();
    if (value) return { value, done: false };
    if (holdOpen) return new Promise(() => undefined);
    return { done: true };
  });
  const cancel = jest.fn(async () => undefined);
  const releaseLock = jest.fn();
  const response = {
    ok: true, headers: { get: () => 'text/event-stream; charset=utf-8' },
    body: { getReader: () => ({ read, cancel, releaseLock }) }
  };
  return { response, cancel, releaseLock, read };
}

test('posts completed history and puts the current snapshot only in the newest user message', async () => {
  const stream = eventStream([delta('Start at noon.'), completed]);
  const request = jest.fn().mockResolvedValue(stream.response);
  const messages = history.map(message => ({ ...message }));
  Object.assign(messages[1], { activity: 'private activity' });
  await streamFoundryChat(snapshot, messages, new AbortController().signal, getToken, jest.fn(), request);

  expect(FOUNDRY_CHAT_CONFIG.audience).toBe('https://ai.azure.com');
  expect(request).toHaveBeenCalledTimes(1);
  expect(request).toHaveBeenCalledWith(
    'https://my-day-mock-resource.services.ai.azure.com/api/projects/my-day-mock/agents/plan-my-day/endpoint/protocols/openai/responses?api-version=v1',
    expect.objectContaining({
      method: 'POST', credentials: 'omit', redirect: 'error',
      headers: expect.objectContaining({ Authorization: 'Bearer delegated-token', Accept: 'text/event-stream' })
    })
  );
  const body = JSON.parse((request.mock.calls[0][1] as RequestInit).body as string);
  expect(body).toEqual({ stream: true, store: false, input: [
    history[0], history[1], { role: 'user', content: expect.stringContaining(history[2].content) }
  ] });
  expect(body.input[2].content).toContain(JSON.stringify(snapshot));
  expect(body.input[2].content).toContain('read-only');
});

test('accumulates UTF-8 output and provider summaries and stops on authoritative completion', async () => {
  const stream = eventStream([
    { type: 'response.created' },
    { type: 'response.reasoning_text.delta', delta: 'private chain of thought' },
    { type: 'response.reasoning_summary_text.delta', item_id: 'reason', summary_index: 0, delta: 'Résumé ' },
    { type: 'response.in_progress' }, { type: 'response.in_progress' },
    { type: 'response.reasoning_summary_text.delta', item_id: 'reason', summary_index: 0, delta: '✅' },
    delta('Café '), delta('☕'),
    completed, delta('unexpected trailing text')
  ], true);
  const onEvent = jest.fn();
  await streamFoundryChat(snapshot, history, new AbortController().signal, getToken, onEvent,
    jest.fn().mockResolvedValue(stream.response));
  expect(onEvent.mock.calls.map(([event]) => event)).toEqual([
    { type: 'summary', text: 'Résumé ' }, { type: 'processing' }, { type: 'summary', text: 'Résumé ✅' },
    { type: 'text', text: 'Café ' }, { type: 'text', text: 'Café ☕' }
  ]);
  expect(stream.cancel).toHaveBeenCalledTimes(1);
  expect(stream.releaseLock).toHaveBeenCalledTimes(1);
});

test('shows only stable labels and lifecycle status for recognized provider tool events', async () => {
  const id = 'search';
  const stream = eventStream([
    { type: 'response.output_item.added', item: { type: 'web_search_call', id, query: 'private query' } },
    { type: 'response.web_search_call.searching', item_id: id },
    { type: 'response.web_search_call.completed', item_id: id },
    { type: 'response.function_call_arguments.delta', item_id: id, delta: 'private arguments' },
    { type: 'response.output_item.added', item: { type: 'unrecognized_call', id: 'mystery', name: 'private name' } },
    { type: 'response.future_event', item: { payload: true }, text: { nested: true } },
    delta('Done.'), completed
  ]);
  const onEvent = jest.fn();
  await streamFoundryChat(snapshot, history, new AbortController().signal, getToken, onEvent,
    jest.fn().mockResolvedValue(stream.response));
  expect(onEvent.mock.calls.map(([event]) => event)).toEqual([
    { type: 'tool', id, label: 'Web search', status: 'requested' },
    { type: 'tool', id, label: 'Web search', status: 'running' },
    { type: 'tool', id, label: 'Web search', status: 'completed' },
    { type: 'text', text: 'Done.' }
  ]);
});

test('uses official terminal output and summary parts when no deltas arrived', async () => {
  const stream = eventStream([{
    type: 'response.completed', response: {
      status: 'completed', output: [
        {
          type: 'reasoning',
          content: [{ type: 'reasoning_text', text: 'private' }],
          summary: [{ type: 'summary_text', text: 'Compared inbox and calendar.' }]
        },
        { type: 'message', role: 'assistant', content: [{ type: 'output_text', text: 'Clear the inbox.' }] }
      ]
    }
  }]);
  const onEvent = jest.fn();
  await streamFoundryChat(snapshot, history, new AbortController().signal, getToken, onEvent,
    jest.fn().mockResolvedValue(stream.response));
  expect(onEvent.mock.calls).toEqual([
    [{ type: 'summary', text: 'Compared inbox and calendar.' }],
    [{ type: 'text', text: 'Clear the inbox.' }]
  ]);
});

test('uses the authoritative terminal status for provider tool items', async () => {
  const tool = { type: 'web_search_call', id: 'tool' };
  const stream = eventStream([
    { type: 'response.output_item.added', item: tool },
    delta('Done.'),
    { type: 'response.completed', response: {
      status: 'completed', output: [{ ...tool, status: 'completed' }, { ...tool, id: 'other', status: 'failed' }]
    } }
  ]);
  const onEvent = jest.fn();
  await streamFoundryChat(snapshot, history, new AbortController().signal, getToken, onEvent,
    jest.fn().mockResolvedValue(stream.response));
  expect(onEvent.mock.calls.filter(([event]) => event.type === 'tool').map(([event]) => event)).toEqual([
    { type: 'tool', id: 'tool', label: 'Web search', status: 'requested' },
    { type: 'tool', id: 'tool', label: 'Web search', status: 'completed' },
    { type: 'tool', id: 'other', label: 'Web search', status: 'failed' }
  ]);
});

test.each([
  [401, 'access'], [403, 'access'], [408, 'timeout'], [429, 'rate-limit'],
  [500, 'transient'], [503, 'transient'], [400, 'invalid']
])('classifies HTTP %i with a safe error', async (status, kind) => {
  const request = jest.fn().mockResolvedValue({ ok: false, status, headers: { get: () => '4' } });
  const call = streamFoundryChat(snapshot, history, new AbortController().signal, getToken, jest.fn(), request);
  await expect(call).rejects.toBeInstanceOf(FoundryChatError);
  await expect(call).rejects.toMatchObject({ kind, retryAfterMs: status === 429 ? 4000 : undefined });
  expect(request).toHaveBeenCalledTimes(1);
});

test.each([
  ['refusal', { type: 'response.refusal.delta', delta: 'private provider content' }, 'refusal'],
  ['provider throttle', { type: 'error', code: 'rate_limit_exceeded' }, 'rate-limit'],
  ['filtered response', { type: 'response.incomplete', response: { incomplete_details: { reason: 'content_filter' } } }, 'refusal'],
  ['premature end', { type: 'response.in_progress' }, 'transient'],
  ['unusable completion', completed, 'invalid']
])('classifies %s without replaying the request', async (_label, event, kind) => {
  const stream = eventStream([event]);
  const request = jest.fn().mockResolvedValue(stream.response);
  await expect(streamFoundryChat(snapshot, history, new AbortController().signal, getToken, jest.fn(), request))
    .rejects.toMatchObject({ kind });
  expect(request).toHaveBeenCalledTimes(1);
  expect(stream.cancel).toHaveBeenCalledTimes(1);
});

test('preserves rate-limit metadata inside a successful HTTP stream', async () => {
  const stream = eventStream([
    { type: 'error', error: { type: 'too_many_requests', code: 'no_capacity', headers: { 'Retry-After': '4' } } }
  ]);
  await expect(streamFoundryChat(snapshot, history, new AbortController().signal, getToken, jest.fn(),
    jest.fn().mockResolvedValue(stream.response))).rejects.toMatchObject({ kind: 'rate-limit', retryAfterMs: 4000 });
});

test('offers recovery when the model deployment is temporarily disabled', async () => {
  const response = {
    ok: false, status: 404, json: async () => ({ error: { code: 'deployment_disabled' } })
  };
  await expect(streamFoundryChat(snapshot, history, new AbortController().signal, getToken, jest.fn(),
    jest.fn().mockResolvedValue(response))).rejects.toMatchObject({ kind: 'transient' });
});

test('cancels a pending read and suppresses further callbacks', async () => {
  const controller = new AbortController();
  const stream = eventStream([delta('Partial')], true);
  const onEvent = jest.fn(() => setTimeout(() => controller.abort(), 0));
  await expect(streamFoundryChat(snapshot, history, controller.signal, getToken, onEvent,
    jest.fn().mockResolvedValue(stream.response))).rejects.toMatchObject({ name: 'AbortError' });
  expect(onEvent.mock.calls).toEqual([[{ type: 'text', text: 'Partial' }]]);
  expect(stream.cancel).toHaveBeenCalledTimes(1);
  expect(stream.releaseLock).toHaveBeenCalledTimes(1);
});

test.each([
  ['first event', [], 45000],
  ['idle event', [delta('Partial')], 30000]
] as const)('times out while waiting for the %s', async (_label, events, delay) => {
  jest.useFakeTimers();
  try {
    const stream = eventStream([...events], true);
    const onEvent = jest.fn();
    const call = streamFoundryChat(snapshot, history, new AbortController().signal, getToken, onEvent,
      jest.fn().mockResolvedValue(stream.response));
    const rejection = expect(call).rejects.toMatchObject({ kind: 'timeout' });
    await jest.advanceTimersByTimeAsync(delay - 1);
    expect(stream.cancel).toHaveBeenCalledTimes(0);
    await jest.advanceTimersByTimeAsync(1);
    await rejection;
    expect(stream.cancel).toHaveBeenCalledTimes(1);
  } finally {
    jest.useRealTimers();
  }
});
