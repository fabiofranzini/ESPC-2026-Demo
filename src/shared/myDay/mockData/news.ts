import type { IMockNewsSeed } from '../models/seeds';
import { newsImages } from './newsImages';
import { people } from './people';

/** Mock sitePage resources and separate local presentation metadata. */
export const mockNews: IMockNewsSeed[] = [
  {
    id: 'news-0',
    title: 'SharePoint Copilot Apps — early access now available',
    name: 'spfx-copilot-apps-early-access.aspx',
    webUrl: 'https://contoso.sharepoint.com/sites/intranet/SitePages/spfx-copilot-apps-early-access.aspx',
    description:
      'Build rich, interactive experiences that run directly inside Microsoft Copilot using the SharePoint Framework.',
    createdOffsetMin: -90,
    promotionKind: 'newsPost',
    createdBy: { user: { displayName: people.megan.displayName } },
    publishingState: { level: 'published', versionId: '1.0' },
    display: {
      publishedOffsetMin: -60,
      category: 'Company News',
      thumbnailUrl: newsImages.spfxCopilot,
      authorPhotoUrl: people.megan.photoUrl
    }
  },
  {
    id: 'news-1',
    title: 'FY26 benefits enrollment opens Monday',
    name: 'fy26-benefits-enrollment.aspx',
    webUrl: 'https://contoso.sharepoint.com/sites/intranet/SitePages/fy26-benefits-enrollment.aspx',
    description: 'Review your options and complete enrollment before the window closes at month end.',
    createdOffsetMin: -210,
    promotionKind: 'newsPost',
    createdBy: { user: { displayName: people.patti.displayName } },
    publishingState: { level: 'published', versionId: '1.0' },
    display: {
      publishedOffsetMin: -180,
      category: 'HR News',
      thumbnailUrl: newsImages.benefits,
      authorPhotoUrl: people.patti.photoUrl
    }
  },
  {
    id: 'news-2',
    title: 'Office reopening: updated hybrid schedule',
    name: 'office-hybrid-schedule.aspx',
    webUrl: 'https://contoso.sharepoint.com/sites/intranet/SitePages/office-hybrid-schedule.aspx',
    description: 'Three anchor days a week starting next month, with new bookable collaboration zones.',
    createdOffsetMin: -330,
    promotionKind: 'newsPost',
    createdBy: { user: { displayName: people.nestor.displayName } },
    publishingState: { level: 'published', versionId: '1.0' },
    display: {
      publishedOffsetMin: -300,
      category: 'Facilities',
      thumbnailUrl: newsImages.office,
      authorPhotoUrl: people.nestor.photoUrl
    }
  },
  {
    id: 'news-3',
    title: 'Engineering all-hands recap',
    name: 'engineering-all-hands-recap.aspx',
    webUrl: 'https://contoso.sharepoint.com/sites/intranet/SitePages/engineering-all-hands-recap.aspx',
    description: 'Highlights from the quarterly all-hands, including the platform reliability roadmap.',
    createdOffsetMin: -1470,
    promotionKind: 'newsPost',
    createdBy: { user: { displayName: people.lee.displayName } },
    publishingState: { level: 'published', versionId: '1.0' },
    display: {
      publishedOffsetMin: -1440,
      category: 'Engineering',
      thumbnailUrl: newsImages.engineering,
      authorPhotoUrl: people.lee.photoUrl
    }
  },
  {
    id: 'news-4',
    title: 'New Contoso partnership announced',
    name: 'contoso-partnership.aspx',
    webUrl: 'https://contoso.sharepoint.com/sites/intranet/SitePages/contoso-partnership.aspx',
    description: 'A strategic partnership to accelerate AI-powered productivity for enterprise customers.',
    createdOffsetMin: -2910,
    promotionKind: 'newsPost',
    createdBy: { user: { displayName: people.isaiah.displayName } },
    publishingState: { level: 'published', versionId: '1.0' },
    display: {
      publishedOffsetMin: -2880,
      category: 'Company News',
      thumbnailUrl: newsImages.partnership,
      authorPhotoUrl: people.isaiah.photoUrl
    }
  }
];
