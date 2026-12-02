jest.mock('react-markdown', () => ({ __esModule: true, default: 'review-markdown' }));

import * as React from 'react';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';

import MyDay from './MyDay';

describe('My Day SharePoint heading', () => {
  const planner = async (): Promise<{ items: [] }> => ({ items: [] });
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    container = document.body.appendChild(document.createElement('div'));
    root = createRoot(container);
  });

  afterEach(() => {
    act(() => root.unmount());
    container.remove();
  });

  test.each([undefined, '', '   '])('defaults to My Day for title %p', title => {
    act(() => root.render(<MyDay instanceId="title-test" title={title} targetDocument={document} planner={planner} />));
    expect(container.querySelector('h2')?.textContent).toBe('My Day');
  });

  test('uses the supplied title', () => {
    act(() => root.render(<MyDay instanceId="title-test" title="Team dashboard" targetDocument={document} planner={planner} />));
    expect(container.querySelector('h2')?.textContent).toBe('Team dashboard');
  });

  test('opens the dashboard directly in Teams and restores focus after closing chat', async () => {
    const chat = jest.fn();
    const click = (button: HTMLButtonElement): void => { act(() => button.click()); };
    act(() => root.render(<MyDay instanceId="teams-test" teamsTheme="dark" targetDocument={document} planner={planner} chat={chat} />));
    expect(container.querySelector('[data-display-mode="fullscreen"]')).not.toBeNull();
    expect(container.querySelector('[role="dialog"], [aria-haspopup="dialog"]')).toBeNull();
    const chatButton = Array.from(container.querySelectorAll('button')).find(node => node.textContent === 'Ask my day')!;
    const planButton = Array.from(container.querySelectorAll('button')).find(node => node.textContent === 'Plan my day')!;
    expect(planButton).toBeDefined();
    click(chatButton);
    expect(container.querySelector('[aria-label="How can I help today?"]')).not.toBeNull();
    expect(chat).not.toHaveBeenCalled();
    click(container.querySelector<HTMLButtonElement>('[aria-label="Close panel"]')!);
    expect(document.activeElement).toBe(chatButton);
    await act(async () => planButton.click());
    expect(container.querySelector('[aria-label="Plan my day"]')).not.toBeNull();
  });
});
