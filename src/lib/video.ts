export function getEmbedUrl(
  rawUrl: string | null | undefined,
  startSeconds = 0
): string | null {
  if (!rawUrl) return null;
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;

  try {
    const url = new URL(trimmed);
    const host = url.hostname.replace(/^www\./, "");

    // YouTube
    if (host === "youtube.com" || host === "m.youtube.com") {
      const videoId =
        url.searchParams.get("v") ||
        (url.pathname.startsWith("/shorts/")
          ? url.pathname.split("/")[2]
          : url.pathname.startsWith("/embed/")
            ? url.pathname.split("/")[2]
            : null);

      if (videoId) {
        const startParam = startSeconds > 0 ? `?start=${Math.floor(startSeconds)}&rel=0` : "?rel=0";
        return `https://www.youtube.com/embed/${videoId}${startParam}`;
      }
    }

    if (host === "youtu.be") {
      const videoId = url.pathname.replace("/", "").split("/")[0];
      if (videoId) {
        const startParam = startSeconds > 0 ? `?start=${Math.floor(startSeconds)}&rel=0` : "?rel=0";
        return `https://www.youtube.com/embed/${videoId}${startParam}`;
      }
    }

    // Vimeo
    if (host === "vimeo.com" || host === "player.vimeo.com") {
      const match = url.pathname.match(/(\d+)/);
      if (match?.[1]) {
        const hash = startSeconds > 0 ? `#t=${Math.floor(startSeconds)}s` : "";
        return `https://player.vimeo.com/video/${match[1]}${hash}`;
      }
    }
  } catch {
    return null;
  }

  return null;
}

export function formatPostDate(iso: string | null): string {
  if (!iso) return "DRAFT";
  try {
    const d = new Date(iso);
    const datePart = new Intl.DateTimeFormat("en-US", {
      timeZone: "Asia/Kolkata",
      month: "short",
      day: "2-digit",
      year: "numeric",
    })
      .format(d)
      .toUpperCase();
    const timePart = new Intl.DateTimeFormat("en-US", {
      timeZone: "Asia/Kolkata",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    })
      .format(d)
      .toUpperCase();
    return `${datePart} · ${timePart}`;
  } catch {
    return "RECENT";
  }
}

export function parseTimeToSeconds(timeStr: string): number {
  const parts = timeStr
    .trim()
    .split(":")
    .map((p) => Number.parseInt(p, 10));
  if (parts.some((n) => Number.isNaN(n))) return 0;
  if (parts.length === 2) return parts[0] * 60 + parts[1];
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
  return parts[0] || 0;
}
