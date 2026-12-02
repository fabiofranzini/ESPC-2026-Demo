import * as React from 'react';

import { Card, makeStyles, tokens } from '@fluentui/react-components';
import Markdown from 'react-markdown';

const useStyles = makeStyles({
  explanation: {
    marginTop: tokens.spacingVerticalL,
    overflowWrap: 'anywhere'
  },
  explanationTitle: {
    margin: 0,
    fontSize: tokens.fontSizeBase300,
    fontWeight: tokens.fontWeightSemibold
  },
  markdown: {
    color: tokens.colorNeutralForeground2,
    fontSize: tokens.fontSizeBase300,
    lineHeight: tokens.lineHeightBase300,
    '& > p:first-child': { marginTop: 0 },
    '& > :last-child': { marginBottom: 0 }
  }
});

export const PlanExplanation: React.FunctionComponent<{ markdown: string; pending: boolean }> = ({ markdown, pending }) => {
  const styles = useStyles();
  const bodyRef = React.useRef<HTMLDivElement>(null);
  const [hasText, setHasText] = React.useState(false);
  React.useLayoutEffect(() => {
    setHasText(Boolean(bodyRef.current?.textContent?.trim()));
  }, [markdown]);

  return (
    <div hidden={!hasText}>
      <Card className={styles.explanation} aria-busy={pending}>
        <h3 className={styles.explanationTitle}>Why this plan</h3>
        <div className={styles.markdown} ref={bodyRef}>
          <Markdown skipHtml unwrapDisallowed allowedElements={['p', 'ul', 'ol', 'li', 'strong', 'em']}>
            {markdown}
          </Markdown>
        </div>
      </Card>
    </div>
  );
};
