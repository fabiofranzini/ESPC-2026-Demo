import * as React from 'react';

import { Dialog, DialogBody, DialogContent, DialogSurface, DialogTrigger, makeStyles, tokens } from '@fluentui/react-components';

import MyDayExpandButton from '../../../shared/myDay/components/MyDayExpandButton';

const useStyles = makeStyles({
  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: tokens.spacingHorizontalS,
    minWidth: 0,
    padding: '12px 12px 0'
  },
  heading: {
    margin: 0,
    minWidth: 0,
    overflowWrap: 'anywhere',
    fontSize: tokens.fontSizeBase500,
    fontWeight: tokens.fontWeightSemibold,
    lineHeight: tokens.lineHeightBase500
  },
  expand: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    width: '32px',
    height: '32px',
    padding: 0,
    border: 'none',
    borderRadius: tokens.borderRadiusMedium,
    backgroundColor: 'transparent',
    color: tokens.colorNeutralForeground1,
    cursor: 'pointer',
    ':hover': { backgroundColor: tokens.colorNeutralBackground1Hover },
    ':focus-visible': { outline: '2px solid', outlineColor: tokens.colorStrokeFocus2 }
  },
  surface: {
    backgroundColor: tokens.colorNeutralBackground2,
    width: '95vw',
    maxWidth: '95vw',
    height: '95vh',
    maxHeight: '95vh',
    padding: 0,
    overflow: 'hidden'
  },
  dialogBody: {
    display: 'flex',
    flexDirection: 'column',
    gap: 0,
    height: '100%',
    maxHeight: 'none'
  },
  dialogContent: {
    flexGrow: 1,
    minHeight: 0,
    minWidth: 0,
    padding: 0,
    margin: 0,
    overflow: 'hidden'
  }
});

interface ISharePointMyDayDialogProps {
  title: string;
  heading: React.RefObject<HTMLHeadingElement>;
  canExpand: boolean;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  dashboard: React.ReactElement;
  children: React.ReactNode;
}

export const SharePointMyDayDialog: React.FunctionComponent<ISharePointMyDayDialogProps> = ({
  title, heading, canExpand, open, onOpenChange, dashboard, children
}) => {
  const styles = useStyles();
  return (
    // Keep the modal usable with the motion versions pinned for the existing Copilot UI.
    <Dialog open={open} onOpenChange={(_, event) => onOpenChange(event.open && canExpand)} surfaceMotion={null}>
      <div>
        <div className={styles.header}>
          <h2 className={styles.heading} ref={heading} tabIndex={-1}>{title}</h2>
          {canExpand && (
            <DialogTrigger disableButtonEnhancement>
              <MyDayExpandButton className={styles.expand} aria-haspopup="dialog" />
            </DialogTrigger>
          )}
        </div>
        {children}
      </div>
      {/* Fluent creates a themed portal in the provider's target document. */}
      <DialogSurface className={styles.surface} aria-label={title} backdropMotion={null}>
        <DialogBody className={styles.dialogBody}>
          <DialogContent className={styles.dialogContent}>
            {dashboard}
          </DialogContent>
        </DialogBody>
      </DialogSurface>
    </Dialog>
  );
};
