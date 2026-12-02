/**
 * The Microsoft Graph v1.0 resource fields consumed by My Day. Presentation
 * metadata and fixture-relative times belong outside these payloads.
 */

export type GraphImportance = 'low' | 'normal' | 'high';

export interface IGraphDateTimeTimeZone {
  dateTime: string; // Calendar and To Do wall time, typically without an offset
  timeZone: string; // e.g. "UTC"
}

export interface IGraphItemBody {
  contentType: 'text' | 'html';
  content: string;
}

export interface IGraphEmailAddress {
  name: string;
  address: string;
}

export interface IGraphRecipient {
  emailAddress: IGraphEmailAddress;
}

export interface IGraphLocation {
  displayName: string;
}

export interface IGraphOnlineMeetingInfo {
  joinUrl: string;
}

export interface IGraphAttendee {
  emailAddress: IGraphEmailAddress;
  type: 'required' | 'optional' | 'resource';
  status?: { response: string; time?: string };
}

export type GraphShowAs = 'free' | 'tentative' | 'busy' | 'oof' | 'workingElsewhere' | 'unknown';

/** Subset of Microsoft Graph `event` (`/me/events`, `/me/calendarView`). */
export interface IGraphEvent {
  id: string;
  subject: string;
  body?: IGraphItemBody;
  start: IGraphDateTimeTimeZone;
  end: IGraphDateTimeTimeZone;
  location?: IGraphLocation;
  isOnlineMeeting: boolean;
  onlineMeeting?: IGraphOnlineMeetingInfo;
  onlineMeetingProvider?: 'teamsForBusiness' | 'skypeForBusiness' | 'unknown';
  organizer?: IGraphRecipient;
  attendees?: IGraphAttendee[];
  importance: GraphImportance;
  showAs?: GraphShowAs;
  isAllDay?: boolean;
  webLink?: string;
}

export type GraphTaskStatus =
  | 'notStarted'
  | 'inProgress'
  | 'completed'
  | 'waitingOnOthers'
  | 'deferred';

export interface IGraphChecklistItem {
  id: string;
  displayName: string;
  isChecked: boolean;
}

export interface IGraphLinkedResource {
  id: string;
  displayName?: string;
  webUrl?: string;
}

/** Subset of Microsoft Graph `todoTask` (`/me/todo/lists/{id}/tasks`). */
export interface IGraphTodoTask {
  id: string;
  title: string;
  body?: IGraphItemBody;
  status: GraphTaskStatus;
  importance: GraphImportance;
  dueDateTime?: IGraphDateTimeTimeZone;
  completedDateTime?: IGraphDateTimeTimeZone;
  categories?: string[];
  checklistItems?: IGraphChecklistItem[];
  linkedResources?: IGraphLinkedResource[];
}

export interface IGraphIdentitySet {
  user?: { id?: string; displayName?: string };
}

export interface IGraphPublicationFacet {
  level: string;
  versionId?: string;
}

/** Subset of Microsoft Graph `sitePage` (SharePoint news posts). */
export interface IGraphSitePage {
  id: string;
  title: string;
  name: string;
  webUrl: string;
  description?: string;
  thumbnailWebUrl?: string;
  createdBy?: IGraphIdentitySet;
  createdDateTime: string;
  lastModifiedDateTime?: string;
  promotionKind?: 'newsPost' | 'page' | 'microsoftReserved' | 'unknownFutureValue';
  publishingState?: IGraphPublicationFacet;
}

/** Subset of Microsoft Graph `message` (`/me/messages`). */
export interface IGraphMessage {
  id: string;
  subject: string;
  bodyPreview?: string;
  uniqueBody?: IGraphItemBody;
  conversationId?: string;
  from?: IGraphRecipient;
  receivedDateTime: string;
  isRead: boolean;
  importance: GraphImportance;
  hasAttachments: boolean;
  flag?: { flagStatus: 'notFlagged' | 'flagged' | 'complete' };
  webLink?: string;
}

/** Subset of Microsoft Graph `user` (`/me`). */
export interface IGraphUser {
  id: string;
  displayName: string;
  givenName?: string;
  mail?: string;
  userPrincipalName?: string;
}
