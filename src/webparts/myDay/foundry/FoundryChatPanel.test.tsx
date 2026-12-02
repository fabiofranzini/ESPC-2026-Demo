jest.mock('react-markdown', () => ({ __esModule: true, default: 'review-markdown' }));

import * as React from 'react';
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { MockMyDayDataService } from '../../../shared/myDay/services/MockMyDayDataService';
import { FoundryChatError, type FoundryChat } from './foundryChat';
import { createPlanSnapshot } from '../services/dashboardSnapshot';
import FoundryChatPanel from './FoundryChatPanel';
import { useFoundryConversation } from './useFoundryConversation';

const now = new Date('2026-12-02T09:00:00Z');
const snapshot = createPlanSnapshot(new MockMyDayDataService().getMyDay(now), now, 'Europe/Amsterdam');

test('streams activity independently from answers, retries the same prompt and preserves the transcript', async () => {
  const updatedSnapshot = { ...snapshot, now: '2026-12-02T09:30:00Z' };
  const getSnapshot = jest.fn().mockReturnValueOnce(snapshot).mockReturnValue(updatedSnapshot);
  const chat = jest.fn<ReturnType<FoundryChat>, Parameters<FoundryChat>>()
    .mockImplementationOnce(async (_data, _messages, _signal, event) => {
      event({ type: 'processing' });
      event({ type: 'summary', text: 'I’m checking deadlines.' });
      event({ type: 'tool', id: 'tool-1', label: 'Search', status: 'running' });
      event({ type: 'text', text: '**Plan** 📅' });
      throw new FoundryChatError('transient');
    }).mockImplementationOnce(async (_data, _messages, _signal, event) => {
      event({ type: 'text', text: 'Updated plan 🎯' });
    });
  const container = document.body.appendChild(document.createElement('div'));
  const root = createRoot(container);
  const View = ({ active }: { active: boolean }): React.ReactElement | null => {
    const conversation = useFoundryConversation(chat, getSnapshot, active);
    return active ? <FoundryChatPanel conversation={conversation} onDismiss={() => undefined} /> : null;
  };
  const button = (label: string): HTMLButtonElement => Array.from(container.querySelectorAll('button'))
    .find(node => node.textContent === label)!;
  try {
    await act(async () => root.render(<View active />));
    await act(async () => button('What should I focus on first?').click());
    expect(container.textContent).toContain('Agent activity');
    expect(container.textContent).toContain('**Plan** 📅');
    expect(container.querySelector('[role="alert"]')).not.toBeNull();
    await act(async () => button('Retry').click());
    expect(chat.mock.calls[1][0]).toBe(updatedSnapshot);
    expect(chat.mock.calls[1][1]).toEqual([{ role: 'user', content: 'What should I focus on first?' }]);
    expect(container.querySelectorAll('[data-chat-role="user"]')).toHaveLength(1);
    await act(async () => root.render(<View active={false} />));
    await act(async () => root.render(<View active />));
    expect(container.textContent).toContain('Updated plan 🎯');
  } finally {
    act(() => root.unmount());
    container.remove();
  }
});
