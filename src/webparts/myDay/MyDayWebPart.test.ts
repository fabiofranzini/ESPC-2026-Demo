const mockBaseDispose = jest.fn();
jest.mock('react-dom/client', () => ({ createRoot: jest.fn() }));
jest.mock('@microsoft/sp-core-library', () => ({ Version: { parse: jest.fn() } }));
jest.mock('@microsoft/sp-property-pane', () => ({
  PropertyPaneTextField: (targetProperty: string, properties: unknown) => ({ targetProperty, properties })
}));
jest.mock('@microsoft/sp-webpart-base', () => ({
  BaseClientSideWebPart: class {
    public domElement = document.createElement('div');
    public instanceId = 'sharepoint-instance';
    public properties = { title: 'My Day' };
    public context = {
      pageContext: {
        web: { absoluteUrl: 'https://example.sharepoint.com' },
        user: { displayName: 'Megan Bowen', email: 'megan@example.test', loginName: 'megan' }
      },
      sdks: {}
    };
    protected async onInit(): Promise<void> { /* no host setup in the test */ }
    protected onDispose(): void { mockBaseDispose(); }
  }
}));
jest.mock('MyDayWebPartStrings', () => ({
  PropertyPaneDescription: 'Configure My Day',
  BasicGroupName: 'Display',
  TitleFieldLabel: 'Title'
}), { virtual: true });
jest.mock('./components/MyDay', () => ({ __esModule: true, default: 'my-day-web-part' }));

import type { IReadonlyTheme } from '@microsoft/sp-component-base';
import type { IPropertyPaneConfiguration } from '@microsoft/sp-property-pane';
import { createRoot } from 'react-dom/client';
import MyDayWebPart from './MyDayWebPart';

class TestWebPart extends MyDayWebPart {
  public initialize(teams: unknown): Promise<void> {
    Object.assign(this.context.sdks, { microsoftTeams: teams });
    return this.onInit();
  }
  public changeTitle(title: string): void {
    this.properties.title = title;
    this.render();
  }

  public changeTheme(theme: IReadonlyTheme): void { this.onThemeChanged(theme); }
  public dispose(): void { this.onDispose(); }
  public configuration(): IPropertyPaneConfiguration { return this.getPropertyPaneConfiguration(); }
}

describe('My Day SharePoint adapter', () => {
  const mockCreateRoot = jest.mocked(createRoot);

  beforeEach(() => {
    mockCreateRoot.mockReset();
    mockBaseDispose.mockClear();
  });

  test('reuses the root for title and theme updates', () => {
    const root = { render: jest.fn(), unmount: jest.fn() };
    mockCreateRoot.mockReturnValue(root);
    const webPart = new TestWebPart();

    webPart.render();
    webPart.changeTitle('Team dashboard');
    webPart.changeTheme({ isInverted: true } as IReadonlyTheme);

    expect(mockCreateRoot).toHaveBeenCalledTimes(1);
    expect(root.render).toHaveBeenCalledTimes(3);
    expect(root.render).toHaveBeenLastCalledWith(expect.objectContaining({
      props: expect.objectContaining({
        title: 'Team dashboard', theme: 'dark', instanceId: 'sharepoint-instance', planner: expect.any(Function)
      })
    }));
  });

  test('gives each web part its own root and disposes it before base cleanup', () => {
    const first = { render: jest.fn(), unmount: jest.fn() };
    const second = { render: jest.fn(), unmount: jest.fn() };
    mockCreateRoot.mockReturnValueOnce(first).mockReturnValueOnce(second);
    const firstWebPart = new TestWebPart();
    const secondWebPart = new TestWebPart();

    firstWebPart.render();
    secondWebPart.render();
    firstWebPart.dispose();

    expect(mockCreateRoot.mock.calls[0][0]).not.toBe(mockCreateRoot.mock.calls[1][0]);
    expect(first.unmount.mock.invocationCallOrder[0]).toBeLessThan(mockBaseDispose.mock.invocationCallOrder[0]);
    expect(second.unmount).not.toHaveBeenCalled();
  });

  test('binds the title field to the persisted title property', () => {
    const configuration = new TestWebPart().configuration();
    expect(configuration.pages[0].groups[0]).toMatchObject({
      groupFields: [{ targetProperty: 'title', properties: { label: 'Title' } }]
    });
  });

  test('uses Teams theme events without remounting and ignores late context after an event', async () => {
    const root = { render: jest.fn(), unmount: jest.fn() };
    mockCreateRoot.mockReturnValue(root);
    const webPart = new TestWebPart();
    let updateTheme!: (theme: string) => void;
    let resolveContext!: (context: { app: { theme: string } }) => void;
    const app = {
      registerOnThemeChangeHandler: jest.fn(listener => { updateTheme = listener; }),
      getContext: () => new Promise(resolve => { resolveContext = resolve; })
    };
    await webPart.initialize({ teamsJs: { app } });
    webPart.render();
    expect(root.render).toHaveBeenLastCalledWith(expect.objectContaining({
      props: expect.objectContaining({ teamsTheme: 'light', chat: expect.any(Function) })
    }));

    updateTheme('contrast');
    resolveContext({ app: { theme: 'dark' } });
    await Promise.resolve();
    expect(root.render).toHaveBeenLastCalledWith(expect.objectContaining({
      props: expect.objectContaining({ teamsTheme: 'contrast' })
    }));
    expect(mockCreateRoot).toHaveBeenCalledTimes(1);
    webPart.dispose();
    updateTheme('default');
    expect(root.render).toHaveBeenCalledTimes(2);
  });
});
