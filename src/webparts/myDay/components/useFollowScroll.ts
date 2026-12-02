import * as React from 'react';

interface IFollowScroll {
  viewportRef: React.RefObject<HTMLDivElement>;
  contentRef: React.RefObject<HTMLDivElement>;
  handleScroll: React.UIEventHandler<HTMLDivElement>;
  followLatest: () => void;
}

export function useFollowScroll(): IFollowScroll {
  const viewportRef = React.useRef<HTMLDivElement>(null);
  const contentRef = React.useRef<HTMLDivElement>(null);
  const scroll = React.useRef({ following: true, top: 0 });

  const scrollToBottom = React.useCallback((): void => {
    const viewport = viewportRef.current;
    if (!viewport || !scroll.current.following) return;
    viewport.scrollTop = viewport.scrollHeight;
    scroll.current.top = viewport.scrollTop;
  }, []);

  const followLatest = React.useCallback((): void => {
    scroll.current.following = true;
    scrollToBottom();
  }, [scrollToBottom]);

  React.useLayoutEffect(() => {
    const viewport = viewportRef.current;
    const content = contentRef.current;
    if (!viewport || !content) return;
    scrollToBottom();
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(scrollToBottom);
    observer.observe(viewport);
    observer.observe(content);
    return () => observer.disconnect();
  }, [scrollToBottom]);

  const handleScroll: React.UIEventHandler<HTMLDivElement> = ({ currentTarget: viewport }) => {
    // Ignore delayed scroll events from a programmatic update.
    if (viewport.scrollTop === scroll.current.top) return;
    scroll.current.top = viewport.scrollTop;
    scroll.current.following = viewport.scrollHeight - viewport.clientHeight - viewport.scrollTop <= 2;
  };

  return { viewportRef, contentRef, handleScroll, followLatest };
}
