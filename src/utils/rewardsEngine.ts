import { REWARD_BADGE_CATALOG } from '../data/playStoreCatalog';
import { REWARDS_I18N } from '../i18n/catalogI18n';
import { interpolate, type SupportedLanguage } from '../i18n/types';
import type { RewardBadge, UserPublicProfile } from '../types/domain';

export interface FeedbackQualityResult {
  qualityScore: number;
  qualityPointsAwarded: number;
  bonusXp: number;
  breakdown: string[];
}

export function evaluateFeedbackQuality(
  input: {
    feedback: string;
    bugReport?: string;
    deviceInfo?: string;
    rating: number;
  },
  lang: SupportedLanguage = 'de'
): FeedbackQualityResult {
  const feedbackLen = input.feedback.trim().length;
  const bugLen = (input.bugReport ?? '').trim().length;
  const deviceLen = (input.deviceInfo ?? '').trim().length;
  const breakdown: string[] = [];
  const labels = REWARDS_I18N[lang].breakdown;

  let qualityScore = 0;
  if (feedbackLen >= 180) {
    qualityScore += 45;
    breakdown.push(labels.deep);
  } else if (feedbackLen >= 80) {
    qualityScore += 30;
    breakdown.push(labels.detailed);
  } else if (feedbackLen >= 25) {
    qualityScore += 15;
    breakdown.push(labels.basic);
  } else {
    qualityScore += 5;
    breakdown.push(labels.short);
  }

  if (deviceLen >= 4) {
    qualityScore += 20;
    breakdown.push(labels.device);
  }

  if (bugLen >= 12) {
    qualityScore += 25;
    breakdown.push(labels.bug);
  }

  const sentenceCount = input.feedback
    .split(/[.!?]+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 3).length;
  if (sentenceCount >= 2 && input.rating >= 1 && input.rating <= 5) {
    qualityScore += 10;
    breakdown.push(labels.multiSentence);
  }

  const clampedScore = Math.min(100, Math.max(0, qualityScore));
  const qualityPointsAwarded = Math.round(clampedScore / 2) + 10; // 12..60 quality points per review
  const bonusXp = clampedScore >= 80 ? 35 : clampedScore >= 50 ? 25 : 20;

  return {
    qualityScore: clampedScore,
    qualityPointsAwarded,
    bonusXp,
    breakdown,
  };
}

export function computeUserXp(metrics: {
  testsCompleted: number;
  reviewsWritten: number;
  appsSubmitted: number;
  qualityPoints?: number;
}): number {
  return (
    Math.max(0, metrics.testsCompleted) * 25 +
    Math.max(0, metrics.reviewsWritten) * 20 +
    Math.max(0, metrics.appsSubmitted) * 40 +
    Math.max(0, Math.floor((metrics.qualityPoints ?? 0) / 5))
  );
}

export function isTopTester(
  profile: Pick<UserPublicProfile, 'xp' | 'reviewsWritten' | 'qualityPoints'>
): boolean {
  const qp = profile.qualityPoints ?? 0;
  return (qp >= 150 && profile.reviewsWritten >= 3) || (profile.xp >= 200 && profile.reviewsWritten >= 3);
}

export function evaluateUserBadges(
  profile: Pick<
    UserPublicProfile,
    'xp' | 'testsCompleted' | 'reviewsWritten' | 'appsSubmitted' | 'qualityPoints'
  >,
  lang: SupportedLanguage = 'de'
): RewardBadge[] {
  const computedXp = Math.max(profile.xp, computeUserXp(profile));
  const topTesterUnlocked = isTopTester(profile);
  const badgeLoc = REWARDS_I18N[lang].badges;

  return REWARD_BADGE_CATALOG.map((badge) => {
    let unlocked = computedXp >= badge.minXp;
    if (badge.id === 'first_test_join') {
      unlocked = unlocked || profile.testsCompleted >= 1;
    } else if (badge.id === 'quality_reviewer') {
      unlocked = unlocked || profile.reviewsWritten >= 2;
    } else if (badge.id === 'top_tester') {
      unlocked = topTesterUnlocked;
    } else if (badge.id === 'play_launch_finisher') {
      unlocked = unlocked && profile.appsSubmitted >= 1;
    }
    const localized = badgeLoc[badge.id];
    return {
      ...badge,
      title: localized?.title || badge.title,
      description: localized?.description || badge.description,
      criteria: localized?.criteria || badge.criteria,
      unlocked,
    };
  });
}

export function buildAchievementShareText(
  profile: Pick<UserPublicProfile, 'displayName' | 'handle' | 'xp' | 'qualityPoints' | 'reviewsWritten'>,
  badges: RewardBadge[],
  specificBadge?: RewardBadge,
  lang: SupportedLanguage = 'de'
): { title: string; milestoneText: string } {
  const loc = REWARDS_I18N[lang];
  const unlockedNames = badges.filter((b) => b.unlocked).map((b) => b.title);
  if (specificBadge) {
    return {
      title: interpolate(loc.shareBadgeTitle, { badge: specificBadge.title }),
      milestoneText: interpolate(loc.shareBadgeMilestone, {
        name: profile.displayName,
        handle: profile.handle,
        badge: specificBadge.title,
        qp: profile.qualityPoints ?? 0,
        reviews: profile.reviewsWritten,
        xp: profile.xp,
      }),
    };
  }
  return {
    title: interpolate(loc.shareProfileTitle, { name: profile.displayName }),
    milestoneText: interpolate(loc.shareProfileMilestone, {
      count: unlockedNames.length,
      badges: unlockedNames.join(', ') || loc.betaStarterFallback,
      qp: profile.qualityPoints ?? 0,
      xp: profile.xp,
    }),
  };
}

export function filterAndSortTesters(
  profiles: UserPublicProfile[],
  filters: {
    search?: string;
    interest?: string;
    minXp?: number;
    androidVersion?: string;
  }
): UserPublicProfile[] {
  const q = (filters.search ?? '').trim().toLowerCase();
  const minXp = filters.minXp ?? 0;
  const interest = filters.interest && filters.interest !== 'Alle Kategorien' ? filters.interest : '';
  const androidVersion = (filters.androidVersion ?? '').trim().toLowerCase();

  return profiles
    .filter((p) => {
      if (p.xp < minXp) return false;
      if (interest && !(p.interests ?? []).includes(interest)) return false;
      if (androidVersion && !(p.androidVersion ?? '').toLowerCase().includes(androidVersion)) {
        return false;
      }
      if (q) {
        const hay = `${p.displayName} ${p.handle} ${p.deviceModel ?? ''} ${p.bio ?? ''} ${p.githubLogin ?? ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    })
    .sort((a, b) => {
      const topA = isTopTester(a) ? 1 : 0;
      const topB = isTopTester(b) ? 1 : 0;
      if (topB !== topA) return topB - topA;
      if (b.xp !== a.xp) return b.xp - a.xp;
      return a.uid.localeCompare(b.uid);
    });
}

