import * as React from 'react';

import { makeStyles, mergeClasses, tokens, Text } from '@fluentui/react-components';
import type { IMyDayData } from '../../models/myDay';
import type { MyDayPanel } from '../../models/presentation';
import { fadeInUp } from '../../utils/motion';
import type { IMyDaySettings, PanelId } from '../../utils/settings';
import AgendaTimeline from './AgendaTimeline';
import FullscreenHero from './FullscreenHero';
import ImportantMail from './ImportantMail';
import NewsWall from './NewsWall';
import PlanMyDayPanel, { type IPlanMyDayPanelProps } from './PlanMyDayPanel';
import PlanYourDayBanner from './PlanYourDayBanner';
import QuickActionsPanel from './QuickActionsPanel';
import type { IRightPanelOptions } from './RightPanel';
import SettingsPanel from './SettingsPanel';
import TasksPanel from './TasksPanel';

/**
 * Props for the {@link MyDayFullscreen} view rendered when the host display mode
 * is `'fullscreen'`.
 */
export interface IMyDayFullscreenProps {
  data: IMyDayData;
  now: Date;
  onTaskToggle: (id: string) => void;
  openPanel: MyDayPanel;
  onPanelChange: (panel: MyDayPanel) => void;
  settings: IMyDaySettings;
  onSettingsChange: (patch: Partial<IMyDaySettings>) => void;
  sidePanelAppearance?: 'filled';
  heroAction?: React.ReactElement;
  planButtonIcon?: React.ReactElement;
  renderPlanPanel?: (props: IPlanMyDayPanelProps) => React.ReactNode;
  renderChatPanel?: (props: IRightPanelOptions) => React.ReactNode;
  useHostSizing?: boolean;
}

const useStyles = makeStyles({
  root: {
    display: 'flex',
    containerType: 'inline-size',
    containerName: 'my-day-dashboard',
    width: '100%',
    height: '100%',
    maxHeight: '100dvh',
    minHeight: 0,
    boxSizing: 'border-box',
    fontFamily: tokens.fontFamilyBase,
    backgroundColor: tokens.colorNeutralBackground2
  },
  hostSized: {
    // Let SPFx measure the content when Copilot initially grants a short iframe.
    height: 'auto',
    minHeight: '100dvh',
    maxHeight: 'none'
  },
  main: {
    display: 'flex',
    flexDirection: 'column',
    flexGrow: 1,
    minWidth: 0,
    minHeight: 0,
    overflow: 'clip',
    boxSizing: 'border-box'
  },
  mainWithPanel: {
    '@container my-day-dashboard (max-width: 760px)': { display: 'none' }
  },
  layout: {
    width: '100%',
    maxWidth: '1280px',
    margin: '0 auto',
    boxSizing: 'border-box',
    // Use more of the canvas on large / projector displays instead of leaving
    // wide empty margins pinned at 1280px.
    '@container my-day-dashboard (min-width: 1728px)': {
      maxWidth: '1440px'
    },
    '@container my-day-dashboard (min-width: 2160px)': {
      maxWidth: '1680px'
    }
  },
  hero: {
    flexShrink: 0,
    padding: '24px',
    '@media (max-height: 540px)': { padding: '8px 12px' }
  },
  toolbar: {
    flexShrink: 0,
    containerType: 'inline-size',
    containerName: 'my-day-toolbar',
    padding: '0 24px 20px',
    '@media (max-height: 540px)': { padding: '0 12px 8px' }
  },
  widgetArea: {
    position: 'relative',
    display: 'flex',
    flexDirection: 'column',
    flexGrow: 1,
    minHeight: 0,
    '&::before, &::after': {
      content: '""',
      position: 'absolute',
      insetInline: 0,
      height: tokens.spacingVerticalL,
      pointerEvents: 'none',
      opacity: 0,
      zIndex: 1
    },
    '&::before': {
      top: 0,
      backgroundImage: `linear-gradient(to bottom, ${tokens.colorNeutralBackground2}, transparent)`
    },
    '&::after': {
      bottom: 0,
      backgroundImage: `linear-gradient(to top, ${tokens.colorNeutralBackground2}, transparent)`
    },
    '&[data-scroll-above="true"]::before, &[data-scroll-below="true"]::after': { opacity: 1 },
    '@media (forced-colors: active)': {
      '&::before, &::after': { display: 'none' }
    }
  },
  widgetScroll: {
    flexGrow: 1,
    minHeight: 0,
    overflowY: 'auto',
    overscrollBehaviorY: 'contain'
  },
  widgetContent: {
    padding: '0 24px 12px',
    '@media (max-height: 540px)': { padding: '0 12px 8px' }
  },
  grid: {
    display: 'grid',
    // Auto-fit tracks so the dashboard re-flows to the number of visible
    // columns and to the available width (3 → 2 → 1) without fixed breakpoints.
    gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 320px), 1fr))',
    gap: '20px',
    alignItems: 'start',
    width: '100%'
  },
  column: {
    display: 'flex',
    flexDirection: 'column',
    gap: '20px',
    minWidth: 0
  },
  enter: {
    animationName: fadeInUp,
    animationDuration: tokens.durationSlow,
    animationTimingFunction: tokens.curveDecelerateMid,
    animationFillMode: 'both',
    '@media (prefers-reduced-motion: reduce)': {
      animationName: 'none',
      animationDuration: '1ms',
      animationDelay: '0ms'
    }
  },
  delay0: { animationDelay: '0ms' },
  delay1: { animationDelay: '70ms' },
  delay2: { animationDelay: '140ms' },
  delay3: { animationDelay: '210ms' },
  delay4: { animationDelay: '280ms' },
  footer: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
    flexWrap: 'wrap',
    flexShrink: 0,
    padding: '8px 24px 16px',
    color: tokens.colorNeutralForeground3,
    textAlign: 'center',
    '@media (max-height: 540px)': { rowGap: 0, padding: '4px 12px' }
  },
  footerDot: {
    color: tokens.colorNeutralForeground4,
    '@media (max-height: 540px)': { display: 'none' }
  },
  footerLink: {
    border: 'none',
    backgroundColor: 'transparent',
    padding: 0,
    color: tokens.colorBrandForegroundLink,
    cursor: 'pointer',
    fontFamily: tokens.fontFamilyBase,
    fontSize: tokens.fontSizeBase200,
    textDecorationLine: 'none',
    ':hover': {
      textDecorationLine: 'underline'
    }
  }
});

/**
 * Fullscreen display-mode view: a responsive dashboard with the time-aware hero,
 * a "Plan my day" briefing, and the agenda / tasks / mail / news / quick-action
 * panels. Renders the active right drawer (Plan my day and Settings are mutually
 * exclusive). Theme is inherited from the surrounding provider.
 */
const MyDayFullscreen: React.FunctionComponent<IMyDayFullscreenProps> = (props) => {
  const styles = useStyles();
  const { data, now, onTaskToggle, openPanel, onPanelChange: setOpenPanel, settings, onSettingsChange } = props;
  const renderPlanPanel = props.renderPlanPanel ?? ((panelProps: IPlanMyDayPanelProps) => <PlanMyDayPanel {...panelProps} />);
  const settingsButton = React.useRef<HTMLButtonElement>(null);
  const planButton = React.useRef<HTMLButtonElement>(null);
  const chatButton = React.useRef<HTMLButtonElement>(null);
  const previousPanel = React.useRef(openPanel);
  const widgetScroll = React.useRef<HTMLDivElement>(null);
  const widgetContent = React.useRef<HTMLDivElement>(null);
  const [scrollEdges, setScrollEdges] = React.useState({ above: false, below: false });

  const updateScrollEdges = React.useCallback((): void => {
    const viewport = widgetScroll.current;
    if (!viewport) return;
    const { scrollHeight, scrollTop, clientHeight } = viewport;
    const above = scrollTop > 1;
    const below = clientHeight > 0 && scrollHeight - clientHeight - scrollTop > 1;
    setScrollEdges(previous => previous.above === above && previous.below === below ? previous : { above, below });
  }, []);

  React.useLayoutEffect(() => {
    const viewport = widgetScroll.current;
    const content = widgetContent.current;
    if (!viewport || !content) return;
    updateScrollEdges();
    const Observer = viewport.ownerDocument.defaultView?.ResizeObserver;
    if (!Observer) return;
    const observer = new Observer(updateScrollEdges);
    observer.observe(viewport);
    observer.observe(content);
    return () => observer.disconnect();
  }, [updateScrollEdges]);

  React.useLayoutEffect(() => {
    if (openPanel === 'none' && previousPanel.current !== 'none') {
      const opener = previousPanel.current === 'chat' ? chatButton : previousPanel.current === 'plan' ? planButton : settingsButton;
      (opener.current ?? settingsButton.current)?.focus();
    }
    previousPanel.current = openPanel;
  }, [openPanel]);

  const isPanelVisible = (id: PanelId): boolean =>
    settings.visiblePanels.indexOf(id) !== -1;

  // Static per-position delay classes for the staggered entrance (avoids inline
  // styles); indexed by the block's position in the cascade.
  const delayClasses = [styles.delay0, styles.delay1, styles.delay2, styles.delay3, styles.delay4];
  const enterAt = (index: number): string =>
    mergeClasses(styles.enter, delayClasses[Math.min(index, delayClasses.length - 1)]);

  // Group the visible panels into their columns and drop empty columns so the
  // auto-fit grid re-flows to the number of visible columns.
  const columns: React.ReactNode[] = [];

  if (isPanelVisible('agenda')) {
    columns.push(
      <div key="agenda" className={mergeClasses(styles.column, enterAt(2 + columns.length))}>
        <AgendaTimeline meetings={data.meetings} now={now} />
      </div>
    );
  }

  const middleColumn: React.ReactNode[] = [];
  if (isPanelVisible('tasks')) {
    middleColumn.push(<TasksPanel key="tasks" tasks={data.tasks} now={now} onToggleTask={onTaskToggle} />);
  }
  if (isPanelVisible('mail')) {
    middleColumn.push(<ImportantMail key="mail" mail={data.mail} now={now} />);
  }
  if (middleColumn.length > 0) {
    columns.push(
      <div key="middle" className={mergeClasses(styles.column, enterAt(2 + columns.length))}>
        {middleColumn}
      </div>
    );
  }

  const rightColumn: React.ReactNode[] = [];
  if (isPanelVisible('news')) {
    rightColumn.push(<NewsWall key="news" news={data.news} now={now} />);
  }
  if (isPanelVisible('quickActions') && data.quickActions && data.quickActions.length > 0) {
    rightColumn.push(<QuickActionsPanel key="quickActions" actions={data.quickActions} />);
  }
  if (rightColumn.length > 0) {
    columns.push(
      <div key="right" className={mergeClasses(styles.column, enterAt(2 + columns.length))}>
        {rightColumn}
      </div>
    );
  }

  return (
    <div className={mergeClasses(styles.root, props.useHostSizing && styles.hostSized)} data-display-mode="fullscreen">
      <div className={mergeClasses(styles.main, openPanel !== 'none' ? styles.mainWithPanel : undefined)}>
        <div className={mergeClasses(styles.layout, styles.hero, enterAt(0))}>
          <FullscreenHero
            user={data.user}
            weather={data.weather}
            now={now}
            useFahrenheit={settings.useFahrenheit}
            settingsButtonRef={settingsButton}
            onOpenSettings={() => setOpenPanel('settings')}
            trailingAction={props.heroAction}
          />
        </div>
        {isPanelVisible('planMyDay') && (
          <div className={mergeClasses(styles.layout, styles.toolbar, enterAt(1))}>
            <PlanYourDayBanner data={data} now={now} onPlan={() => setOpenPanel('plan')} planButtonRef={planButton}
              planButtonIcon={props.planButtonIcon}
              onChat={props.renderChatPanel ? () => setOpenPanel('chat') : undefined} chatButtonRef={chatButton}
            />
          </div>
        )}
        <div className={styles.widgetArea} data-scroll-above={scrollEdges.above} data-scroll-below={scrollEdges.below}>
          <div className={styles.widgetScroll} ref={widgetScroll} onScroll={updateScrollEdges}
            role="region" aria-label="Dashboard widgets" tabIndex={scrollEdges.above || scrollEdges.below ? 0 : undefined}
          >
            <div className={mergeClasses(styles.layout, styles.widgetContent)} ref={widgetContent}>
              {columns.length > 0 && <div className={styles.grid}>{columns}</div>}
            </div>
          </div>
        </div>
        <div className={mergeClasses(styles.layout, styles.footer)}>
          <Text size={200}>AI-generated data for the scenario demo</Text>
          <span className={styles.footerDot}>·</span>
          <Text size={200}>Data structures aligned with Microsoft Graph</Text>
          <span className={styles.footerDot}>·</span>
          <a
            className={styles.footerLink}
            href="https://aka.ms/spfx/issues"
            target="_blank"
            rel="noopener noreferrer"
          >
            Give feedback
          </a>
        </div>
      </div>

      {openPanel === 'plan' && renderPlanPanel({
        data, now, onDismiss: () => setOpenPanel('none'), appearance: props.sidePanelAppearance
      })}
      {openPanel === 'chat' && props.renderChatPanel?.({
        onDismiss: () => setOpenPanel('none'), appearance: props.sidePanelAppearance
      })}
      {openPanel === 'settings' && (
        <SettingsPanel
          settings={settings}
          onChange={onSettingsChange}
          onDismiss={() => setOpenPanel('none')}
          appearance={props.sidePanelAppearance}
        />
      )}
    </div>
  );
};

export default MyDayFullscreen;
