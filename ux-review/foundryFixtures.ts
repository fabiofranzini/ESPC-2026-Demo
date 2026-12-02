import { streamFoundryChat, type FoundryChat } from '../src/webparts/myDay/foundry/foundryChat';

export const foundryScenarios = ['text', 'summary', 'tool', 'interrupted'] as const;
export type FoundryScenario = typeof foundryScenarios[number];

export function createReviewChat(getScenario: () => FoundryScenario, manual: boolean): FoundryChat {
  let interrupted = false;
  return (snapshot, messages, signal, onEvent) => streamFoundryChat(snapshot, messages, signal, async () => 'review-token', onEvent, async () => {
    const scenario = getScenario();
    const longReply = messages[messages.length - 1]?.content === 'Give me the full schedule.';
    const shouldInterrupt = scenario === 'interrupted' && !interrupted;
    if (shouldInterrupt) interrupted = true;
    const encoder = new TextEncoder();
    const id = { item_id: 'answer', output_index: 0, content_index: 0 };
    const task = snapshot.tasks.find(item => item.title.includes('#482'));
    const batches: object[][] = [
      [{ type: 'response.created' }, { type: 'response.in_progress' }],
      scenario === 'summary' ? [{
        type: 'response.reasoning_summary_text.delta', item_id: 'reason', summary_index: 0,
        delta: 'I’m checking the upcoming meeting against the dashboard **deadlines**.'
      }] : scenario === 'tool' ? [
        { type: 'response.output_item.added', item: { type: 'file_search_call', id: 'tool' } },
        { type: 'response.file_search_call.searching', item_id: 'tool' }
      ] : [],
      [{
        type: 'response.output_text.delta', ...id,
        delta: longReply ? '## Full schedule\n\n' + '- Review the dashboard priorities.\n'.repeat(60)
          : task?.completed ? '## Design Review complete ✅\n\nPR #482 is marked complete.' : '## Prepare for the Design Review 📅\n\n'
      }]
    ];
    if (longReply) {
      batches.push(
        [{ type: 'response.output_text.delta', ...id, delta: '\n\n## Afternoon agenda\n\n- Review the open tasks.' }],
        [{ type: 'response.output_text.delta', ...id, delta: '\n\n## End of day\n\nCheck tomorrow’s calendar.' },
          { type: 'response.completed', response: { status: 'completed' } }]
      );
    } else if (!shouldInterrupt) {
      batches.push([
        ...(scenario === 'tool' ? [{ type: 'response.file_search_call.completed', item_id: 'tool' }] : []),
        { type: 'response.output_text.delta', ...id, delta: '\n\n- **Read the feedback notes**.\n- Check the outstanding questions.\n' },
        { type: 'response.completed', response: { status: 'completed' } }
      ]);
    }

    return new Response(new ReadableStream<Uint8Array>({
      start(controller) {
        let next = 0;
        const publish = (): void => {
          for (const event of batches[next++]) controller.enqueue(encoder.encode('data: ' + JSON.stringify(event) + '\n\n'));
          if (next === batches.length) controller.close();
          else if (!manual) setTimeout(() => { if (!signal.aborted) publish(); }, 280);
        };
        if (manual) {
          const advance = (): void => {
            publish();
            if (next === batches.length) window.removeEventListener('my-day-review-chat-step', advance);
          };
          window.addEventListener('my-day-review-chat-step', advance, { signal });
        }
        publish();
      }
    }), { headers: { 'Content-Type': 'text/event-stream; charset=utf-8' } });
  });
}
