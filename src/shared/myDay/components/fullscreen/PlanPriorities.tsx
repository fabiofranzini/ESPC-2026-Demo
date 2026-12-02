import * as React from 'react';

import { makeStyles, mergeClasses, tokens, Text } from '@fluentui/react-components';
import { CalendarLtr20Regular, CheckmarkCircle20Regular, Clock20Regular, Mail20Regular, News20Regular } from '@fluentui/react-icons';

import type { FocusSource, IFocusItem } from '../../models/focusPlan';
import { fadeInUp } from '../../utils/motion';

const useStyles = makeStyles({
  itemEnter: {
    animationName: fadeInUp,
    animationDuration: tokens.durationSlow,
    animationTimingFunction: tokens.curveDecelerateMid,
    animationFillMode: 'both',
    '@media (prefers-reduced-motion: reduce)': {
      animationName: 'none',
      animationDuration: '1ms'
    }
  },
  headline: {
    color: tokens.colorNeutralForeground2,
    marginBottom: '16px'
  },
  list: {
    display: 'flex',
    flexDirection: 'column',
    gap: '10px'
  },
  item: {
    display: 'flex',
    gap: '12px',
    width: '100%',
    boxSizing: 'border-box',
    padding: '12px',
    borderRadius: tokens.borderRadiusLarge,
    border: `1px solid ${tokens.colorNeutralStroke2}`,
    backgroundColor: tokens.colorNeutralBackground1,
    boxShadow: tokens.shadow2,
    position: 'relative',
    overflow: 'hidden'
  },
  progressiveItem: {
    minHeight: '116px'
  },
  skeletonBlock: {
    borderRadius: tokens.borderRadiusCircular,
    backgroundColor: tokens.colorNeutralBackground3,
    backgroundImage: `linear-gradient(90deg, transparent, ${tokens.colorNeutralBackground1}, transparent)`,
    backgroundSize: '200% 100%',
    animationName: {
      from: { backgroundPositionX: '150%' },
      to: { backgroundPositionX: '-50%' }
    },
    animationDuration: '1.5s',
    animationIterationCount: 'infinite',
    '@media (prefers-reduced-motion: reduce)': {
      animationName: 'none',
      backgroundImage: 'none'
    }
  },
  skeletonRank: {
    width: '28px',
    height: '28px',
    flexShrink: 0
  },
  skeletonLine: {
    height: '9px',
    marginTop: '6px'
  },
  skeletonTitle: { width: '57%' },
  skeletonReason: { width: '91%' },
  skeletonReasonEnd: { width: '72%' },
  skeletonTime: { width: '29%' },
  rail: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: '4px',
    backgroundColor: tokens.colorBrandStroke1
  },
  rank: {
    flexShrink: 0,
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '28px',
    height: '28px',
    borderRadius: tokens.borderRadiusCircular,
    backgroundColor: tokens.colorBrandBackground2,
    color: tokens.colorBrandForeground1
  },
  content: {
    flexGrow: 1,
    minWidth: 0,
    display: 'flex',
    flexDirection: 'column',
    gap: '2px'
  },
  titleRow: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '6px',
    minWidth: 0
  },
  sourceIcon: {
    flexShrink: 0,
    display: 'inline-flex',
    color: tokens.colorNeutralForeground3
  },
  title: {
    fontWeight: tokens.fontWeightSemibold,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap'
  },
  reason: {
    color: tokens.colorNeutralForeground3
  },
  progressiveReason: {
    minHeight: '2.7em',
    overflowWrap: 'anywhere'
  },
  timeChip: {
    alignSelf: 'flex-start',
    marginTop: '4px',
    padding: '1px 8px',
    borderRadius: tokens.borderRadiusCircular,
    backgroundColor: tokens.colorNeutralBackground3,
    color: tokens.colorNeutralForeground2
  }
});

const SOURCE_ICON: Record<FocusSource, React.ReactElement> = {
  meeting: <CalendarLtr20Regular />,
  task: <CheckmarkCircle20Regular />,
  mail: <Mail20Regular />,
  news: <News20Regular />,
  focus: <Clock20Regular />
};

interface IPlanPrioritiesProps {
  headline?: string;
  items: IFocusItem[];
  progressive?: boolean;
  pending?: boolean;
}

/** Shared priority cards for the local and Work IQ briefings. */
export const PlanPriorities: React.FunctionComponent<IPlanPrioritiesProps> = ({ headline, items, progressive, pending }) => {
  const styles = useStyles();
  return (
    <>
      {headline && (
        <Text size={300} className={styles.headline} block>
          {headline}
        </Text>
      )}
      <div className={styles.list} aria-busy={progressive ? !!pending : undefined}>
        {items.map((item: IFocusItem, index: number) => (
          <div key={item.id} data-plan-item={progressive ? item.id : undefined}
            className={mergeClasses(styles.item, styles.itemEnter, progressive && styles.progressiveItem)}>
            <span className={styles.rail} />
            <span className={styles.rank}>{index + 1}</span>
            <div className={styles.content}>
              <span className={styles.titleRow}>
                <span className={styles.sourceIcon}>{SOURCE_ICON[item.source]}</span>
                <Text className={styles.title}>{item.title}</Text>
              </span>
              <Text size={200} className={mergeClasses(styles.reason, progressive && styles.progressiveReason)}>
                {item.reason}
              </Text>
              {item.referenceTime && (
                <Text size={200} className={styles.timeChip}>
                  {item.referenceTime}
                </Text>
              )}
              {item.suggestedTime && (
                <Text size={200} className={styles.timeChip}>
                  {item.suggestedTime}
                </Text>
              )}
            </div>
          </div>
        ))}
        {pending && (
          <div data-plan-skeleton="" aria-hidden="true" className={mergeClasses(styles.item, styles.progressiveItem)}>
            <div className={mergeClasses(styles.skeletonBlock, styles.skeletonRank)} />
            <div className={styles.content}>
              {[styles.skeletonTitle, styles.skeletonReason, styles.skeletonReasonEnd, styles.skeletonTime].map(width => (
                <div key={width} className={mergeClasses(styles.skeletonBlock, styles.skeletonLine, width)} />
              ))}
            </div>
          </div>
        )}
      </div>
    </>
  );
};
