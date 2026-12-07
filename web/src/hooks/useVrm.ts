import { useState, useCallback, useEffect } from "react";
import type { DragEvent } from "react";

interface UseVrmReturn {
  vrmUrl: string | null;
  onDragOver: (e: DragEvent<HTMLElement>) => void;
  onDrop: (e: DragEvent<HTMLElement>) => void;
}

/**
 * `?vrm=<url>` on the page URL loads that VRM at start (the henshin dashboard's "カメラで動かす" link,
 * https://github.com/a-kaibu/henshin tools/img2vrm.html). On an https page an http URL would be blocked as mixed
 * content, so it goes through the dev server's `/henshin` proxy (vite.config.ts, HENSHIN_DASH) instead.
 */
export function vrmUrlFromQuery(): string | null {
  const raw = new URLSearchParams(window.location.search).get("vrm");
  if (!raw) return null;
  try {
    const u = new URL(raw, window.location.href);
    if (window.location.protocol === "https:" && u.protocol === "http:") return `/henshin${u.pathname}`;
    return u.href;
  } catch {
    return null;
  }
}

export function useVrm(): UseVrmReturn {
  const [vrmUrl, setVrmUrl] = useState<string | null>(vrmUrlFromQuery);

  const onDragOver = useCallback((e: DragEvent<HTMLElement>) => {
    e.preventDefault();
  }, []);

  const onDrop = useCallback(
    (e: DragEvent<HTMLElement>) => {
      e.preventDefault();
      const file = e.dataTransfer.files[0];
      if (!file) return;
      const prev = vrmUrl;
      const url = URL.createObjectURL(file);
      setVrmUrl(url);
      if (prev?.startsWith("blob:")) URL.revokeObjectURL(prev);
    },
    [vrmUrl],
  );

  // Revoke the current URL on unmount to avoid memory leaks
  useEffect(() => {
    return () => {
      if (vrmUrl?.startsWith("blob:")) URL.revokeObjectURL(vrmUrl);
    };
  }, [vrmUrl]);

  return { vrmUrl, onDragOver, onDrop };
}
