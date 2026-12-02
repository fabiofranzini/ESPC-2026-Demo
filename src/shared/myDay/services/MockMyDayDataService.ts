import { mockEvents, mockMail, mockNews, mockQuickActions, mockTasks, mockUser, mockWeather } from '../mockData';
import type { IMyDayData } from '../models/myDay';
import type { IMyDayDataService } from './IMyDayDataService';
import { mapMail, mapMeeting, mapNews, mapTask, mapUser } from './mappers';
import { resolveEvents, resolveMail, resolveMockTime, resolveNews, resolveTasks } from './resolveMockData';

const taskDisplay = new Map(mockTasks.map(({ id, display }) => [id, display]));
const newsDisplay = new Map(mockNews.map(({ id, display }) => [id, display]));
const mailDisplay = new Map(mockMail.map(({ id, display }) => [id, display]));

/**
 * Mock implementation of {@link IMyDayDataService}. Imports the bundled mock
 * data, resolves relative time offsets against `now`, then maps the Graph-shaped
 * objects to view models — so the demo is always live and future-biased.
 */
export class MockMyDayDataService implements IMyDayDataService {
  public getMyDay(now: Date = new Date()): IMyDayData {
    const meetings = resolveEvents(mockEvents, now)
      .map(mapMeeting)
      .sort((a, b) => a.start.getTime() - b.start.getTime());

    const tasks = resolveTasks(mockTasks, now).map(task => mapTask(task, taskDisplay.get(task.id)));

    const news = resolveNews(mockNews, now)
      .map(page => {
        const display = newsDisplay.get(page.id);
        return mapNews(page, display && {
          category: display.category,
          thumbnailUrl: display.thumbnailUrl,
          authorPhotoUrl: display.authorPhotoUrl,
          publishedAt: resolveMockTime(now, display.publishedOffsetMin)
        });
      })
      .sort((a, b) => b.publishedAt.getTime() - a.publishedAt.getTime());

    const mail = resolveMail(mockMail, now)
      .map(message => mapMail(message, mailDisplay.get(message.id)))
      .sort((a, b) => b.receivedAt.getTime() - a.receivedAt.getTime());

    return {
      user: mapUser(mockUser),
      meetings,
      tasks,
      news,
      mail,
      weather: mockWeather,
      quickActions: mockQuickActions
    };
  }
}
