import * as React from 'react';

import { FullScreenMaximize20Regular } from '@fluentui/react-icons';

/** Reused by the Copilot greeting and the SharePoint web part heading. */
const MyDayExpandButton = React.forwardRef<HTMLButtonElement, React.ComponentPropsWithoutRef<'button'>>(
  (props, ref) => (
    <button {...props} ref={ref} type="button" aria-label="Open full view" title="Open full view">
      <FullScreenMaximize20Regular aria-hidden="true" />
    </button>
  )
);
MyDayExpandButton.displayName = 'MyDayExpandButton';

export default MyDayExpandButton;
