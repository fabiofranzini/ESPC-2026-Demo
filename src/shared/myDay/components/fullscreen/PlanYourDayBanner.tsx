import * as React from 'react';

import { Button, makeStyles, tokens, Text } from '@fluentui/react-components';
import { AgentsColor, Sparkle24Filled } from '@fluentui/react-icons';

import type { IMyDayData } from '../../models/myDay';

const shortViewport = '@media (max-height: 540px)';
const narrowToolbar = '@container my-day-toolbar (max-width: 640px)';

const useStyles = makeStyles({
  root: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
    flexWrap: 'wrap',
    width: '100%',
    boxSizing: 'border-box',
    padding: '16px 20px',
    borderRadius: tokens.borderRadiusXLarge,
    color: tokens.colorNeutralForegroundOnBrand,
    backgroundImage: `linear-gradient(120deg, ${tokens.colorBrandBackground} 0%, ${tokens.colorCompoundBrandBackgroundPressed} 100%)`,
    boxShadow: tokens.shadow8,
    [shortViewport]: {
      padding: '8px 12px',
      [narrowToolbar]: { justifyContent: 'center' }
    }
  },
  glyph: {
    flexShrink: 0,
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '44px',
    height: '44px',
    borderRadius: tokens.borderRadiusCircular,
    backgroundColor: 'rgba(255, 255, 255, 0.18)',
    [shortViewport]: {
      width: '36px',
      height: '36px',
      [narrowToolbar]: { display: 'none' }
    }
  },
  text: {
    display: 'flex',
    flexDirection: 'column',
    gap: '2px',
    flexGrow: 1,
    minWidth: '200px',
    [shortViewport]: { [narrowToolbar]: { display: 'none' } }
  },
  title: {
    fontWeight: tokens.fontWeightSemibold,
    color: tokens.colorNeutralForegroundOnBrand
  },
  subtitle: {
    color: tokens.colorNeutralForegroundOnBrand,
    opacity: 0.9
  },
  actions: {
    display: 'grid',
    gridAutoFlow: 'column',
    gridAutoColumns: 'minmax(0, 1fr)',
    gap: tokens.spacingHorizontalS,
    maxWidth: '100%'
  },
  button: {
    flexShrink: 0,
    backgroundColor: tokens.colorNeutralBackground1,
    color: tokens.colorBrandForeground1,
    ':hover': {
      backgroundColor: tokens.colorNeutralBackground1Hover,
      color: tokens.colorBrandForeground1
    },
    ':hover:active': {
      backgroundColor: tokens.colorNeutralBackground1Pressed,
      color: tokens.colorBrandForeground1
    }
  }
});

export interface IPlanYourDayBannerProps {
  data: IMyDayData;
  now: Date;
  onPlan: () => void;
  planButtonRef: React.Ref<HTMLButtonElement>;
  planButtonIcon?: React.ReactElement;
  onChat?: () => void;
  chatButtonRef?: React.Ref<HTMLButtonElement>;
}

const buildTagline = (data: IMyDayData, now: Date): string => {
  const meetingsAhead = data.meetings.filter((m) => m.end.getTime() > now.getTime()).length;
  const highTasks = data.tasks.filter((t) => !t.completed && t.importance === 'high').length;

  if (meetingsAhead === 0 && highTasks === 0) {
    return 'Your schedule is clear — a great moment to get ahead.';
  }

  const parts: string[] = [];
  if (meetingsAhead > 0) {
    parts.push(`${meetingsAhead} meeting${meetingsAhead === 1 ? '' : 's'}`);
  }
  if (highTasks > 0) {
    parts.push(`${highTasks} high-priority task${highTasks === 1 ? '' : 's'}`);
  }
  return `You have ${parts.join(' and ')} ahead. Let me prioritize them for you.`;
};

/** Full-width call-to-action that opens the "Plan my day" briefing. */
const PlanYourDayBanner: React.FunctionComponent<IPlanYourDayBannerProps> = (props) => {
  const styles = useStyles();
  const agentIconId = React.useId();
  const { data, now, onPlan, planButtonRef, planButtonIcon, onChat, chatButtonRef } = props;

  return (
    <div className={styles.root}>
      <span className={styles.glyph}>
        <Sparkle24Filled />
      </span>
      <div className={styles.text}>
        <Text size={500} className={styles.title}>
          Start your day smart
        </Text>
        <Text size={300} className={styles.subtitle}>
          {buildTagline(data, now)}
        </Text>
      </div>
      <div className={styles.actions}>
        <Button
          ref={planButtonRef}
          appearance="primary"
          size="large"
          className={styles.button}
          icon={planButtonIcon ?? <Sparkle24Filled />}
          onClick={onPlan}
        >
          Plan my day
        </Button>
        {onChat && (
          <Button
            ref={chatButtonRef}
            appearance="primary"
            size="large"
            className={styles.button}
            icon={<AgentsColor idPrefix={agentIconId} />}
            onClick={onChat}
          >
            Ask my day
          </Button>
        )}
      </div>
    </div>
  );
};

export default PlanYourDayBanner;
