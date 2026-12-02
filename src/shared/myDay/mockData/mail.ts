import type { IMockMailSeed } from '../models/seeds';
import { people } from './people';
import { designReviewPullRequest } from './designReview';

/**
 * Mock messages shaped like Microsoft Graph `message`, with relative
 * `receivedOffsetMin` offsets resolved against `now`. Includes unread, important
 * and flagged items for the full-screen "Important mail" card. Senders are the
 * standard Microsoft 365 demo personas (see `people.ts`) and carry an embedded
 * face photo in local display metadata for the mail avatars.
 */
export const mockMail: IMockMailSeed[] = [
  {
    id: 'mail-0',
    conversationId: 'conversation-0',
    uniqueBody: {
      contentType: 'text',
      content: `Looks great — I added a couple of notes to the inline section before the keynote run-through. Before the Design Review, please check focus after opening and closing a detail view and review the layout in a narrow column. Bring any issues to the meeting, then post the final review on PR #482 after we agree on the fixes. ${designReviewPullRequest}`
    },
    subject: 'Re: My Day demo script',
    bodyPreview: 'Looks great — I added a couple of notes to the inline section before the keynote run-through.',
    from: { emailAddress: { name: people.megan.displayName, address: people.megan.email } },
    display: { senderPhotoUrl: people.megan.photoUrl },
    receivedOffsetMin: -10,
    isRead: false,
    importance: 'high',
    hasAttachments: true,
    flag: { flagStatus: 'flagged' },
    webLink: 'https://outlook.office365.com/mail/inbox/id/mail-0'
  },
  {
    id: 'mail-1',
    conversationId: 'conversation-1',
    uniqueBody: {
      contentType: 'text',
      content: 'Finance needs your approval of the revised Q3 figures before close of business today. Please reply to Diego with your approval or any corrections.'
    },
    subject: 'Q3 budget approval needed',
    bodyPreview: 'Can you approve the updated figures today? Finance needs sign-off before the close.',
    from: { emailAddress: { name: people.diego.displayName, address: people.diego.email } },
    display: { senderPhotoUrl: people.diego.photoUrl },
    receivedOffsetMin: -45,
    isRead: false,
    importance: 'high',
    hasAttachments: false,
    flag: { flagStatus: 'flagged' },
    webLink: 'https://outlook.office365.com/mail/inbox/id/mail-1'
  },
  {
    id: 'mail-2',
    conversationId: 'conversation-2',
    subject: 'RFP response received',
    bodyPreview: 'Thank you for your submission. Our procurement team will review and follow up shortly.',
    from: { emailAddress: { name: people.patti.displayName, address: people.patti.email } },
    display: { senderPhotoUrl: people.patti.photoUrl },
    receivedOffsetMin: -200,
    isRead: false,
    importance: 'normal',
    hasAttachments: true,
    flag: { flagStatus: 'notFlagged' },
    webLink: 'https://outlook.office365.com/mail/inbox/id/mail-2'
  },
  {
    id: 'mail-3',
    conversationId: 'conversation-3',
    subject: 'Lunch tomorrow?',
    bodyPreview: "There's a new place near the office — want to try it before the 1:1?",
    from: { emailAddress: { name: people.joni.displayName, address: people.joni.email } },
    display: { senderPhotoUrl: people.joni.photoUrl },
    receivedOffsetMin: -120,
    isRead: true,
    importance: 'normal',
    hasAttachments: false,
    flag: { flagStatus: 'notFlagged' },
    webLink: 'https://outlook.office365.com/mail/inbox/id/mail-3'
  },
  {
    id: 'mail-4',
    conversationId: 'conversation-4',
    subject: 'Quarterly report — review requested',
    bodyPreview: 'I left a few comments on the draft. Could you take a pass before our afternoon sync?',
    from: { emailAddress: { name: people.miriam.displayName, address: people.miriam.email } },
    display: { senderPhotoUrl: people.miriam.photoUrl },
    receivedOffsetMin: -300,
    isRead: true,
    importance: 'normal',
    hasAttachments: false,
    flag: { flagStatus: 'notFlagged' },
    webLink: 'https://outlook.office365.com/mail/inbox/id/mail-4'
  }
];
