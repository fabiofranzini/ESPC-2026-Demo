import * as React from 'react';

import { Button, Card, makeStyles, mergeClasses, tokens, Text } from '@fluentui/react-components';
import { Dismiss20Regular } from '@fluentui/react-icons';

const useStyles = makeStyles({
  root: {
    flexShrink: 0,
    alignSelf: 'stretch',
    width: '380px',
    maxWidth: '100%',
    boxSizing: 'border-box',
    display: 'flex',
    flexDirection: 'column',
    minHeight: 0,
    animationDuration: tokens.durationGentle,
    animationName: {
      from: { opacity: 0 },
      to: { opacity: 1 }
    },
    '@media (prefers-reduced-motion: reduce)': {
      animationName: 'none',
      animationDuration: '1ms'
    }
  },
  drawer: {
    backgroundColor: tokens.colorNeutralBackground1,
    borderLeft: `1px solid ${tokens.colorNeutralStroke2}`,
    boxShadow: tokens.shadow28
  },
  inset: {
    padding: `${tokens.spacingVerticalM} ${tokens.spacingHorizontalM}`
  },
  card: {
    flexGrow: 1,
    minHeight: 0,
    minWidth: 0,
    padding: 0,
    gap: 0
  },
  cardEdge: {
    flexShrink: 0
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    boxSizing: 'border-box',
    padding: '16px 16px 12px',
    borderBottom: `1px solid ${tokens.colorNeutralStroke2}`
  },
  headerText: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '8px',
    flexGrow: 1,
    minWidth: 0
  },
  headerIcon: {
    flexShrink: 0,
    display: 'inline-flex',
    color: tokens.colorBrandForeground1
  },
  title: {
    fontWeight: tokens.fontWeightSemibold,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap'
  },
  body: {
    flexGrow: 1,
    minHeight: 0,
    overflowY: 'auto',
    boxSizing: 'border-box',
    padding: tokens.spacingHorizontalL
  },
  controlledScroll: {
    overflowAnchor: 'none',
    scrollBehavior: 'auto'
  },
  fixedBody: {
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden',
    paddingInline: 0
  },
  fullWidthOnNarrow: {
    '@container my-day-dashboard (max-width: 760px)': { width: '100%' }
  },
  footnote: {
    boxSizing: 'border-box',
    padding: '10px 16px',
    borderTop: `1px solid ${tokens.colorNeutralStroke2}`,
    color: tokens.colorNeutralForeground3
  }
});

export interface IRightPanelOptions {
  appearance?: 'filled';
  onDismiss: () => void;
}

export interface IRightPanelProps extends IRightPanelOptions {
  title: string;
  icon?: React.ReactElement;
  /** Small muted line pinned to the bottom (e.g. a disclaimer). */
  footnote?: string;
  bodyRef?: React.Ref<HTMLDivElement>;
  onBodyScroll?: React.UIEventHandler<HTMLDivElement>;
  fixedBody?: boolean;
  children: React.ReactNode;
}

/**
 * Shared right-side drawer shell used by both the "Plan my day" and Settings
 * panels. Renders as a sibling column so the dashboard yields the remaining
 * width while it is open (only one is mounted at a time).
 */
const RightPanel: React.FunctionComponent<IRightPanelProps> = (props) => {
  const styles = useStyles();
  const { title, appearance, icon, onDismiss, footnote, bodyRef, onBodyScroll, fixedBody, children } = props;
  const fixedEdge = appearance ? styles.cardEdge : undefined;

  const content = (
    <>
      <div className={mergeClasses(styles.header, fixedEdge)}>
        <span className={styles.headerText}>
          {icon && <span className={styles.headerIcon}>{icon}</span>}
          <Text size={400} className={styles.title}>
            {title}
          </Text>
        </span>
        <Button
          appearance="subtle"
          size="small"
          icon={<Dismiss20Regular />}
          aria-label="Close panel"
          onClick={onDismiss}
        />
      </div>
      <div
        className={mergeClasses(styles.body, onBodyScroll && styles.controlledScroll, fixedBody && styles.fixedBody)}
        ref={bodyRef}
        onScroll={onBodyScroll}
        tabIndex={onBodyScroll ? 0 : undefined}
      >
        {children}
      </div>
      {footnote && (
        <Text size={200} className={mergeClasses(styles.footnote, fixedEdge)}>
          {footnote}
        </Text>
      )}
    </>
  );

  return (
    <aside className={mergeClasses(styles.root, appearance ? styles.inset : styles.drawer, fixedBody && styles.fullWidthOnNarrow)}
      role="complementary" aria-label={title}
    >
      {appearance ? <Card appearance={appearance} size="large" orientation="vertical" className={styles.card}>{content}</Card> : content}
    </aside>
  );
};

export default RightPanel;
