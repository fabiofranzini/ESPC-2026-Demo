import * as React from 'react';
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { useMyDayExperience } from './useMyDayExperience';

const TaskState: React.FunctionComponent = () => {
  const { data, onTaskToggle } = useMyDayExperience('tasks');
  const task = data.tasks.find(item => item.id === 'task-3');
  if (!task) throw new Error('Expected the blocked task.');
  return (
    <button onClick={() => onTaskToggle(task.id)}>
      {task.sourceStatus}:{task.completed ? 'checked' : 'unchecked'}
    </button>
  );
};

test('changing a local checkbox preserves the source task status', () => {
  const container = document.body.appendChild(document.createElement('div'));
  const root = createRoot(container);
  try {
    act(() => root.render(<TaskState />));
    const button = container.querySelector('button');
    expect(button?.textContent).toBe('waitingOnOthers:unchecked');
    act(() => button?.click());
    expect(button?.textContent).toBe('waitingOnOthers:checked');
    act(() => button?.click());
    expect(button?.textContent).toBe('waitingOnOthers:unchecked');
  } finally {
    act(() => root.unmount());
    container.remove();
  }
});
