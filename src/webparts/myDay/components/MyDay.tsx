import * as React from 'react';

import { Button, DialogTrigger, makeStyles, tokens } from '@fluentui/react-components';
import { Dismiss20Regular, TextBulletListSquareSparkleColor } from '@fluentui/react-icons';

import MyDayFullscreen from '../../../shared/myDay/components/fullscreen/MyDayFullscreen';
import type { MyDayPanel } from '../../../shared/myDay/models/presentation';
import MyDayInline from '../../../shared/myDay/components/inline/MyDayInline';
import MyDayThemeProvider from '../../../shared/myDay/components/MyDayThemeProvider';
import { useMyDayExperience } from '../../../shared/myDay/useMyDayExperience';
import { createPlanSnapshot, type IPlanSnapshot } from '../services/dashboardSnapshot';
import FoundryChatPanel from '../foundry/FoundryChatPanel';
import { useFoundryConversation } from '../foundry/useFoundryConversation';
import WorkIqPlanPanel from '../workIq/WorkIqPlanPanel';
import type { IMyDayProps } from './IMyDayProps';
import { SharePointMyDayDialog } from './SharePointMyDayDialog';

const MINIMUM_DIALOG_VIEWPORT = '(min-width: 960px) and (min-height: 720px)';

const useStyles = makeStyles({
  teamsCanvas: {
    display: 'flex',
    width: '100%',
    height: '100dvh',
    minWidth: 0,
    minHeight: 0,
    overflow: 'hidden',
    backgroundColor: tokens.colorNeutralBackground2
  }
});

const MyDayContent: React.FunctionComponent<IMyDayProps> = (props) => {
  const { currentUser, instanceId, targetDocument, planner, chat } = props;
  const isTeams = props.teamsTheme !== undefined;
  const title = props.title?.trim() || 'My Day';
  const styles = useStyles();
  const planIconId = React.useId();
  const experience = useMyDayExperience('summary', currentUser, 'myDay.settings.sharepoint.' + instanceId);
  const viewport = React.useMemo(
    () => isTeams ? undefined : targetDocument.defaultView?.matchMedia?.(MINIMUM_DIALOG_VIEWPORT),
    [isTeams, targetDocument]
  );
  const [canExpand, setCanExpand] = React.useState(() => viewport?.matches ?? false);
  const [open, setOpen] = React.useState(false);
  const [planSnapshot, setPlanSnapshot] = React.useState<IPlanSnapshot>();
  const { openPanel, onPanelChange } = experience;
  const dashboardVisible = isTeams || open;
  const heading = React.useRef<HTMLHeadingElement>(null);
  const previouslyOpen = React.useRef(false);

  const getSnapshot = (): IPlanSnapshot => createPlanSnapshot(
    experience.data, new Date(), Intl.DateTimeFormat().resolvedOptions().timeZone
  );
  const conversation = useFoundryConversation(chat, getSnapshot, dashboardVisible && openPanel === 'chat', targetDocument.defaultView ?? undefined);
  const selectPanel = (panel: MyDayPanel): void => {
    setPlanSnapshot(panel === 'plan' ? getSnapshot() : undefined);
    onPanelChange(panel);
  };

  React.useEffect(() => {
    if (!dashboardVisible && openPanel !== 'none') {
      setPlanSnapshot(undefined);
      onPanelChange('none');
    }
  }, [dashboardVisible, openPanel, onPanelChange]);

  React.useEffect(() => {
    if (!viewport) return;
    const updateViewport = (): void => {
      setCanExpand(viewport.matches);
      if (!viewport.matches) setOpen(false);
    };
    updateViewport();
    viewport.addEventListener('change', updateViewport);
    return () => viewport.removeEventListener('change', updateViewport);
  }, [viewport]);

  React.useEffect(() => {
    if (previouslyOpen.current && !open && !canExpand) {
      heading.current?.focus();
    }
    previouslyOpen.current = open;
  }, [canExpand, open]);

  const dashboard = (
    <MyDayFullscreen {...experience} onPanelChange={selectPanel} sidePanelAppearance="filled"
      heroAction={isTeams ? undefined : (
        <DialogTrigger disableButtonEnhancement>
          <Button appearance="subtle" shape="circular" icon={<Dismiss20Regular />} aria-label="Close" title="Close" />
        </DialogTrigger>
      )}
      planButtonIcon={<TextBulletListSquareSparkleColor idPrefix={planIconId} />}
      renderPlanPanel={({ onDismiss, appearance }) => dashboardVisible && planSnapshot && (
        <WorkIqPlanPanel
          snapshot={planSnapshot}
          onRetry={() => selectPanel('plan')}
          planner={planner}
          onDismiss={onDismiss}
          appearance={appearance}
        />
      )}
      renderChatPanel={chat ? ({ onDismiss, appearance }) => dashboardVisible && (
        <FoundryChatPanel conversation={conversation} appearance={appearance} onDismiss={onDismiss} />
      ) : undefined}
    />
  );
  if (isTeams) return <div className={styles.teamsCanvas} role="region" aria-label={title}>{dashboard}</div>;

  return (
    <SharePointMyDayDialog title={title} heading={heading} canExpand={canExpand} open={open}
      onOpenChange={setOpen} dashboard={dashboard}>
      <MyDayInline {...experience} />
    </SharePointMyDayDialog>
  );
};

const MyDay: React.FunctionComponent<IMyDayProps> = (props) => (
  <MyDayThemeProvider theme={props.theme} teamsTheme={props.teamsTheme} targetDocument={props.targetDocument}>
    <MyDayContent {...props} />
  </MyDayThemeProvider>
);

export default MyDay;
