import * as React from 'react';

import { makeStyles, Spinner, tokens, Text } from '@fluentui/react-components';
import { Sparkle20Regular } from '@fluentui/react-icons';

import type { IMyDayData } from '../../models/myDay';
import { planMyDay } from '../../services/planMyDay';
import { PlanPriorities } from './PlanPriorities';
import RightPanel, { type IRightPanelOptions } from './RightPanel';

const useStyles = makeStyles({
  thinking: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '12px',
    minHeight: '200px',
    color: tokens.colorNeutralForeground3
  },
  shimmer: {
    height: '3px',
    width: '100%',
    marginBottom: '14px',
    borderRadius: tokens.borderRadiusCircular,
    backgroundImage: `linear-gradient(90deg, ${tokens.colorNeutralBackground3} 0%, ${tokens.colorBrandBackground} 50%, ${tokens.colorNeutralBackground3} 100%)`,
    backgroundSize: '200% 100%',
    backgroundRepeat: 'no-repeat',
    animationName: {
      from: { backgroundPositionX: '200%' },
      to: { backgroundPositionX: '-200%' }
    },
    animationDuration: '1.3s',
    animationIterationCount: 'infinite',
    animationTimingFunction: 'linear',
    '@media (prefers-reduced-motion: reduce)': {
      animationName: 'none'
    }
  }
});

export interface IPlanMyDayPanelProps extends IRightPanelOptions {
  data: IMyDayData;
  now: Date;
}

/** Right drawer that simulates an assistant briefing, then streams the focus plan. */
const PlanMyDayPanel: React.FunctionComponent<IPlanMyDayPanelProps> = ({ data, now, onDismiss, appearance }) => {
  const styles = useStyles();
  const [phase, setPhase] = React.useState<'thinking' | 'streaming' | 'done'>('thinking');
  const [revealed, setRevealed] = React.useState(0);

  const plan = React.useMemo(() => planMyDay(data, now), [data, now]);

  // Kick off: a brief "thinking" pause, then stream the items in one by one.
  // Honors reduced-motion by revealing everything at once.
  React.useEffect(() => {
    const reduced =
      typeof window !== 'undefined' &&
      !!window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (reduced) {
      setRevealed(plan.items.length);
      setPhase('done');
      return;
    }

    const handle = window.setTimeout(() => setPhase('streaming'), 800);
    return () => window.clearTimeout(handle);
  }, [plan.items.length]);

  // Streamed reveal: mount one recommendation at a time for the "composing" feel.
  React.useEffect(() => {
    if (phase !== 'streaming') {
      return;
    }
    if (revealed >= plan.items.length) {
      setPhase('done');
      return;
    }
    const handle = window.setTimeout(() => setRevealed((count) => count + 1), 220);
    return () => window.clearTimeout(handle);
  }, [phase, revealed, plan.items.length]);

  const generating = phase !== 'done';

  return (
    <RightPanel
      title="Plan my day"
      appearance={appearance}
      icon={<Sparkle20Regular />}
      onDismiss={onDismiss}
      footnote="Generated locally from sample data. No AI or WorkIQ service was called, and no external data was changed."
    >
      {generating && <div className={styles.shimmer} aria-hidden="true" />}
      {phase === 'thinking' ? (
        <div className={styles.thinking}>
          <Spinner size="medium" />
          <Text>Prioritizing what matters most…</Text>
        </div>
      ) : (
        <PlanPriorities headline={plan.headline} items={plan.items.slice(0, revealed)} />
      )}
    </RightPanel>
  );
};

export default PlanMyDayPanel;
