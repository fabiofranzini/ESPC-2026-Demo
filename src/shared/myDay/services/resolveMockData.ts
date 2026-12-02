import type { IGraphDateTimeTimeZone, IGraphEvent, IGraphMessage, IGraphSitePage, IGraphTodoTask } from '../models/graph';
import type { IMockEventSeed, IMockMailSeed, IMockNewsSeed, IMockTaskSeed } from '../models/seeds';

const toGraphDateTime = (date: Date): IGraphDateTimeTimeZone => ({
  dateTime: date.toISOString().slice(0, -1),
  timeZone: 'UTC'
});

export const resolveMockTime = (now: Date, offsetMinutes: number): Date =>
  new Date(now.getTime() + offsetMinutes * 60_000);

/** Produce Graph payloads using the demo clock, without display-only metadata. */
export const resolveEvents = (seeds: readonly IMockEventSeed[], now: Date): IGraphEvent[] =>
  seeds.map(({ startOffsetMin, durationMin, ...event }) => {
    const start = resolveMockTime(now, startOffsetMin);
    const end = resolveMockTime(start, durationMin);
    return { ...event, start: toGraphDateTime(start), end: toGraphDateTime(end) };
  });

export const resolveTasks = (seeds: readonly IMockTaskSeed[], now: Date): IGraphTodoTask[] =>
  seeds.map(({ dueOffsetMin, completedOffsetMin, display, ...task }) => ({
    ...task,
    ...(dueOffsetMin === undefined ? {} : { dueDateTime: toGraphDateTime(resolveMockTime(now, dueOffsetMin)) }),
    ...(completedOffsetMin === undefined ? {} : { completedDateTime: toGraphDateTime(resolveMockTime(now, completedOffsetMin)) })
  }));

export const resolveNews = (seeds: readonly IMockNewsSeed[], now: Date): IGraphSitePage[] =>
  seeds.map(({ createdOffsetMin, display, ...page }) => ({
    ...page,
    createdDateTime: resolveMockTime(now, createdOffsetMin).toISOString()
  }));

export const resolveMail = (seeds: readonly IMockMailSeed[], now: Date): IGraphMessage[] =>
  seeds.map(({ receivedOffsetMin, display, ...message }) => ({
    ...message,
    receivedDateTime: resolveMockTime(now, receivedOffsetMin).toISOString()
  }));
