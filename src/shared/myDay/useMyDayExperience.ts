import * as React from 'react';

import type { IMyDayData, IUser } from './models/myDay';
import type { MyDayFocus, MyDayPanel } from './models/presentation';
import { MockMyDayDataService } from './services/MockMyDayDataService';
import { useMyDaySettings, type IMyDaySettings } from './utils/settings';

interface IMyDayExperience {
  data: IMyDayData;
  now: Date;
  view: MyDayFocus;
  onViewChange: (view: MyDayFocus) => void;
  openPanel: MyDayPanel;
  onPanelChange: (panel: MyDayPanel) => void;
  settings: IMyDaySettings;
  onSettingsChange: (patch: Partial<IMyDaySettings>) => void;
  onTaskToggle: (id: string) => void;
}

/** Owns the data and view state for one mounted My Day experience. */
export function useMyDayExperience(focus: MyDayFocus, currentUser?: IUser, settingsKey?: string): IMyDayExperience {
  const [now] = React.useState(() => new Date());
  const [snapshot, setSnapshot] = React.useState(() => new MockMyDayDataService().getMyDay(now));
  const [view, onViewChange] = React.useState(focus);
  const [openPanel, onPanelChange] = React.useState<MyDayPanel>(focus === 'plan' ? 'plan' : 'none');
  const [settings, onSettingsChange] = useMyDaySettings(settingsKey);
  const data = React.useMemo(
    () => currentUser ? { ...snapshot, user: currentUser } : snapshot,
    [snapshot, currentUser]
  );
  const onTaskToggle = (id: string): void => {
    setSnapshot(previous => ({
      ...previous,
      tasks: previous.tasks.map(task => task.id === id ? { ...task, completed: !task.completed } : task)
    }));
  };

  return { data, now, view, onViewChange, openPanel, onPanelChange, settings, onSettingsChange, onTaskToggle };
}
