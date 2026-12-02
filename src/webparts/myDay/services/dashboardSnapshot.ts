import type { IGraphItemBody } from '../../../shared/myDay/models/graph';
import type { IMailItem, IMeeting, IMyDayData, INewsItem, ITask, IWeather } from '../../../shared/myDay/models/myDay';

export interface IPlanSnapshot {
  now: string;
  timeZone: string;
  meetings: Array<Pick<IMeeting, 'id' | 'subject' | 'showAs' | 'isAllDay' | 'importance' | 'location' | 'isOnline'> & {
    start: string;
    end: string;
    notes?: string;
  }>;
  tasks: Array<Pick<ITask, 'id' | 'title' | 'completed' | 'sourceStatus' | 'importance'> & {
    due?: string;
    notes?: string;
    checklist?: Array<{ title: string; completed: boolean }>;
  }>;
  mail: Array<Pick<IMailItem, 'id' | 'subject' | 'from' | 'preview' | 'isRead' | 'flagged' | 'importance'> & {
    receivedAt: string;
    message?: string;
  }>;
  news: Array<Pick<INewsItem, 'id' | 'title' | 'summary' | 'category'> & { publishedAt: string }>;
  weather?: IWeather;
}

const plainText = (body: IGraphItemBody | undefined): string | undefined =>
  body?.contentType === 'text' ? body.content : undefined;

export function createPlanSnapshot(data: IMyDayData, now: Date, timeZone: string): IPlanSnapshot {
  return {
    now: now.toISOString(),
    timeZone,
    meetings: data.meetings.map(({ id, subject, start, end, showAs, isAllDay, importance, location, isOnline, body }) => ({
      id, subject, start: start.toISOString(), end: end.toISOString(), showAs, isAllDay, importance,
      location, isOnline, notes: plainText(body)
    })),
    tasks: data.tasks.map(({ id, title, due, completed, sourceStatus, importance, body, checklistItems }) => ({
      id, title, due: due?.toISOString(), completed, sourceStatus, importance, notes: plainText(body),
      checklist: checklistItems?.map(item => ({ title: item.displayName, completed: item.isChecked }))
    })),
    mail: data.mail.map(({ id, subject, from, preview, receivedAt, isRead, flagged, importance, uniqueBody }) => ({
      id, subject, from, preview, receivedAt: receivedAt.toISOString(), isRead, flagged, importance,
      message: plainText(uniqueBody)
    })),
    news: data.news.map(({ id, title, summary, category, publishedAt }) => ({
      id, title, summary, category, publishedAt: publishedAt.toISOString()
    })),
    weather: data.weather && { ...data.weather }
  };
}
