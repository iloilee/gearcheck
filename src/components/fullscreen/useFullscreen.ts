import { useCallback, useEffect, useState } from 'react';
import type { RefObject } from 'react';

/**
 * Synchronously triggers browser Fullscreen API inside a user gesture handler
 * so browsers enter true 100% fullscreen immediately without waiting for React state.
 */
export function requestDocumentFullscreen(): void {
  if (typeof document === 'undefined') return;
  const el = document.documentElement;
  if (!el || document.fullscreenElement) return;
  try {
    if (el.requestFullscreen) {
      const p = el.requestFullscreen();
      if (p && typeof p.catch === 'function') p.catch(() => {});
      return;
    }
    const webkitReq = (el as unknown as { webkitRequestFullscreen?: () => Promise<void> | void })
      .webkitRequestFullscreen;
    if (webkitReq) {
      const p = webkitReq.call(el);
      if (p && typeof (p as Promise<void>).catch === 'function') {
        (p as Promise<void>).catch(() => {});
      }
    }
  } catch {
    // Ignore when blocked by headless/unsupported environment
  }
}

export function useFullscreen(targetRef: RefObject<HTMLElement | null>) {
  const [isFullscreen, setIsFullscreen] = useState(false);

  const isSupported =
    typeof document !== 'undefined' &&
    Boolean(document.fullscreenEnabled || (document as unknown as { webkitFullscreenEnabled?: boolean }).webkitFullscreenEnabled);

  useEffect(() => {
    const onChange = () => {
      const fsEl = document.fullscreenElement || (document as unknown as { webkitFullscreenElement?: Element | null }).webkitFullscreenElement;
      setIsFullscreen(Boolean(fsEl));
    };
    document.addEventListener('fullscreenchange', onChange);
    document.addEventListener('webkitfullscreenchange', onChange);
    return () => {
      document.removeEventListener('fullscreenchange', onChange);
      document.removeEventListener('webkitfullscreenchange', onChange);
    };
  }, []);

  const enterFullscreen = useCallback(async () => {
    const el = targetRef.current ?? document.documentElement;
    if (!el) return false;
    try {
      if (el.requestFullscreen) {
        await el.requestFullscreen();
        return true;
      }
      const webkitReq = (el as unknown as { webkitRequestFullscreen?: () => Promise<void> }).webkitRequestFullscreen;
      if (webkitReq) {
        await webkitReq.call(el);
        return true;
      }
    } catch {
      return false;
    }
    return false;
  }, [targetRef]);

  const exitFullscreen = useCallback(async () => {
    try {
      if (document.fullscreenElement && document.exitFullscreen) {
        await document.exitFullscreen();
      } else {
        const webkitExit = (document as unknown as { webkitExitFullscreen?: () => Promise<void> }).webkitExitFullscreen;
        if (webkitExit) await webkitExit.call(document);
      }
    } catch {
      // ignore
    }
  }, []);

  const toggleFullscreen = useCallback(async () => {
    if (isFullscreen) {
      await exitFullscreen();
    } else {
      await enterFullscreen();
    }
  }, [isFullscreen, enterFullscreen, exitFullscreen]);

  return { isFullscreen, isSupported, enterFullscreen, exitFullscreen, toggleFullscreen };
}
