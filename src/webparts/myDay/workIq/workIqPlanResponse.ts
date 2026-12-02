import { JSONParser } from '@streamparser/json';
import { z } from 'zod';

import type { IFocusItem } from '../../../shared/myDay/models/focusPlan';
import type { IPlanSnapshot } from '../services/dashboardSnapshot';

export interface IWorkIqPlan {
  items: IFocusItem[];
  summaryMarkdown?: string;
}

export interface IWorkIqPlanDraft {
  item: IFocusItem;
  complete: boolean;
}

export type WorkIqPlanProgress = (drafts: IWorkIqPlanDraft[], summaryMarkdown?: string) => void;

const instant = z.string().datetime({ offset: true });
const workSlot = z.object({ start: instant, end: instant });
const priorityReference = z.object({
  source: z.enum(['meeting', 'task', 'mail', 'news']),
  id: z.string().min(1)
});
const modelPriority = priorityReference.extend({
  reason: z.string().trim().min(1),
  slot: workSlot.optional()
});
const modelPlan = z.object({
  priorities: z.array(modelPriority).max(5),
  summaryMarkdown: z.unknown()
});

type ModelPriority = z.infer<typeof modelPriority>;

function createPriorityProjector(snapshot: IPlanSnapshot): (priority: ModelPriority, strict?: boolean) => IFocusItem {
  const day = new Intl.DateTimeFormat('en-CA', { timeZone: snapshot.timeZone });
  const time = new Intl.DateTimeFormat(undefined, {
    timeZone: snapshot.timeZone, hour: '2-digit', minute: '2-digit', hour12: false
  });
  const dateAndTime = new Intl.DateTimeFormat(undefined, {
    timeZone: snapshot.timeZone, month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false
  });
  const formatRange = (start: string, end: string): string =>
    `${time.format(new Date(start))} – ${time.format(new Date(end))}`;
  const startOfPlan = Date.parse(snapshot.now);
  const referenceDay = day.format(startOfPlan);
  const occupied = snapshot.meetings.map(meeting => ({ start: Date.parse(meeting.start), end: Date.parse(meeting.end) }));
  const shown = new Set<string>();

  return ({ source, id, reason, slot }, strict = true): IFocusItem => {
    const key = `${source}:${id}`;
    const meeting = source === 'meeting' ? snapshot.meetings.find(item => item.id === id) : undefined;
    const task = source === 'task' ? snapshot.tasks.find(item => item.id === id) : undefined;
    const mail = source === 'mail' ? snapshot.mail.find(item => item.id === id) : undefined;
    const news = source === 'news' ? snapshot.news.find(item => item.id === id) : undefined;
    const title = meeting?.subject ?? task?.title ?? mail?.subject ?? news?.title;
    if (title === undefined || task?.completed || shown.has(key)) {
      throw new Error('Work IQ returned an invalid priority reference.');
    }
    shown.add(key);

    const referenceTime = meeting
      ? `Meeting ${formatRange(meeting.start, meeting.end)}`
      : task?.due && `Due ${dateAndTime.format(new Date(task.due))}`;
    let suggestedTime: string | undefined;
    if (slot) {
      const start = Date.parse(slot.start);
      const end = Date.parse(slot.end);
      const valid = start >= startOfPlan && end > start && day.format(start) === referenceDay &&
        day.format(end) === referenceDay && (!meeting || end <= Date.parse(meeting.start)) &&
        !occupied.some(block => start < block.end && end > block.start);
      if (valid) {
        occupied.push({ start, end });
        suggestedTime = `${meeting ? 'Prep' : 'Suggested'} ${formatRange(slot.start, slot.end)}`;
      } else if (strict) {
        throw new Error('Work IQ returned an invalid work interval.');
      }
    }

    return {
      id: key,
      source,
      title,
      reason,
      referenceTime,
      suggestedTime,
      importance: meeting?.importance ?? task?.importance ?? mail?.importance ?? 'normal'
    };
  };
}

export function parseWorkIqPlan(text: string, snapshot: IPlanSnapshot): IWorkIqPlan {
  const trimmed = text.trim();
  const fenced = /^```(?:json)?\s+([\s\S]*?)\s*```$/i.exec(trimmed);
  const response = modelPlan.parse(JSON.parse(fenced ? fenced[1] : trimmed));
  const project = createPriorityProjector(snapshot);
  const items = response.priorities.map(priority => project(priority));

  const summaryMarkdown = typeof response.summaryMarkdown === 'string' ? response.summaryMarkdown.trim() : undefined;
  return { items, summaryMarkdown: summaryMarkdown || undefined };
}

interface IPriorityDraft {
  source?: unknown;
  id?: unknown;
  reason?: string;
  slot?: ModelPriority['slot'];
  complete: boolean;
}

/** Projects only complete references and never interprets unfinished slot values. */
export function createDraftReader(snapshot: IPlanSnapshot, onProgress: WorkIqPlanProgress): (text: string) => void {
  const drafts: IPriorityDraft[] = [];
  let prioritiesComplete = false;
  let summaryMarkdown: string | undefined;
  let previous = '';
  let parser: JSONParser | undefined;

  const startParser = (): JSONParser => {
    drafts.length = 0;
    prioritiesComplete = false;
    summaryMarkdown = undefined;
    const instance = new JSONParser({
      paths: ['$.priorities', '$.priorities.*', '$.priorities.*.source', '$.priorities.*.id',
        '$.priorities.*.reason', '$.priorities.*.slot', '$.summaryMarkdown'],
      emitPartialTokens: true,
      emitPartialValues: true
    });
    instance.onError = () => {
      // The final answer is parsed strictly, independently of this provisional preview.
    };
    instance.onValue = ({ value, key, stack, partial }) => {
      if (key === 'priorities') {
        if (!partial) prioritiesComplete = Array.isArray(value);
        return;
      }
      if (key === 'summaryMarkdown') {
        summaryMarkdown = typeof value === 'string' && value.trim() ? value : undefined;
        return;
      }
      const index = typeof key === 'number' ? key : stack[2]?.key;
      if (typeof index !== 'number' || index >= 5) return;
      const draft = drafts[index] ?? (drafts[index] = { complete: false });
      if (key === 'reason' && typeof value === 'string') {
        // Leave the unfinished last word in the buffer until its boundary arrives.
        draft.reason = partial ? value.replace(/\S+$/, '').trim() : value.trim();
      } else if (!partial && (key === 'source' || key === 'id')) {
        draft[key] = value;
      } else if (!partial && key === 'slot') {
        draft.slot = workSlot.safeParse(value).data;
      } else if (!partial && key === index) {
        draft.complete = modelPriority.safeParse(value).success;
      }
    };
    return instance;
  };

  return text => {
    const json = text.replace(/^\s+/, '').replace(/^```(?:json)?\s+/i, '');
    if (json === previous) return;
    if (!parser || !json.startsWith(previous)) {
      parser = startParser();
      previous = '';
    }
    if (json.startsWith('{') && !parser.isEnded) parser.write(json.slice(previous.length));
    previous = json;

    const project = createPriorityProjector(snapshot);
    const items: IWorkIqPlanDraft[] = [];
    for (const draft of drafts) {
      if (!draft) continue;
      const reference = priorityReference.safeParse(draft);
      if (!reference.success) continue;
      try {
        const item = project({ ...reference.data, reason: draft.reason ?? '', slot: draft.slot }, false);
        items.push({ item, complete: draft.complete && (!draft.slot || !!item.suggestedTime) });
      } catch {
        // Unknown, completed and duplicate references may not become visible cards.
      }
    }
    onProgress(items, prioritiesComplete ? summaryMarkdown : undefined);
  };
}
