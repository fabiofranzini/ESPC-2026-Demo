import * as React from 'react';

import { makeStyles, mergeClasses, tokens } from '@fluentui/react-components';
import Markdown from 'react-markdown';

const useStyles = makeStyles({
  markdown: {
    overflowWrap: 'anywhere', fontSize: tokens.fontSizeBase300, lineHeight: tokens.lineHeightBase300,
    '& :where(h1, h2)': {
      fontSize: tokens.fontSizeBase400, lineHeight: tokens.lineHeightBase400, fontWeight: tokens.fontWeightSemibold,
      marginBlock: `${tokens.spacingVerticalL} ${tokens.spacingVerticalXS}`
    },
    '& :where(h3, h4, h5, h6)': {
      fontSize: 'inherit', lineHeight: 'inherit', fontWeight: tokens.fontWeightSemibold,
      marginBlock: `${tokens.spacingVerticalM} ${tokens.spacingVerticalXS}`
    },
    '& :where(p, ul, ol)': { marginBlock: tokens.spacingVerticalS },
    '& :where(ul, ol)': { paddingInlineStart: tokens.spacingHorizontalXL },
    '& > :first-child': { marginTop: 0 }, '& > :last-child': { marginBottom: 0 },
    '& pre': { overflowX: 'auto', backgroundColor: tokens.colorNeutralBackground3, padding: tokens.spacingHorizontalS },
    '& a': { color: tokens.colorBrandForegroundLink }
  },
  activityMarkdown: {
    fontSize: tokens.fontSizeBase200,
    lineHeight: tokens.lineHeightBase200,
    '& :where(h1, h2)': { fontSize: 'inherit', lineHeight: 'inherit' }
  }
});

const safeUrl = (value: string): string => {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && !url.username && !url.password ? url.href : '';
  } catch {
    return '';
  }
};

export const ChatMarkdown: React.FunctionComponent<{ text: string; compact?: boolean }> = ({ text, compact }) => {
  const styles = useStyles();
  return (
    <div className={mergeClasses(styles.markdown, compact && styles.activityMarkdown)}>
      <Markdown skipHtml disallowedElements={['img']} urlTransform={safeUrl}
        components={{ a: ({ href, children }) => href
          ? <a href={href} target="_blank" rel="noopener noreferrer">{children}</a>
          : <>{children}</> }}
      >
        {text}
      </Markdown>
    </div>
  );
};
