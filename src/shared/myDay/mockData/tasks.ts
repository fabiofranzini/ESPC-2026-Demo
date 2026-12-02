import type { IMockTaskSeed } from '../models/seeds';
import { designReviewPullRequest } from './designReview';

/**
 * Mock To Do tasks shaped like Microsoft Graph `todoTask`, with relative
 * `dueOffsetMin` offsets resolved against `now` at render time. Includes several
 * high-importance items due today plus one completed task.
 */
export const mockTasks: IMockTaskSeed[] = [
  {
    id: 'task-0',
    title: 'Review PR #482 — inline view',
    body: {
      contentType: 'text',
      content: 'Review Megan’s comments before the Design Review. Record the open questions for the meeting and post the final review after the decisions.'
    },
    status: 'notStarted',
    importance: 'high',
    dueOffsetMin: 60,
    categories: ['Engineering'],
    checklistItems: [
      { id: 'review-keyboard', displayName: 'Check keyboard focus when opening and closing a detail view', isChecked: false },
      { id: 'review-width', displayName: 'Review summary layout in a narrow column', isChecked: false }
    ],
    linkedResources: [{ id: 'review-pr-482', displayName: 'PR #482 — inline view', webUrl: designReviewPullRequest }],
    display: { webLink: 'https://to-do.office.com/tasks/id/task-0/details' }
  },
  {
    id: 'task-1',
    title: 'Polish the My Day demo script',
    status: 'inProgress',
    importance: 'high',
    dueOffsetMin: 180,
    categories: ['Launch'],
    display: { webLink: 'https://to-do.office.com/tasks/id/task-1/details' }
  },
  {
    id: 'task-2',
    title: 'Reply to Contoso RFP',
    status: 'notStarted',
    importance: 'normal',
    dueOffsetMin: 300,
    categories: ['Sales'],
    display: { webLink: 'https://to-do.office.com/tasks/id/task-2/details' }
  },
  {
    id: 'task-3',
    title: 'Submit timesheet',
    status: 'waitingOnOthers',
    body: {
      contentType: 'text',
      content: 'Waiting for Finance to confirm the launch project code. Submit the timesheet once the code is available.'
    },
    importance: 'normal',
    dueOffsetMin: 1440,
    display: { webLink: 'https://to-do.office.com/tasks/id/task-3/details' }
  },
  {
    id: 'task-4',
    title: 'Book travel for team offsite',
    status: 'notStarted',
    importance: 'low',
    dueOffsetMin: 2880,
    display: { webLink: 'https://to-do.office.com/tasks/id/task-4/details' }
  },
  {
    id: 'task-5',
    title: 'Update OKRs',
    status: 'completed',
    importance: 'normal',
    dueOffsetMin: -120,
    completedOffsetMin: -90,
    display: { webLink: 'https://to-do.office.com/tasks/id/task-5/details' }
  }
];
