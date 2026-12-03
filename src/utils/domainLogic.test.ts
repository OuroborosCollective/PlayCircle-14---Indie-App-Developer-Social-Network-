import test from 'node:test';
import assert from 'node:assert/strict';
import { buildTesterAssignmentPlan } from './testerMatcher';
import { evaluatePlayCompliance } from './complianceValidator';
import {
  buildAchievementShareText,
  computeUserXp,
  evaluateFeedbackQuality,
  evaluateUserBadges,
  filterAndSortTesters,
  isTopTester,
} from './rewardsEngine';
import {
  anonymizeDsgvoRecords,
  decryptAes256Gcm,
  encryptAes256Gcm,
  toDsgvoCsv,
} from '../../server/cryptoEngine';
import {
  computeAreScore,
  filterCircles,
  normalizeSafeUrl,
  parseCircleHashtags,
  sliceCirclesPage,
} from './circleHelpers';
import { computeTesterProgressMetrics } from './testerProgress';
import type { AppTester, CirclePost, UserPublicProfile } from '../types/domain';

const sampleCandidates: UserPublicProfile[] = [
  {
    uid: 'tester-a',
    displayName: 'Lukas Meyer',
    handle: 'lukas.m',
    deviceModel: 'Pixel 8',
    androidVersion: 'Android 15',
    interests: ['Produktivität', 'Tools'],
    role: 'tester',
    xp: 120,
    qualityPoints: 165,
    testsCompleted: 4,
    reviewsWritten: 3,
    appsSubmitted: 0,
  },
  {
    uid: 'tester-b',
    displayName: 'Sofia Klein',
    handle: 'sofia.k',
    deviceModel: 'Galaxy S24',
    androidVersion: 'Android 14',
    interests: ['Finanzen'],
    role: 'developer',
    xp: 60,
    qualityPoints: 40,
    testsCompleted: 2,
    reviewsWritten: 1,
    appsSubmitted: 1,
  },
  {
    uid: 'owner-1',
    displayName: 'Owner Self',
    handle: 'owner.1',
    interests: ['Produktivität'],
    role: 'developer',
    xp: 300,
    qualityPoints: 180,
    testsCompleted: 10,
    reviewsWritten: 5,
    appsSubmitted: 2,
  },
];

test('buildTesterAssignmentPlan excludes owner and ranks matching interests deterministically', () => {
  const plan = buildTesterAssignmentPlan(
    { id: 'app-1', ownerId: 'owner-1', category: 'Produktivität', targetTesters: 14 },
    sampleCandidates,
    [],
    14
  );
  assert.equal(plan.allSelected.length, 2);
  assert.equal(plan.allSelected[0].profile.uid, 'tester-a');
  assert.equal(plan.allSelected[0].cohortName, 'Gruppe A: Kern-Interesse');
  assert.equal(plan.allSelected[1].profile.uid, 'tester-b');
  assert.equal(plan.allSelected[1].cohortName, 'Gruppe B: Erfahrene Reviewer');
});

test('evaluatePlayCompliance detects blockers, target audience declaration, and includes tooltips', () => {
  const incomplete = evaluatePlayCompliance({
    packageName: 'invalid',
    playOptInUrl: 'http://example.com',
    privacyPolicyUrl: '',
    accountDeletionUrl: '',
    targetApiLevel: 33,
    testersCount: 10,
    activeDaysCount: 7,
    hasDataSafetyForm: false,
    hasTargetAudienceDeclaration: false,
    hasIarcRating: false,
    hasReviewerCredentials: false,
    hasDemoVideo: false,
  });
  assert.equal(incomplete.readyForProductionApply, false);
  assert.ok(incomplete.checks.every((c) => c.tooltipGuidance.length > 10));

  const complete = evaluatePlayCompliance({
    packageName: 'de.indie.focusflow',
    playOptInUrl: 'https://play.google.com/apps/testing/de.indie.focusflow',
    privacyPolicyUrl: 'https://indie.example/privacy',
    accountDeletionUrl: 'https://indie.example/delete-account',
    targetApiLevel: 35,
    testersCount: 14,
    activeDaysCount: 14,
    hasDataSafetyForm: true,
    hasTargetAudienceDeclaration: true,
    hasIarcRating: true,
    hasReviewerCredentials: true,
    hasDemoVideo: true,
  });
  assert.equal(complete.readyForProductionApply, true);
  assert.equal(complete.passedCount, complete.totalCount);
});

test('rewardsEngine evaluates feedback quality deterministically, unlocks Top Tester badge, and builds share text', () => {
  const highQuality = evaluateFeedbackQuality({
    feedback:
      'Der Onboarding-Ablauf funktioniert flüssig und der Dark Mode hat guten Kontrast. Bei der Offline-Synchronisation im Hintergrund tritt nach dem Sperrbildschirm jedoch ein kleiner Delay auf, der sich im Protokoll nachvollziehen lässt.',
    deviceInfo: 'Pixel 8 · Android 15',
    bugReport: 'Crash beim Drehen des Bildschirms nach OAuth-Login reproduzierbar',
    rating: 4,
  });
  assert.equal(highQuality.qualityScore, 100);
  assert.equal(highQuality.qualityPointsAwarded, 60);
  assert.equal(highQuality.bonusXp, 35);

  const xp = computeUserXp({
    testsCompleted: 4,
    reviewsWritten: 3,
    appsSubmitted: 1,
    qualityPoints: 165,
  });
  assert.equal(xp, 4 * 25 + 3 * 20 + 40 + 33);

  const badges = evaluateUserBadges({
    xp,
    qualityPoints: 165,
    testsCompleted: 4,
    reviewsWritten: 3,
    appsSubmitted: 1,
  });
  assert.equal(badges.find((b) => b.id === 'quality_reviewer')?.unlocked, true);
  assert.equal(badges.find((b) => b.id === 'top_tester')?.unlocked, true);
  assert.equal(isTopTester({ xp, qualityPoints: 165, reviewsWritten: 3 }), true);
  assert.equal(isTopTester({ xp: 80, qualityPoints: 60, reviewsWritten: 1 }), false);

  const sharePayload = buildAchievementShareText(
    {
      displayName: 'Lukas Meyer',
      handle: 'lukas.m',
      xp,
      qualityPoints: 165,
      reviewsWritten: 3,
    },
    badges,
    badges.find((b) => b.id === 'top_tester')
  );
  assert.match(sharePayload.title, /Top Tester/);
  assert.match(sharePayload.milestoneText, /165 Qualitäts-Punkte/);

  const filtered = filterAndSortTesters(sampleCandidates, { interest: 'Produktivität' });
  assert.equal(filtered.length, 2);
  assert.equal(filtered[0].uid, 'owner-1');
});

test('DSGVO anonymization and OpenSSL AES-256-GCM encryption roundtrip', () => {
  const anon = anonymizeDsgvoRecords(
    [
      {
        uid: 'user-secret-uid-123',
        email: 'developer@example.org',
        androidVersion: 'Android 15.1',
        xp: 120,
        testsCompleted: 4,
        reviewsWritten: 2,
        appsSubmitted: 1,
      },
    ],
    'export-salt-2026'
  );
  assert.equal(anon.length, 1);
  assert.match(anon[0].pseudonymId, /^anon_[a-f0-9]{16}$/);
  assert.equal(anon[0].emailMask, 'd***@example.org');
  assert.equal(anon[0].androidOsFamily, 'Android 15');

  const csv = toDsgvoCsv(anon);
  assert.match(csv, /pseudonymId,emailMask,androidOsFamily/);

  const payload = JSON.stringify(anon);
  const envelope = encryptAes256Gcm(payload, 'SicheresTestPasswort!2026', anon.length);
  assert.equal(envelope.algorithm, 'aes-256-gcm');

  const decrypted = decryptAes256Gcm(envelope, 'SicheresTestPasswort!2026');
  assert.equal(decrypted, payload);

  assert.throws(() => {
    decryptAes256Gcm(envelope, 'FalschesPasswort123');
  });
});

test('circleHelpers parses hashtags, enforces safe URLs, slices 10 newest, filters, and computes ARE score', () => {
  const tags = parseCircleHashtags(
    'Release v1.2 bereit! #IndieDev #Android #indiedev #PlayStore',
    'GooglePlay, #BetaTest'
  );
  assert.deepEqual(tags, ['#GooglePlay', '#BetaTest', '#IndieDev', '#Android', '#PlayStore']);

  assert.equal(normalizeSafeUrl('https://play.google.com/apps/testing/x'), 'https://play.google.com/apps/testing/x');
  assert.equal(normalizeSafeUrl('javascript:alert(1)'), '');
  assert.equal(normalizeSafeUrl('/uploads/circle_1.png', { allowRelativeUploads: true }), '/uploads/circle_1.png');
  assert.equal(normalizeSafeUrl('/uploads/../secret.png', { allowRelativeUploads: true }), '');
  assert.equal(normalizeSafeUrl('/uploads/circle_1.png', { allowRelativeUploads: false }), '');

  const posts: CirclePost[] = Array.from({ length: 12 }, (_, idx) => ({
    id: `c-${idx + 1}`,
    authorId: 'u1',
    authorName: 'Tester',
    authorHandle: 'tester',
    body: idx === 0 ? 'FocusFlow Release #IndieDev' : `Circle Nachricht ${idx + 1}`,
    hashtags: idx === 0 ? ['#IndieDev'] : ['#Beta'],
    status: 'published',
    areUpCount: idx + 3,
    areDownCount: 1,
    commentsCount: 0,
  }));

  const page1 = sliceCirclesPage(posts, 10);
  assert.equal(page1.items.length, 10);
  assert.equal(page1.hasMore, true);

  const page2 = sliceCirclesPage(posts, 20);
  assert.equal(page2.items.length, 12);
  assert.equal(page2.hasMore, false);

  const tagFiltered = filterCircles(posts, '#indiedev', '');
  assert.equal(tagFiltered.length, 1);
  assert.equal(tagFiltered[0].id, 'c-1');

  assert.equal(computeAreScore(posts[0]), 2);
});

test('computeTesterProgressMetrics computes target ratio, remaining slots, and cohort breakdowns', () => {
  const signedOutPartial = computeTesterProgressMetrics(9, 14, []);
  assert.equal(signedOutPartial.currentTesters, 9);
  assert.equal(signedOutPartial.targetTesters, 14);
  assert.equal(signedOutPartial.percentOfTarget, 64);
  assert.equal(signedOutPartial.remainingTesters, 5);
  assert.equal(signedOutPartial.goalReached, false);
  assert.equal(signedOutPartial.readyCount, 9);
  assert.equal(signedOutPartial.pendingCount, 0);

  const cohort: AppTester[] = [
    ...Array.from({ length: 11 }, (_, idx) => ({
      id: `t-ready-${idx}`,
      appId: 'app-1',
      appOwnerId: 'owner-1',
      userId: `u-${idx}`,
      displayName: `Tester ${idx}`,
      handle: `tester${idx}`,
      status: idx < 4 ? ('completed' as const) : ('active' as const),
      daysCompleted: idx < 4 ? 14 : 6,
    })),
    ...Array.from({ length: 3 }, (_, idx) => ({
      id: `t-pend-${idx}`,
      appId: 'app-1',
      appOwnerId: 'owner-1',
      userId: `p-${idx}`,
      displayName: `Pending ${idx}`,
      handle: `pending${idx}`,
      status: 'pending' as const,
      daysCompleted: 0,
    })),
  ];

  const reached = computeTesterProgressMetrics(14, 14, cohort);
  assert.equal(reached.currentTesters, 14);
  assert.equal(reached.percentOfTarget, 100);
  assert.equal(reached.remainingTesters, 0);
  assert.equal(reached.goalReached, true);
  assert.equal(reached.readyCount, 11);
  assert.equal(reached.pendingCount, 3);
  assert.equal(reached.completed14DayCount, 4);
});
