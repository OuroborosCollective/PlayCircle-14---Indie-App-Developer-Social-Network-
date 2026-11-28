import { VALIDATION_LIMITS, type CirclePost } from '../types/domain';

export function parseCircleHashtags(body: string, explicitTagsInput = ''): string[] {
  const seen = new Map<string, string>();
  const addTag = (raw: string) => {
    const cleaned = raw.replace(/^#+/, '').replace(/[^a-zA-Z0-9_\u00C0-\u024F-]/g, '');
    if (cleaned.length < 1 || cleaned.length > VALIDATION_LIMITS.CIRCLE_HASHTAG_LEN_MAX - 1) {
      return;
    }
    const key = cleaned.toLowerCase();
    if (!seen.has(key) && seen.size < VALIDATION_LIMITS.CIRCLE_HASHTAGS_MAX) {
      seen.set(key, `#${cleaned}`);
    }
  };

  // 1. Explicit comma/space separated hashtags input
  for (const token of explicitTagsInput.split(/[\s,;]+/)) {
    if (token.trim()) addTag(token.trim());
  }

  // 2. Inline #hashtags inside body text
  const inlineMatches = body.match(/#[a-zA-Z0-9_\u00C0-\u024F-]+/g) || [];
  for (const tag of inlineMatches) {
    addTag(tag);
  }

  return Array.from(seen.values());
}

export function normalizeSafeUrl(
  rawUrl: string | undefined,
  options?: { allowRelativeUploads?: boolean }
): string {
  const trimmed = (rawUrl || '').trim();
  if (!trimmed) return '';
  if (options?.allowRelativeUploads && /^\/uploads\/[a-zA-Z0-9._-]+$/.test(trimmed)) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return '';
  } catch {
    return '';
  }
}

export function sliceCirclesPage(
  circles: CirclePost[],
  visibleLimit = 10
): { items: CirclePost[]; hasMore: boolean } {
  const safeLimit = Math.max(1, visibleLimit);
  return {
    items: circles.slice(0, safeLimit),
    hasMore: circles.length > safeLimit,
  };
}

export function filterCircles(
  circles: CirclePost[],
  activeHashtag: string,
  searchQuery: string
): CirclePost[] {
  const tag = activeHashtag.trim().toLowerCase();
  const q = searchQuery.trim().toLowerCase();

  return circles.filter((c) => {
    if (tag) {
      const normalizedTag = tag.startsWith('#') ? tag : `#${tag}`;
      const hasTag = (c.hashtags || []).some((t) => t.toLowerCase() === normalizedTag);
      if (!hasTag) return false;
    }
    if (q) {
      const hay = `${c.body} ${c.authorName} ${c.authorHandle} ${(c.hashtags || []).join(' ')} ${c.linkedAppTitle || ''}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

export function computeAreScore(circle: Pick<CirclePost, 'areUpCount' | 'areDownCount'>): number {
  return (circle.areUpCount || 0) - (circle.areDownCount || 0);
}
