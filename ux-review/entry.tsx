import * as React from 'react';
import { createRoot } from 'react-dom/client';
import MyDayApp from '../src/copilotComponents/myDay/components/MyDayApp';
import { MY_DAY_FOCUSES, type MyDayFocus, type MyDayTheme } from '../src/shared/myDay/models/presentation';
import MyDay from '../src/webparts/myDay/components/MyDay';
import type { WorkIqPlanner } from '../src/webparts/myDay/workIq/workIqPlan';
import { parseWorkIqPlan } from '../src/webparts/myDay/workIq/workIqPlanResponse';
import { createReviewChat, foundryScenarios, type FoundryScenario } from './foundryFixtures';

interface IReviewState { focus: MyDayFocus; mode: 'inline' | 'fullscreen'; theme: MyDayTheme; title?: string; contrast?: boolean; scenario?: FoundryScenario; }
declare global {
  interface Window { __MY_DAY_REVIEW__: { render: (patch: Partial<IReviewState>) => void }; }
}
const query = new URLSearchParams(location.search);
const sharePoint = query.get('host') === 'sharepoint';
const teams = query.get('host') === 'teams';
const requestedFocus = query.get('focus') || 'summary';
const focus = MY_DAY_FOCUSES.find(value => value === requestedFocus);
if (!focus) throw new Error(`Unsupported review focus: ${requestedFocus}`);
let state: IReviewState = {
  focus, mode: query.get('mode') === 'fullscreen' ? 'fullscreen' : 'inline',
  theme: query.get('theme') === 'dark' ? 'dark' : 'light',
  title: query.get('title') ?? undefined,
  contrast: query.get('theme') === 'contrast',
  scenario: foundryScenarios.find(scenario => scenario === query.get('chat'))
};
const container = document.getElementById('root');
if (!container) throw new Error('My Day review root is missing.');
const root = createRoot(container);
const reviewChat = createReviewChat(() => state.scenario ?? 'text', query.get('chatStream') === 'manual');
function waitForPlanStep(signal: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    signal.throwIfAborted();
    const abort = (): void => reject(signal.reason);
    window.addEventListener('my-day-review-plan-step', () => {
      signal.removeEventListener('abort', abort);
      resolve();
    }, { once: true, signal });
    signal.addEventListener('abort', abort, { once: true });
  });
}

const reviewPlanner: WorkIqPlanner = async (snapshot, signal, progress) => {
  signal.throwIfAborted();
  const priorities = [
    ...snapshot.meetings.slice(0, 1).map(({ id }) => ({
      source: 'meeting', id, reason: 'Prepare for the first discussion on the calendar.'
    })),
    ...snapshot.tasks.filter(task => !task.completed).slice(0, 1).map(({ id }) => ({
      source: 'task', id, reason: 'Make progress on this open task before taking on new work.'
    })),
    ...snapshot.mail.slice(0, 1).map(({ id }) => ({
      source: 'mail', id, reason: 'Review the message after making progress on the open tasks.'
    }))
  ];
  const plan = parseWorkIqPlan(JSON.stringify({
    priorities,
    summaryMarkdown: '**Prepare for the meeting first.**\n\n- Reserve time for [open tasks](https://example.test).\n' +
      '- Review mail afterward. ![Hidden image](https://example.test/image.png) <img src="https://example.test/raw.png" />'
  }), snapshot);
  if (query.get('stream') === 'manual' && plan.items.length) {
    await waitForPlanStep(signal);
    progress?.([{ item: { ...plan.items[0], reason: 'Prepare for' }, complete: false }]);
    await waitForPlanStep(signal);
    const drafts = plan.items.map(item => ({ item, complete: true }));
    const firstExplanation = '**Prepare for the meeting first.**\n\n- Reserve time for open tasks.';
    progress?.(drafts, firstExplanation);
    await waitForPlanStep(signal);
    progress?.(drafts, firstExplanation + '\n- Review mail');
    await waitForPlanStep(signal);
  }
  return plan;
};

function render(patch: Partial<IReviewState>): void {
  state = { ...state, ...patch };
  document.documentElement.style.colorScheme = state.theme;
  if (teams) {
    root.render(<MyDay instanceId="teams" title={state.title} targetDocument={document}
      teamsTheme={state.contrast ? 'contrast' : state.theme} planner={reviewPlanner} chat={reviewChat} />);
    return;
  }
  if (sharePoint) {
    root.render(
      <main className="sharepoint-review">
        <div data-review-webpart="first">
          <MyDay instanceId="first" title={state.title} targetDocument={document} theme={state.theme} planner={reviewPlanner} chat={reviewChat} />
        </div>
        {query.get('instances') === '2' && (
          <div data-review-webpart="second">
            <MyDay instanceId="second" title="Second My Day" targetDocument={document} theme={state.theme} planner={reviewPlanner} chat={reviewChat} />
          </div>
        )}
      </main>
    );
    return;
  }
  root.render(<MyDayApp key={state.focus} focus={state.focus} displayMode={state.mode} theme={state.theme}
    targetDocument={document} availableDisplayModes={['inline', 'fullscreen']}
    onRequestFullscreen={() => render({ mode: 'fullscreen' })} />);
}
window.__MY_DAY_REVIEW__ = { render };
render({});
