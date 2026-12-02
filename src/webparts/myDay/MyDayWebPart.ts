import * as React from 'react';
import { createRoot, type Root } from 'react-dom/client';

import type { IReadonlyTheme } from '@microsoft/sp-component-base';
import { Version } from '@microsoft/sp-core-library';
import { PropertyPaneTextField, type IPropertyPaneConfiguration } from '@microsoft/sp-property-pane';
import { BaseClientSideWebPart } from '@microsoft/sp-webpart-base';
import * as strings from 'MyDayWebPartStrings';

import type { MyDayTheme } from '../../shared/myDay/models/presentation';
import type { MyDayTeamsTheme } from '../../shared/myDay/components/MyDayThemeProvider';
import { resolveCurrentUser } from '../../shared/myDay/services/CurrentUserService';
import MyDay from './components/MyDay';
import { FOUNDRY_CHAT_CONFIG } from './foundry/foundryChatConfig';
import { streamFoundryChat, type FoundryChat } from './foundry/foundryChat';
import { watchTeamsTheme } from './services/teamsTheme';
import { loadWorkIqPlan, WORK_IQ_RESOURCE, type WorkIqPlanner } from './workIq/workIqPlan';

export interface IMyDayWebPartProps {
  title: string;
}

export default class MyDayWebPart extends BaseClientSideWebPart<IMyDayWebPartProps> {
  private _theme: MyDayTheme = 'light';
  private _teamsTheme: MyDayTeamsTheme = 'light';
  private _unwatchTeamsTheme?: () => void;
  private _root: Root | undefined;

  private async _getToken(resource: string): Promise<string> {
    const provider = await this.context.aadTokenProviderFactory.getTokenProvider();
    return provider.getToken(resource);
  }

  private readonly _planner: WorkIqPlanner = (snapshot, signal, onProgress) =>
    loadWorkIqPlan(snapshot, signal, () => this._getToken(WORK_IQ_RESOURCE), undefined, onProgress);

  private readonly _chat: FoundryChat = (snapshot, messages, signal, onEvent) =>
    streamFoundryChat(snapshot, messages, signal, () => this._getToken(FOUNDRY_CHAT_CONFIG.audience), onEvent);

  protected async onInit(): Promise<void> {
    await super.onInit();
    const app = this.context.sdks.microsoftTeams?.teamsJs.app;
    if (app) {
      this._unwatchTeamsTheme = watchTeamsTheme(app, theme => {
        if (this._teamsTheme === theme) return;
        this._teamsTheme = theme;
        if (this._root) this.render();
      });
    }
  }

  public render(): void {
    if (!this._root) {
      this._root = createRoot(this.domElement);
    }

    this._root.render(React.createElement(MyDay, {
      title: this.properties.title,
      theme: this._theme,
      teamsTheme: this.context.sdks?.microsoftTeams ? this._teamsTheme : undefined,
      currentUser: resolveCurrentUser(this.context),
      instanceId: this.instanceId,
      targetDocument: this.domElement.ownerDocument,
      planner: this._planner,
      chat: this._chat
    }));
  }

  protected onThemeChanged(currentTheme: IReadonlyTheme | undefined): void {
    if (this.context.sdks?.microsoftTeams) return;
    const theme = currentTheme?.isInverted ? 'dark' : 'light';
    if (theme !== this._theme) {
      this._theme = theme;
      if (this._root) this.render();
    }
  }

  protected onDispose(): void {
    this._unwatchTeamsTheme?.();
    this._unwatchTeamsTheme = undefined;
    this._root?.unmount();
    this._root = undefined;
    super.onDispose();
  }

  protected get dataVersion(): Version {
    return Version.parse('1.0');
  }

  protected getPropertyPaneConfiguration(): IPropertyPaneConfiguration {
    return {
      pages: [{
        header: { description: strings.PropertyPaneDescription },
        groups: [{
          groupName: strings.BasicGroupName,
          groupFields: [PropertyPaneTextField('title', { label: strings.TitleFieldLabel })]
        }]
      }]
    };
  }
}
