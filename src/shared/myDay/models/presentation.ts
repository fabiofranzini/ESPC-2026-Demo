export const MY_DAY_FOCUSES = ['summary', 'meetings', 'tasks', 'news', 'mail', 'plan'] as const;
export type MyDayFocus = (typeof MY_DAY_FOCUSES)[number];
export type MyDayTheme = 'light' | 'dark';
export type MyDayPanel = 'none' | 'plan' | 'chat' | 'settings';
