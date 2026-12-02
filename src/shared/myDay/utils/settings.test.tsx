import * as React from 'react';
import { act } from 'react';
import { createRoot } from 'react-dom/client';

import { DEFAULT_SETTINGS, loadSettings, saveSettings, useMyDaySettings } from './settings';

describe('My Day settings storage', () => {
  beforeEach(() => sessionStorage.clear());

  test('isolates SharePoint instances and preserves the Copilot key', () => {
    const first = 'myDay.settings.sharepoint.first';
    const second = 'myDay.settings.sharepoint.second';
    saveSettings({ ...DEFAULT_SETTINGS, useFahrenheit: true }, first);
    saveSettings({ ...DEFAULT_SETTINGS, city: 'Amsterdam' }, second);
    saveSettings({ ...DEFAULT_SETTINGS, country: 'Italy' });

    expect(loadSettings(first)).toMatchObject({ useFahrenheit: true, city: DEFAULT_SETTINGS.city });
    expect(loadSettings(second)).toMatchObject({ useFahrenheit: false, city: 'Amsterdam' });
    expect(loadSettings()).toMatchObject({ useFahrenheit: false, country: 'Italy' });
    expect(JSON.parse(sessionStorage.getItem('myDay.settings') || '{}')).toMatchObject({ country: 'Italy' });
  });

  test('retains changes for the mounted instance when session storage cannot be accessed', () => {
    const storage = jest.spyOn(window, 'sessionStorage', 'get').mockImplementation(() => {
      throw new Error('Storage unavailable');
    });
    const container = document.body.appendChild(document.createElement('div'));
    const root = createRoot(container);
    const Instance: React.FunctionComponent = () => {
      const [settings, update] = useMyDaySettings('myDay.settings.sharepoint.first');
      return <button onClick={() => update({ useFahrenheit: true })}>{settings.useFahrenheit ? 'Fahrenheit' : 'Celsius'}</button>;
    };

    try {
      act(() => root.render(<Instance />));
      const button = container.querySelector('button');
      expect(button?.textContent).toBe('Celsius');
      act(() => button?.click());
      expect(button?.textContent).toBe('Fahrenheit');
    } finally {
      act(() => root.unmount());
      container.remove();
      storage.mockRestore();
    }
  });
});
