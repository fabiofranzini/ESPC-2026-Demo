import * as React from 'react';

import { Accordion, AccordionHeader, AccordionItem, AccordionPanel, makeStyles, Text, tokens } from '@fluentui/react-components';

import { ChatMarkdown } from './ChatMarkdown';
import type { IFoundryTurn } from './useFoundryConversation';

const useStyles = makeStyles({
  activity: { borderRadius: tokens.borderRadiusMedium, backgroundColor: tokens.colorNeutralBackground2 }
});

const toolStatus = { requested: 'Requested', running: 'In progress', completed: 'Completed', failed: 'Failed' };

export const AgentActivity: React.FunctionComponent<{ turn: IFoundryTurn }> = ({ turn }) => {
  const styles = useStyles();
  if (!turn.summary.trim() && !turn.tools.length) return null;
  return (
    <Accordion collapsible className={styles.activity}>
      <AccordionItem value="activity">
        <AccordionHeader size="small">Agent activity</AccordionHeader>
        <AccordionPanel>
          {!!turn.summary.trim() && (
            <>
              <Text block size={200} weight="semibold">Reasoning summary</Text>
              <ChatMarkdown text={turn.summary} compact />
            </>
          )}
          {turn.tools.map(tool => (
            <Text block size={200} key={tool.id}>{tool.label} · {toolStatus[tool.status]}</Text>
          ))}
        </AccordionPanel>
      </AccordionItem>
    </Accordion>
  );
};
