import * as React from 'react';

import {
  Button, makeStyles, MessageBar,
  MessageBarBody, Spinner, Text, Textarea, tokens
} from '@fluentui/react-components';
import { AgentsColor, ArrowUp20Regular, Chat16Regular, Stop20Filled } from '@fluentui/react-icons';

import RightPanel, { type IRightPanelOptions } from '../../../shared/myDay/components/fullscreen/RightPanel';
import { fadeInUp } from '../../../shared/myDay/utils/motion';
import type { FoundryChatError } from './foundryChat';
import type { IFoundryConversation } from './useFoundryConversation';
import { useFollowScroll } from '../components/useFollowScroll';
import { AgentActivity } from './AgentActivity';
import { ChatMarkdown } from './ChatMarkdown';

const prompts = ['What should I focus on first?', 'Help me prepare for the Design Review', 'Which tasks are due?'];
const waitingForResponse = 'Waiting for a response';

const useStyles = makeStyles({
  chat: { display: 'flex', flexDirection: 'column', minHeight: 0, flexGrow: 1, gap: tokens.spacingVerticalM },
  thread: {
    flexGrow: 1, minHeight: 0, overflowY: 'auto', overflowAnchor: 'none', scrollBehavior: 'auto',
    paddingInline: tokens.spacingHorizontalL
  },
  messages: {
    display: 'flex', flexDirection: 'column', minHeight: '100%', boxSizing: 'border-box',
    justifyContent: 'flex-end', gap: tokens.spacingVerticalXL,
    paddingBlock: tokens.spacingVerticalXXS
  },
  muted: { color: tokens.colorNeutralForeground3 },
  headerIcon: { fontSize: tokens.fontSizeBase500 },
  bubble: {
    alignSelf: 'flex-end', maxWidth: '86%', overflowWrap: 'anywhere', whiteSpace: 'pre-wrap',
    padding: `${tokens.spacingVerticalS} ${tokens.spacingHorizontalM}`,
    borderRadius: tokens.borderRadiusXLarge, backgroundColor: tokens.colorNeutralBackground3
  },
  answer: { display: 'flex', flexDirection: 'column', gap: tokens.spacingVerticalS, minWidth: 0 },
  status: { display: 'flex', alignItems: 'center', gap: tokens.spacingHorizontalXS },
  starters: {
    display: 'flex', flexWrap: 'wrap', gap: tokens.spacingHorizontalXS, marginInline: tokens.spacingHorizontalL,
    '@media (prefers-reduced-motion: no-preference)': {
      '& > button': {
        animationName: fadeInUp,
        animationDuration: tokens.durationGentle,
        animationTimingFunction: tokens.curveDecelerateMid,
        animationFillMode: 'both'
      },
      '& > button:nth-child(2)': { animationDelay: '50ms' },
      '& > button:nth-child(3)': { animationDelay: '100ms' }
    }
  },
  composer: {
    display: 'flex', alignItems: 'flex-end', gap: tokens.spacingHorizontalS,
    border: `1px solid ${tokens.colorNeutralStroke1}`, borderRadius: tokens.borderRadiusXLarge,
    backgroundColor: tokens.colorNeutralBackground1,
    padding: tokens.spacingHorizontalS, marginInline: tokens.spacingHorizontalL,
    ':focus-within': { outline: `2px solid ${tokens.colorStrokeFocus2}`, outlineOffset: '-2px' },
    '@media (forced-colors: active)': {
      ':focus-within': { outlineColor: 'Highlight' }
    }
  },
  input: {
    flex: '1 1 0', minWidth: 0, border: 'none', backgroundColor: 'transparent',
    '::after': { display: 'none' }
  },
  action: { flexShrink: 0, minWidth: '36px', width: '36px', height: '36px', padding: 0 },
  retry: { alignSelf: 'flex-start' },
  screenReader: {
    position: 'absolute', width: '1px', height: '1px', padding: 0, overflow: 'hidden',
    clipPath: 'inset(50%)', whiteSpace: 'nowrap'
  }
});

const errorText: Record<FoundryChatError['kind'], string> = {
  access: 'Cannot access Foundry. Check that you have permission to use this agent.',
  refusal: 'My Day couldn’t answer. Try rephrasing your question.',
  'rate-limit': 'Foundry is receiving too many requests.',
  timeout: 'The response timed out.',
  transient: 'The connection to Foundry was interrupted.',
  invalid: 'Foundry returned an invalid response.'
};

interface IFoundryChatPanelProps extends IRightPanelOptions {
  conversation: IFoundryConversation;
}

const FoundryChatPanel: React.FunctionComponent<IFoundryChatPanelProps> = ({ conversation, onDismiss, appearance }) => {
  const styles = useStyles();
  const agentIconId = React.useId();
  const { turns, draft, setDraft, start, stop, retry, busy, retryable, retryWaiting } = conversation;
  const inputRef = React.useRef<HTMLTextAreaElement>(null);
  const { viewportRef, contentRef, handleScroll, followLatest } = useFollowScroll();
  const last = turns[turns.length - 1];
  const focusInput = (): void => inputRef.current?.focus({ preventScroll: true });

  React.useEffect(() => { inputRef.current?.focus({ preventScroll: true }); }, []);

  const submit: React.FormEventHandler<HTMLFormElement> = event => {
    event.preventDefault();
    if (!start(draft)) return;
    followLatest();
    setDraft('');
    focusInput();
  };

  const announcement = last?.status === 'sending' || last?.status === 'processing' ? waitingForResponse
    : last?.status === 'answering' ? 'Responding'
      : last?.status === 'complete' ? last.answer
        : last?.status === 'stopped' ? 'Response stopped' : undefined;

  return (
    <RightPanel title="How can I help today?" icon={<AgentsColor idPrefix={agentIconId} className={styles.headerIcon} />}
      appearance={appearance} onDismiss={onDismiss} fixedBody>
      <div className={styles.chat}>
        <div ref={viewportRef} className={styles.thread} role="region" aria-label="Conversation" tabIndex={turns.length ? 0 : undefined}
          onScroll={handleScroll}
        >
          <div ref={contentRef} className={styles.messages}>
            {turns.map(turn => (
              <React.Fragment key={turn.id}>
                <div className={styles.bubble} data-chat-role="user">
                  <Text><span className={styles.screenReader}>You: </span>{turn.prompt}</Text>
                </div>
                <div className={styles.answer} data-chat-role="assistant">
                  <AgentActivity turn={turn} />
                  {turn.answer && <ChatMarkdown text={turn.answer} />}
                  {(turn.status === 'sending' || turn.status === 'processing') && (
                    <div className={styles.status} aria-hidden="true">
                      <Spinner size="extra-tiny" />
                      <Text size={200} className={styles.muted}>{waitingForResponse}</Text>
                    </div>
                  )}
                  {turn.status === 'stopped' && <Text size={200} className={styles.muted}>Response stopped</Text>}
                  {turn.status === 'failed' && turn.error && (
                    <MessageBar intent={turn.answer ? 'warning' : 'error'} layout="multiline" role="alert">
                      <MessageBarBody>{errorText[turn.error.kind]} {turn.answer && 'The response is incomplete.'}</MessageBarBody>
                    </MessageBar>
                  )}
                  {turn.id === last?.id && retryable && (
                    <Button size="small" appearance="outline" className={styles.retry} disabled={retryWaiting}
                      onClick={() => { if (retry()) { followLatest(); focusInput(); } }}
                    >
                      {retryWaiting ? 'Retry shortly' : 'Retry'}
                    </Button>
                  )}
                </div>
              </React.Fragment>
            ))}
          </div>
        </div>
        <span className={styles.screenReader} role="status">{announcement}</span>
        <div className={styles.starters} role="group" aria-label="Suggested prompts">
          {prompts.map(prompt => (
            <Button key={prompt} size="small" appearance="subtle" icon={<Chat16Regular />} disabled={busy}
              onClick={() => { if (start(prompt)) { followLatest(); focusInput(); } }}
            >{prompt}</Button>
          ))}
        </div>
        <form className={styles.composer} onSubmit={submit}>
          <Textarea ref={inputRef} className={styles.input} appearance="filled-lighter"
            rows={2} resize="none" aria-label="Write a message"
            placeholder="Write a message…" value={draft} onChange={(_, { value }) => setDraft(value)}
            onKeyDown={event => {
              if (event.key !== 'Enter' || event.shiftKey || event.nativeEvent.isComposing || event.nativeEvent.keyCode === 229) return;
              event.preventDefault();
              if (!busy) event.currentTarget.form?.requestSubmit();
            }}
          />
          <Button className={styles.action} shape="circular" appearance="primary"
            type={busy ? 'button' : 'submit'} icon={busy ? <Stop20Filled /> : <ArrowUp20Regular />}
            aria-label={busy ? 'Stop response' : 'Send message'}
            disabled={!busy && !draft.trim()}
            onClick={busy ? event => { event.preventDefault(); stop(); focusInput(); } : undefined}
          />
        </form>
      </div>
    </RightPanel>
  );
};

export default FoundryChatPanel;
