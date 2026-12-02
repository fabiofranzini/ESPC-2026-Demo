import type { IGraphEvent, IGraphMessage, IGraphSitePage, IGraphTodoTask, IGraphUser } from './graph';

/** Minutes from the demo clock until the event starts, and its duration. */
export interface IMockEventSeed extends Omit<IGraphEvent, 'start' | 'end'> {
  startOffsetMin: number;
  durationMin: number;
}

export interface IMockTaskSeed extends Omit<IGraphTodoTask, 'dueDateTime' | 'completedDateTime'> {
  dueOffsetMin?: number;
  completedOffsetMin?: number;
  /** Demo link to the task, separate from Graph links to related documents. */
  display?: { webLink?: string };
}

export interface IMockNewsSeed extends Omit<IGraphSitePage, 'createdDateTime' | 'lastModifiedDateTime'> {
  createdOffsetMin: number;
  display: {
    publishedOffsetMin: number;
    category?: string;
    thumbnailUrl?: string;
    authorPhotoUrl?: string;
  };
}

export interface IMockMailSeed extends Omit<IGraphMessage, 'receivedDateTime'> {
  receivedOffsetMin: number;
  display?: { senderPhotoUrl?: string };
}

export type IMockUserSeed = IGraphUser;
