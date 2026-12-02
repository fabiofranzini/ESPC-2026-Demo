import type {
  IGraphDateTimeTimeZone,
  IGraphEvent,
  IGraphMessage,
  IGraphSitePage,
  IGraphTodoTask,
  IGraphUser
} from '../models/graph';
import type { IMailItem, IMeeting, INewsItem, ITask, IUser } from '../models/myDay';

interface INewsDisplay {
  category?: string;
  publishedAt?: Date;
  thumbnailUrl?: string;
  authorPhotoUrl?: string;
}

/** Parse wall time only after the source has made its UTC offset unambiguous. */
const parseGraphDateTime = ({ dateTime, timeZone }: IGraphDateTimeTimeZone): Date => {
  const hasOffset = /(?:z|[+-]\d{2}:\d{2})$/i.test(dateTime);
  if (!hasOffset && timeZone.toUpperCase() !== 'UTC') {
    throw new RangeError(`Graph date-time requires an explicit offset for ${timeZone}`);
  }

  const timestamp = hasOffset ? dateTime : `${dateTime}Z`;
  // Graph can include seven fractional digits. JavaScript Date stores milliseconds.
  const date = new Date(timestamp.replace(/(\.\d{3})\d+/, '$1'));
  if (Number.isNaN(date.getTime())) {
    throw new RangeError(`Invalid Graph date-time: ${dateTime}`);
  }
  return date;
};

/**
 * Maps Graph-shaped objects to the lean view models the React components
 * consume. This is shared by the mock provider and the future
 * `GraphMyDayDataService`, so live and mock data go through identical shaping.
 */

export const mapUser = (u: IGraphUser): IUser => ({
  id: u.id,
  displayName: u.displayName,
  firstName: u.givenName || u.displayName.split(' ')[0]
});

export const mapMeeting = (e: IGraphEvent): IMeeting => ({
  id: e.id,
  subject: e.subject,
  start: parseGraphDateTime(e.start),
  end: parseGraphDateTime(e.end),
  body: e.body,
  organizer: e.organizer,
  attendees: e.attendees,
  showAs: e.showAs,
  isAllDay: e.isAllDay,
  location: e.location?.displayName,
  isOnline: e.isOnlineMeeting,
  joinUrl: e.onlineMeeting?.joinUrl,
  importance: e.importance,
  webLink: e.webLink
});

export const mapTask = (t: IGraphTodoTask, display?: Pick<ITask, 'webLink'>): ITask => ({
  id: t.id,
  title: t.title,
  body: t.body,
  sourceStatus: t.status,
  categories: t.categories,
  checklistItems: t.checklistItems,
  linkedResources: t.linkedResources,
  due: t.dueDateTime ? parseGraphDateTime(t.dueDateTime) : undefined,
  importance: t.importance,
  completed: t.status === 'completed',
  webLink: display?.webLink
});

export const mapNews = (p: IGraphSitePage, display?: INewsDisplay): INewsItem => {
  const creator = p.createdBy?.user;
  return {
    id: p.id,
    title: p.title,
    category: display?.category || 'News',
    publishedAt: display?.publishedAt ?? new Date(p.createdDateTime),
    createdBy: p.createdBy,
    publishingState: p.publishingState,
    promotionKind: p.promotionKind,
    summary: p.description,
    imageUrl: display?.thumbnailUrl ?? p.thumbnailWebUrl,
    webUrl: p.webUrl,
    author: creator?.displayName
      ? { id: creator.id, displayName: creator.displayName, photoUrl: display?.authorPhotoUrl }
      : undefined
  };
};

export const mapMail = (m: IGraphMessage, display?: Pick<IMailItem, 'senderPhotoUrl'>): IMailItem => ({
  id: m.id,
  subject: m.subject,
  preview: m.bodyPreview ?? '',
  conversationId: m.conversationId,
  uniqueBody: m.uniqueBody,
  from: m.from?.emailAddress.name || 'Unknown sender',
  fromEmail: m.from?.emailAddress.address,
  receivedAt: new Date(m.receivedDateTime),
  isRead: m.isRead,
  importance: m.importance,
  hasAttachments: m.hasAttachments,
  flagged: m.flag?.flagStatus === 'flagged',
  webLink: m.webLink,
  senderPhotoUrl: display?.senderPhotoUrl
});
