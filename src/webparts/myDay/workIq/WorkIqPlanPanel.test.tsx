jest.mock('react-markdown', () => ({
  __esModule: true,
  default: ({ children }: { children: string }) => children === '---' ? null : children
}));

import * as React from 'react';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';

import { MockMyDayDataService } from '../../../shared/myDay/services/MockMyDayDataService';
import { WorkIqRefusalError, WorkIqStreamInterruptedError } from './workIqChatStream';
import { createPlanSnapshot } from '../services/dashboardSnapshot';
import { WorkIqAccessError, type WorkIqPlanner } from './workIqPlan';
import type { IFocusItem } from '../../../shared/myDay/models/focusPlan';
import WorkIqPlanPanel from './WorkIqPlanPanel';

const now = new Date('2026-10-20T09:00:00Z');
const snapshot = createPlanSnapshot(new MockMyDayDataService().getMyDay(now), now, 'Europe/Amsterdam');

describe('SharePoint Work IQ panel', () => {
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

  function render(planner: WorkIqPlanner, captured = snapshot, retrySnapshot = captured): void {
    root.render(<WorkIqPlanPanel
      snapshot={captured}
      onRetry={() => render(planner, retrySnapshot)}
      planner={planner}
      onDismiss={() => root.render(null)}
    />);
  }

  test('shows a real loading state and aborts on dismissal', async () => {
    const planner = jest.fn<ReturnType<WorkIqPlanner>, Parameters<WorkIqPlanner>>()
      .mockImplementation(() => new Promise(resolve => {
        container.addEventListener('late-result', () => resolve({ items: [], summaryMarkdown: 'Late result' }));
      }));
    act(() => render(planner));
    expect(container.querySelector('[data-plan-skeleton]')).not.toBeNull();
    act(() => container.querySelector<HTMLButtonElement>('[aria-label="Close panel"]')?.click());
    expect(planner.mock.calls[0][1].aborted).toBe(true);
    await act(async () => { container.dispatchEvent(new Event('late-result')); });
    expect(container.textContent).toBe('');
  });

  test('fills both cards before the final plan and keeps them mounted', async () => {
    const item: IFocusItem = { id: 'task:1', source: 'task', title: 'Review the draft', reason: '', importance: 'high' };
    const planner: WorkIqPlanner = async (_snapshot, _signal, progress) => {
      const completed = [{ item: { ...item, reason: 'Finish the draft.' }, complete: true }];
      await new Promise<void>(resolve => container.addEventListener('reference', () => {
        progress?.([{ item, complete: false }]);
        resolve();
      }, { once: true }));
      await new Promise<void>(resolve => container.addEventListener('reason', () => {
        progress?.([{ item: { ...item, reason: 'Finish the' }, complete: false }]);
        resolve();
      }, { once: true }));
      await new Promise<void>(resolve => container.addEventListener('empty-explanation', () => {
        progress?.(completed, '---');
        resolve();
      }, { once: true }));
      await new Promise<void>(resolve => container.addEventListener('explanation', () => {
        progress?.(completed, 'Start');
        resolve();
      }, { once: true }));
      await new Promise<void>(resolve => container.addEventListener('finish', () => resolve(), { once: true }));
      return { items: [{ ...item, reason: 'Finish the draft.' }], summaryMarkdown: 'Start here.' };
    };
    act(() => render(planner));
    await act(async () => { container.dispatchEvent(new Event('reference')); });
    const card = container.querySelector('[data-plan-item]');
    expect(card?.textContent).toContain(item.title);
    await act(async () => { container.dispatchEvent(new Event('reason')); });
    expect(container.querySelector('[data-plan-item]')).toBe(card);
    expect(card?.textContent).toContain('Finish the');
    expect(container.textContent).not.toContain('Why this plan');
    await act(async () => { container.dispatchEvent(new Event('empty-explanation')); });
    expect(container.querySelector('h3')?.closest('[hidden]')).not.toBeNull();
    await act(async () => { container.dispatchEvent(new Event('explanation')); });
    const explanation = container.querySelector('h3')?.parentElement;
    expect(explanation?.closest('[hidden]')).toBeNull();
    expect(explanation?.textContent).toContain('Start');
    expect(explanation?.getAttribute('aria-busy')).toBe('true');
    expect(container.querySelector('[data-plan-skeleton]')).toBeNull();
    await act(async () => { container.dispatchEvent(new Event('finish')); });
    expect(container.querySelector('[data-plan-item]')).toBe(card);
    expect(container.querySelector('[data-plan-skeleton]')).toBeNull();
    expect(container.querySelector('h3')?.parentElement).toBe(explanation);
    expect(explanation?.textContent).toContain('Start here.');
    expect(explanation?.getAttribute('aria-busy')).toBe('false');
  });

  test.each([
    [new WorkIqStreamInterruptedError(), 'Partial plan', true],
    [new WorkIqRefusalError(), 'declined', false]
  ] as const)('handles %s without leaving unfinished drafts on screen', async (error, message, retainCompleted) => {
    const item: IFocusItem = { id: 'task:1', source: 'task', title: 'Review the draft', reason: 'Finish the draft.', importance: 'high' };
    const planner: WorkIqPlanner = async (_snapshot, _signal, progress) => {
      progress?.([
        { item, complete: true },
        { item: { ...item, id: 'task:2', title: 'Incomplete priority' }, complete: false }
      ]);
      throw error;
    };
    await act(async () => render(planner));
    expect(container.textContent).not.toContain('Incomplete priority');
    expect(container.textContent?.includes(item.title)).toBe(retainCompleted);
    expect(container.querySelector('[role="alert"]')?.textContent).toContain(message);
    expect(container.querySelector('[data-plan-skeleton]')).toBeNull();
  });

  test('retries with a fresh snapshot after an access error', async () => {
    const planner = jest.fn<ReturnType<WorkIqPlanner>, Parameters<WorkIqPlanner>>()
      .mockRejectedValueOnce(new WorkIqAccessError())
      .mockResolvedValueOnce({ items: [] });
    const updated = { ...snapshot, now: '2026-10-20T10:00:00Z' };
    await act(async () => render(planner, snapshot, updated));
    expect(container.querySelector('[role="alert"]')?.textContent).toContain('access');
    const retry = Array.from(container.querySelectorAll('button')).find(button => button.textContent === 'Retry');
    await act(async () => retry?.click());
    expect(planner.mock.calls.map(([captured]) => captured)).toEqual([snapshot, updated]);
    expect(container.textContent).toContain('No priorities');
    expect(container.textContent).not.toContain('Why this plan');
  });

  test('a new snapshot replaces an in-flight plan and ignores the earlier result', async () => {
    let resolveFirst: (plan: Awaited<ReturnType<WorkIqPlanner>>) => void = () => {};
    const planner = jest.fn<ReturnType<WorkIqPlanner>, Parameters<WorkIqPlanner>>()
      .mockImplementationOnce(() => new Promise(resolve => { resolveFirst = resolve; }))
      .mockResolvedValueOnce({ items: [], summaryMarkdown: 'New plan' });
    act(() => render(planner));
    await act(async () => render(planner, { ...snapshot, now: '2026-10-20T10:00:00Z' }));
    expect(planner.mock.calls[0][1].aborted).toBe(true);
    await act(async () => resolveFirst({ items: [], summaryMarkdown: 'Earlier plan' }));
    expect(container.textContent).toContain('New plan');
    expect(container.textContent).not.toContain('Earlier plan');
  });

  test('places the optional explanation after the priorities', async () => {
    const planner: WorkIqPlanner = async () => ({
      items: [{ id: 'task:1', source: 'task', title: 'Review the draft', reason: 'Due today', importance: 'high' }],
      summaryMarkdown: '**Make time** for the review.'
    });
    await act(async () => render(planner));
    expect(container.textContent).toMatch(/Review the draft.*Why this plan.*Make time/);
  });

  test('hides the explanation when the Markdown renderer leaves no visible text', async () => {
    const planner: WorkIqPlanner = async () => ({ items: [], summaryMarkdown: '---' });
    await act(async () => render(planner));
    const title = container.querySelector('h3');
    expect(title?.textContent).toBe('Why this plan');
    expect(title?.closest('[hidden]')).not.toBeNull();
  });
});
