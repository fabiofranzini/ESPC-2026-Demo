import type { MyDayTeamsTheme } from '../../../shared/myDay/components/MyDayThemeProvider';

interface ITeamsThemeHost {
  getContext: () => Promise<{ app: { theme: string } }>;
  registerOnThemeChangeHandler: (listener: (theme: string) => void) => void;
}

type ThemeListener = (theme: string) => void;
const hostListeners = new WeakMap<ITeamsThemeHost, Set<ThemeListener>>();

/** TeamsJS supports one registered theme callback per frame. Share it across instances. */
export function watchTeamsTheme(app: ITeamsThemeHost, onTheme: (theme: MyDayTeamsTheme) => void): () => void {
  let listeners = hostListeners.get(app);
  if (!listeners) {
    const subscribers = new Set<ThemeListener>();
    app.registerOnThemeChangeHandler(theme => subscribers.forEach(listener => listener(theme)));
    hostListeners.set(app, subscribers);
    listeners = subscribers;
  }
  const subscribers = listeners;
  let receivedUpdate = false;
  const listener: ThemeListener = theme => {
    receivedUpdate = true;
    onTheme(theme === 'dark' || theme === 'contrast' ? theme : 'light');
  };
  subscribers.add(listener);
  app.getContext().then(context => {
    if (!receivedUpdate && subscribers.has(listener)) listener(context.app.theme);
  }).catch(() => undefined);
  return () => { subscribers.delete(listener); };
}
