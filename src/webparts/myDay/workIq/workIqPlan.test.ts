import { MockMyDayDataService } from '../../../shared/myDay/services/MockMyDayDataService';
import { WorkIqRefusalError, WorkIqStreamInterruptedError } from './workIqChatStream';
import { createPlanSnapshot } from '../services/dashboardSnapshot';
import { loadWorkIqPlan } from './workIqPlan';
import { parseWorkIqPlan } from './workIqPlanResponse';

const { TextEncoder: NodeEncoder, TextDecoder: NodeDecoder } =
  jest.requireActual<{ TextEncoder: typeof TextEncoder; TextDecoder: typeof TextDecoder }>('node:util');
Object.assign(globalThis, { TextEncoder: NodeEncoder, TextDecoder: NodeDecoder });

const now = new Date('2026-10-20T09:00:00Z');
const data = new MockMyDayDataService().getMyDay(now);
const snapshot = createPlanSnapshot(data, now, 'Europe/Amsterdam');
const task = snapshot.tasks.find(item => !item.completed)!;
const priority = { source: 'task', id: task.id, reason: 'Finish this before the review.' };

function streamResponse(events: object[]): object {
  const bytes = new TextEncoder().encode(events.map(event => 'data: ' + JSON.stringify(event) + '\r\n\r\n').join(''));
  const parts: Uint8Array[] = [];
  for (let offset = 0; offset < bytes.length; offset += 7) parts.push(bytes.subarray(offset, offset + 7));
  return {
    ok: true,
    headers: { get: () => 'text/event-stream; charset=utf-8' },
    body: { getReader: () => ({
      read: async () => {
        const value = parts.shift();
        return { value, done: value === undefined };
      },
      cancel: async () => undefined,
      releaseLock: () => undefined
    }) }
  };
}

test('captures dashboard facts without photos or references to mutable dashboard state', () => {
  const copy = { ...data, tasks: data.tasks.map(item => ({ ...item })) };
  const captured = createPlanSnapshot(copy, now, 'Europe/Amsterdam');
  copy.tasks[0].completed = !copy.tasks[0].completed;
  expect(captured.tasks[0].completed).toBe(data.tasks[0].completed);
  expect(captured.now).toBe(now.toISOString());
  expect(captured.tasks[0].notes).toBe(data.tasks[0].body?.content);
  expect(captured.tasks[0].checklist?.length).toBeGreaterThan(0);
  expect(captured).not.toHaveProperty('user');
  expect(JSON.stringify(captured)).not.toContain('data:image');
});

test('resolves titles from the snapshot and accepts an optional Markdown explanation', () => {
  const text = JSON.stringify({ priorities: [priority], summaryMarkdown: '**Focus** on the open task.' });
  expect(parseWorkIqPlan('\x60\x60\x60json\n' + text + '\n\x60\x60\x60', snapshot)).toEqual(expect.objectContaining({
    items: [expect.objectContaining({ title: task.title, reason: priority.reason })],
    summaryMarkdown: '**Focus** on the open task.'
  }));
  expect(parseWorkIqPlan('{"priorities":[]}', snapshot).items).toEqual([]);
});

test('rejects unknown references, overlapping meetings and intervals outside the snapshot date', () => {
  const meeting = snapshot.meetings.find(item => item.start >= snapshot.now)!;
  const parse = (item: object): unknown => parseWorkIqPlan(JSON.stringify({ priorities: [item] }), snapshot);
  expect(() => parse({ ...priority, id: 'outside-snapshot' })).toThrow();
  expect(() => parse({ ...priority, slot: { start: meeting.start, end: meeting.end } })).toThrow();
  expect(() => parse({ ...priority, slot: { start: '2026-10-21T09:00:00Z', end: '2026-10-21T09:30:00Z' } })).toThrow();
});

test('distinguishes existing meeting times from proposed blocks and rejects an unusable summary independently', () => {
  const meeting = snapshot.meetings.find(item => item.start >= snapshot.now)!;
  const result = parseWorkIqPlan(JSON.stringify({
    priorities: [{ source: 'meeting', id: meeting.id, reason: 'Prepare for this discussion.' }],
    summaryMarkdown: { untrusted: 'value' }
  }), snapshot);
  expect(result.items[0].title).toBe(meeting.subject);
  expect(result.items[0].referenceTime).toBeTruthy();
  expect(result.summaryMarkdown).toBeUndefined();
});

test('keeps the original meeting time alongside prep and rejects prep after the meeting starts', () => {
  const meeting = { ...snapshot.meetings[0], start: '2026-10-20T12:00:00Z', end: '2026-10-20T12:30:00Z' };
  const captured = { ...snapshot, meetings: [meeting] };
  const parse = (start: string, end: string): ReturnType<typeof parseWorkIqPlan> =>
    parseWorkIqPlan(JSON.stringify({
      priorities: [{
        source: 'meeting', id: meeting.id, reason: 'Prepare notes.', slot: { start, end }
      }]
    }), captured);
  const plan = parse('2026-10-20T11:30:00Z', '2026-10-20T12:00:00Z');
  expect(plan.items[0].referenceTime).toContain('14:00');
  expect(plan.items[0].suggestedTime).toContain('13:30');
  expect(() => parse('2026-10-20T13:00:00Z', '2026-10-20T13:30:00Z')).toThrow();
});

test('streams a partial reason before the completed plan and preserves the snapshot request', async () => {
  const conversationId = 'work-iq/conversation+1';
  const first = '{"priorities":[{"source":"task","id":' + JSON.stringify(task.id) + ',"reason":"Prépare the';
  const final = first + ' review."}]}';
  const fetchResponse = jest.fn()
    .mockResolvedValueOnce({ ok: true, json: async () => ({ id: conversationId }) })
    .mockResolvedValueOnce(streamResponse([
      { turnCount: 0, messages: [{ text: first }] },
      { turnCount: 0, messages: [] },
      { turnCount: 0, messages: [{ text: first }] },
      { turnCount: 1, messages: [{ text: 'request' }, { text: final }] }
    ]));
  const getToken = jest.fn(async () => 'delegated-token');
  const signal = new AbortController().signal;
  const progress = jest.fn();

  await expect(loadWorkIqPlan(snapshot, signal, getToken, fetchResponse, progress)).resolves.toMatchObject({
    items: [expect.objectContaining({ title: task.title, reason: 'Prépare the review.' })]
  });
  expect(progress).toHaveBeenCalledTimes(1);
  expect(progress).toHaveBeenCalledWith([{
    complete: false,
    item: expect.objectContaining({ title: task.title, reason: 'Prépare' })
  }], undefined);
  expect(getToken).toHaveBeenCalledTimes(1);
  const base = 'https://workiq.svc.cloud.microsoft/rest/conversations';
  expect(fetchResponse).toHaveBeenNthCalledWith(1, base, expect.objectContaining({ method: 'POST', signal }));
  expect(fetchResponse).toHaveBeenNthCalledWith(2, base + '/work-iq%2Fconversation%2B1/chatOverStream', expect.objectContaining({
    headers: expect.objectContaining({ Authorization: 'Bearer delegated-token', 'Content-Type': 'application/json' }),
    signal
  }));
  const payload = JSON.parse((fetchResponse.mock.calls[1][1] as RequestInit).body as string);
  expect(payload).toMatchObject({
    locationHint: { timeZone: 'Europe/Amsterdam' },
    contextualResources: { webContext: { isWebEnabled: false } }
  });
  expect(payload).not.toHaveProperty('additionalContext');
  const prompt = payload.message.text as string;
  const sections: Array<[string, unknown]> = [
    ['Reference time', { now: snapshot.now, timeZone: snapshot.timeZone }],
    ['Agenda', snapshot.meetings],
    ['Tasks', snapshot.tasks],
    ['Email', snapshot.mail],
    ['News', snapshot.news],
    ['Weather', snapshot.weather]
  ];
  for (const [label, value] of sections) {
    expect(prompt).toContain('## ' + label + '\n\x60\x60\x60json\n' + JSON.stringify(value) + '\n\x60\x60\x60');
  }
});

test('does not send a request after cancellation while obtaining the token', async () => {
  const controller = new AbortController();
  const fetchResponse = jest.fn();
  const getToken = async (): Promise<string> => {
    controller.abort();
    return 'delegated-token';
  };
  await expect(loadWorkIqPlan(snapshot, controller.signal, getToken, fetchResponse)).rejects.toThrow();
  expect(fetchResponse).not.toHaveBeenCalled();
});

test('streams decoded Markdown for the explanation before accepting the final plan', async () => {
  const start = '{"priorities":[' + JSON.stringify(priority) + '],"summaryMarkdown":"';
  const event = (text: string, turnCount = 0): object => ({ turnCount, messages: [{ text }] });
  const request = jest.fn()
    .mockResolvedValueOnce({ ok: true, json: async () => ({ id: 'id' }) })
    .mockResolvedValueOnce(streamResponse([
      event(start + '**Focus first.**'),
      event(start + '**Focus first.**\\n\\n- Prépare the'),
      event(start + '**Focus first.**\\n\\n- Prépare the review."}', 1)
    ]));
  const progress = jest.fn();
  await expect(loadWorkIqPlan(snapshot, new AbortController().signal, async () => 'token', request, progress))
    .resolves.toMatchObject({ summaryMarkdown: '**Focus first.**\n\n- Prépare the review.' });
  expect(progress.mock.calls.map(([, markdown]) => markdown)).toEqual([
    '**Focus first.**', '**Focus first.**\n\n- Prépare the'
  ]);
});

test.each([
  ['refusal', [{ state: 'disengagedForRai', turnCount: 0, messages: [] }], WorkIqRefusalError],
  ['premature end', [{ state: 'active', turnCount: 0, messages: [] }], WorkIqStreamInterruptedError]
] as const)('reports %s separately from invalid JSON', async (_label, events, error) => {
  const request = jest.fn()
    .mockResolvedValueOnce({ ok: true, json: async () => ({ id: 'id' }) })
    .mockResolvedValueOnce(streamResponse([...events]));
  await expect(loadWorkIqPlan(snapshot, new AbortController().signal, async () => 'token', request)).rejects.toThrow(error);
});

test('replays a rewritten update and withholds an unfinished or conflicting time', async () => {
  const meeting = snapshot.meetings.find(item => item.start >= snapshot.now)!;
  const json = '{"priorities":[{"source":"task","id":' + JSON.stringify(task.id);
  const reason = json + ',"reason":"New wording","slot":';
  const slot = JSON.stringify({ start: meeting.start, end: meeting.end });
  const event = (text: string): object => ({ turnCount: 0, messages: [{ text }] });
  const request = jest.fn()
    .mockResolvedValueOnce({ ok: true, json: async () => ({ id: 'id' }) })
    .mockResolvedValueOnce(streamResponse([
      event(json + ',"reason":"Previous wording'),
      event(reason + slot.slice(0, -1)),
      event(reason + slot + '}]}')
    ]));
  const progress = jest.fn();
  await expect(loadWorkIqPlan(snapshot, new AbortController().signal, async () => 'token', request, progress))
    .rejects.toThrow(WorkIqStreamInterruptedError);
  expect(progress.mock.calls.map(([items]) => items[0].item.reason)).toEqual(['Previous', 'New wording', 'New wording']);
  expect(progress.mock.calls.every(([items]) => !items[0].complete && !items[0].item.suggestedTime)).toBe(true);
});
