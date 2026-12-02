import { z } from 'zod';
import zodToJsonSchema from 'zod-to-json-schema';
import type { MY_DAY_FOCUSES } from '../../shared/myDay/models/presentation';

// Heft loads this schema entry directly, so keep its runtime imports self-contained.
const toolFocuses = ['summary', 'meetings', 'tasks', 'news', 'mail', 'plan'] as const satisfies typeof MY_DAY_FOCUSES;

const propertiesSchema = z.object({
  focus: z.enum(toolFocuses).optional()
    .describe('The visible focus within the same read-only My Day cockpit: summary for a daily overview, meetings for agenda or next meeting, tasks for due work, news for company stories, mail for important messages, or plan for a locally generated focus briefing. Never changes host display mode or performs an external action.')
});

export type IMyDayCopilotComponentProperties = z.infer<typeof propertiesSchema>;

export default zodToJsonSchema(propertiesSchema);
