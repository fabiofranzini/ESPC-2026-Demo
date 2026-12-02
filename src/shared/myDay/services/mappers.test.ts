import { mockEvents, mockMail, mockNews, mockTasks } from '../mockData';
import { mapMail, mapMeeting, mapNews, mapTask } from './mappers';
import { MockMyDayDataService } from './MockMyDayDataService';
import { resolveEvents, resolveMail, resolveNews, resolveTasks } from './resolveMockData';

const now = new Date('2026-10-20T09:00:00Z');

describe('My Day Graph data contract', () => {
  test('resolves UTC calendar fixtures in the shape returned by Graph', () => {
    const [resolved] = resolveEvents(mockEvents, now);
    const graphEvent = {
      id: 'evt-0',
      subject: 'Team Sync',
      start: { dateTime: '2026-10-20T08:15:00.0000000', timeZone: 'UTC' },
      end: { dateTime: '2026-10-20T08:45:00.0000000', timeZone: 'UTC' },
      location: { displayName: 'Microsoft Teams Meeting' },
      isOnlineMeeting: true,
      onlineMeeting: { joinUrl: 'https://teams.microsoft.com/l/meetup-join/mock-team-sync' },
      organizer: { emailAddress: { name: 'Johanna Lorenz', address: 'johannal@contoso.com' } },
      importance: 'normal' as const,
      showAs: 'busy' as const,
      webLink: 'https://outlook.office365.com/calendar/item/evt-0'
    };

    expect(resolved.start.dateTime).not.toMatch(/Z$/);
    expect(mapMeeting(resolved)).toEqual(mapMeeting(graphEvent));
    expect(mapMeeting(graphEvent).start.toISOString()).toBe('2026-10-20T08:15:00.000Z');
  });

  test('keeps explicit offsets and rejects unnormalized named time zones', () => {
    const graphTask = {
      id: 'todo-offset',
      title: 'Review requirements',
      status: 'waitingOnOthers' as const,
      importance: 'normal' as const,
      dueDateTime: { dateTime: '2026-10-20T11:30:00+02:00', timeZone: 'W. Europe Standard Time' },
      categories: ['Engineering']
    };
    expect(mapTask(graphTask)).toMatchObject({
      due: new Date('2026-10-20T09:30:00Z'),
      sourceStatus: 'waitingOnOthers',
      completed: false,
      categories: ['Engineering']
    });
    expect(() => mapTask({
      ...graphTask, dueDateTime: { ...graphTask.dueDateTime, dateTime: '2026-10-20T11:30:00' }
    })).toThrow(RangeError);
  });

  test('keeps the original source payloads free of mock display metadata', () => {
    const [task] = resolveTasks(mockTasks, now);
    const [mail] = resolveMail(mockMail, now);
    const [news] = resolveNews(mockNews, now);
    expect(task).not.toHaveProperty('webLink');
    expect(mail).not.toHaveProperty('senderPhotoUrl');
    expect(news).not.toHaveProperty('category');
    expect(news).not.toHaveProperty('author');
    expect(news).not.toHaveProperty('bannerImageWebUrl');
    expect(news).not.toHaveProperty('thumbnailWebUrl');
    expect(news).toMatchObject({
      createdDateTime: '2026-10-20T07:30:00.000Z',
      createdBy: { user: { displayName: 'Megan Bowen' } },
      publishingState: { level: 'published' }
    });
    for (const payload of [task, mail, news]) expect(payload).not.toHaveProperty('display');
  });

  test('preserves briefing evidence and the existing display projection', () => {
    const data = new MockMyDayDataService().getMyDay(now);
    expect([data.meetings.length, data.tasks.length, data.mail.length, data.news.length]).toEqual([6, 6, 5, 5]);
    const meeting = data.meetings.find(item => item.id === 'evt-2');
    const task = data.tasks.find(item => item.id === 'task-0');
    const mail = data.mail.find(item => item.id === 'mail-0');
    const pullRequest = 'https://contoso.example/my-day/pull/482';

    expect(meeting).toMatchObject({
      body: { contentType: 'text', content: expect.stringContaining(pullRequest) },
      organizer: { emailAddress: { name: 'Megan Bowen' } },
      attendees: expect.any(Array), showAs: 'busy', isAllDay: false
    });
    expect(task).toMatchObject({
      title: 'Review PR #482 — inline view',
      sourceStatus: 'notStarted',
      due: new Date('2026-10-20T10:00:00Z'),
      checklistItems: expect.arrayContaining([expect.objectContaining({ isChecked: false })]),
      linkedResources: [expect.objectContaining({ webUrl: pullRequest })],
      webLink: 'https://to-do.office.com/tasks/id/task-0/details'
    });
    expect(mail).toMatchObject({
      conversationId: expect.any(String),
      uniqueBody: { contentType: 'text', content: expect.stringContaining(pullRequest) },
      senderPhotoUrl: expect.stringMatching(/^data:image\//)
    });
    expect(data.news[0]).toMatchObject({
      id: 'news-0',
      category: 'Company News',
      publishedAt: new Date('2026-10-20T08:00:00Z'),
      imageUrl: expect.stringMatching(/^data:image\//),
      author: { displayName: 'Megan Bowen', photoUrl: expect.stringMatching(/^data:image\//) }
    });
    expect(data.news.map(item => item.id)).toEqual(['news-0', 'news-1', 'news-2', 'news-3', 'news-4']);
    expect(data.news[1].summary).toContain('before the window closes');
    expect(data.news[3].summary).toContain('Highlights from the quarterly all-hands');
    expect(data.tasks.find(item => item.id === 'task-3')).toMatchObject({
      sourceStatus: 'waitingOnOthers',
      completed: false
    });
  });

  test('handles empty sources and optional fields without inventing evidence', () => {
    expect(resolveEvents([], now)).toEqual([]);
    expect(resolveTasks([], now)).toEqual([]);
    expect(resolveMail([], now)).toEqual([]);
    expect(resolveNews([], now)).toEqual([]);
    expect(mapTask({ id: 'undated', title: 'Unscheduled', status: 'notStarted', importance: 'normal' }))
      .toMatchObject({ due: undefined, body: undefined, linkedResources: undefined });
    expect(mapMail({
      id: 'message', subject: 'FYI',
      receivedDateTime: now.toISOString(), isRead: true, importance: 'normal', hasAttachments: false
    })).toMatchObject({ preview: '', from: 'Unknown sender', conversationId: undefined, uniqueBody: undefined, senderPhotoUrl: undefined });
    expect(mapNews({
      id: 'page', name: 'page.aspx', title: 'Page', webUrl: 'https://contoso.example/page.aspx',
      createdDateTime: now.toISOString()
    })).toMatchObject({ author: undefined, category: 'News', publishedAt: now, publishingState: undefined });
  });

  test('preserves busy status and adjacent boundaries for a day with consecutive meetings', () => {
    const graphMeetings = [
      { subject: 'Morning workshop', startOffsetMin: 0, durationMin: 240 },
      { subject: 'Afternoon workshop', startOffsetMin: 240, durationMin: 240 }
    ].map(({ subject, startOffsetMin, durationMin }, index) => ({
      id: 'busy-' + index, subject, startOffsetMin, durationMin,
      showAs: 'busy' as const, isOnlineMeeting: false, importance: 'normal' as const
    }));
    const meetings = resolveEvents(graphMeetings, now).map(mapMeeting);
    expect(meetings).toMatchObject([{ showAs: 'busy' }, { showAs: 'busy' }]);
    expect(meetings[0].start).toEqual(now);
    expect(meetings[0].end).toEqual(meetings[1].start);
    expect(meetings[1].end.toISOString()).toBe('2026-10-20T17:00:00.000Z');
  });
});
