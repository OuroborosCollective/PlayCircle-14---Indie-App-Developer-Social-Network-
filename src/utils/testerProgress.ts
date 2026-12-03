import type { AppTester } from '../types/domain';

export interface TesterProgressMetrics {
  currentTesters: number;
  targetTesters: number;
  percentOfTarget: number;
  clampedPercent: number;
  remainingTesters: number;
  goalReached: boolean;
  readyCount: number;
  pendingCount: number;
  completed14DayCount: number;
}

export function computeTesterProgressMetrics(
  appTestersCount: number,
  targetTesters: number,
  testers: AppTester[]
): TesterProgressMetrics {
  const safeTarget = targetTesters > 0 ? Math.round(targetTesters) : 14;
  const normalizedAppCount = Math.max(0, Math.round(appTestersCount || 0));

  let readyCount = 0;
  let pendingCount = 0;
  let completed14DayCount = 0;

  if (testers.length > 0) {
    for (const tester of testers) {
      if (tester.status === 'pending') {
        pendingCount += 1;
      } else {
        readyCount += 1;
      }
      if (tester.status === 'completed' || tester.daysCompleted >= 14) {
        completed14DayCount += 1;
      }
    }
  }

  const currentTesters =
    testers.length > 0 ? Math.max(testers.length, normalizedAppCount) : normalizedAppCount;

  if (testers.length === 0) {
    readyCount = currentTesters;
  } else if (currentTesters > readyCount + pendingCount) {
    readyCount += currentTesters - (readyCount + pendingCount);
  }

  const percentOfTarget = Math.round((currentTesters / safeTarget) * 100);
  const clampedPercent = Math.min(100, percentOfTarget);
  const remainingTesters = Math.max(0, safeTarget - currentTesters);

  return {
    currentTesters,
    targetTesters: safeTarget,
    percentOfTarget,
    clampedPercent,
    remainingTesters,
    goalReached: currentTesters >= safeTarget,
    readyCount,
    pendingCount,
    completed14DayCount,
  };
}
