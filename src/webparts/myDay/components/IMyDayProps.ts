import type { IUser } from '../../../shared/myDay/models/myDay';
import type { MyDayTheme } from '../../../shared/myDay/models/presentation';
import type { MyDayTeamsTheme } from '../../../shared/myDay/components/MyDayThemeProvider';
import type { FoundryChat } from '../foundry/foundryChat';
import type { WorkIqPlanner } from '../workIq/workIqPlan';

export interface IMyDayProps {
  title?: string;
  instanceId: string;
  currentUser?: IUser;
  theme?: MyDayTheme;
  teamsTheme?: MyDayTeamsTheme;
  targetDocument: Document;
  planner: WorkIqPlanner;
  chat?: FoundryChat;
}
