import type { IndieApp, UserPublicProfile } from '../types/domain';

export interface MatchedTesterCandidate {
  profile: UserPublicProfile;
  score: number;
  cohortName: string;
  reasons: string[];
}

export interface TesterAssignmentPlan {
  appId: string;
  targetCount: number;
  cohorts: {
    name: string;
    testers: MatchedTesterCandidate[];
  }[];
  allSelected: MatchedTesterCandidate[];
}

/**
 * Deterministic tester assignment and grouping algorithm.
 * Matches candidate profiles to an IndieApp by Play Store category overlap,
 * Android/device diversity, and verified XP without randomness.
 */
export function buildTesterAssignmentPlan(
  app: Pick<IndieApp, 'id' | 'ownerId' | 'category' | 'targetTesters'>,
  candidates: UserPublicProfile[],
  alreadyRegisteredUids: string[] = [],
  limit = 14
): TesterAssignmentPlan {
  const excluded = new Set([app.ownerId, ...alreadyRegisteredUids]);
  const eligible = candidates.filter((c) => !excluded.has(c.uid));

  const scored: MatchedTesterCandidate[] = eligible.map((profile) => {
    let score = 0;
    const reasons: string[] = [];
    const interests = profile.interests ?? [];

    if (interests.includes(app.category)) {
      score += 50;
      reasons.push(`Kategorie-Match: ${app.category}`);
    } else if (interests.length > 0) {
      score += 10;
      reasons.push('Aktives Interessenprofil');
    }

    if (profile.deviceModel && profile.deviceModel.trim().length > 0) {
      score += 15;
      reasons.push(`Gerät: ${profile.deviceModel}`);
    }

    if (profile.androidVersion && profile.androidVersion.trim().length > 0) {
      score += 10;
      reasons.push(`OS: ${profile.androidVersion}`);
    }

    const xpBonus = Math.min(30, Math.floor(profile.xp / 10));
    if (xpBonus > 0) {
      score += xpBonus;
      reasons.push(`${profile.testsCompleted} Tests abgeschlossen`);
    }

    let cohortName = 'Gruppe C: Community-Breitentest';
    if (interests.includes(app.category)) {
      cohortName = 'Gruppe A: Kern-Interesse';
    } else if (profile.testsCompleted >= 2 || profile.xp >= 50) {
      cohortName = 'Gruppe B: Erfahrene Reviewer';
    }

    return {
      profile,
      score,
      cohortName,
      reasons: reasons.length > 0 ? reasons : ['Verifiziertes Entwickler-/Testerprofil'],
    };
  });

  // Strictly deterministic sort: descending score, descending xp, ascending uid
  scored.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    if (b.profile.xp !== a.profile.xp) return b.profile.xp - a.profile.xp;
    return a.profile.uid.localeCompare(b.profile.uid);
  });

  const selected = scored.slice(0, Math.max(1, Math.min(limit, app.targetTesters || 14)));

  const cohortMap = new Map<string, MatchedTesterCandidate[]>();
  for (const item of selected) {
    const existing = cohortMap.get(item.cohortName) ?? [];
    existing.push(item);
    cohortMap.set(item.cohortName, existing);
  }

  const cohorts = Array.from(cohortMap.entries())
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([name, testers]) => ({ name, testers }));

  return {
    appId: app.id,
    targetCount: app.targetTesters || 14,
    cohorts,
    allSelected: selected,
  };
}
