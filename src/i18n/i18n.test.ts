import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ALL_RBAC_PERMISSIONS,
  COMPLIANCE_POLICY_TOOLTIPS,
  DEFAULT_RBAC_MATRIX,
  DOCUMENTATION_SECTIONS,
  GOOGLE_PLAY_GUIDELINES,
  PLAY_STORE_CATEGORIES,
  REWARD_BADGE_CATALOG,
} from '../data/playStoreCatalog';
import { evaluatePlayCompliance } from '../utils/complianceValidator';
import {
  buildAchievementShareText,
  evaluateFeedbackQuality,
  evaluateUserBadges,
} from '../utils/rewardsEngine';
import {
  CATEGORY_LABELS,
  COMPLIANCE_I18N,
  DOCS_SECTIONS_I18N,
  PLAY_GUIDELINES_I18N,
  RBAC_PERMISSION_LABELS,
  REWARDS_I18N,
  ROLE_LABELS,
  translateCategory,
} from './catalogI18n';
import { TRANSLATIONS } from './translations';
import {
  interpolate,
  resolveSupportedLanguage,
  SUPPORTED_LANGUAGES,
  type SupportedLanguage,
} from './types';

function collectLeafKeys(obj: unknown, prefix = ''): string[] {
  if (obj === null || typeof obj !== 'object' || Array.isArray(obj)) {
    return [prefix];
  }
  const entries = Object.entries(obj as Record<string, unknown>);
  const keys: string[] = [];
  for (const [k, v] of entries) {
    const next = prefix ? `${prefix}.${k}` : k;
    keys.push(...collectLeafKeys(v, next));
  }
  return keys.sort();
}

test('resolveSupportedLanguage normalizes regional locales and falls back to de', () => {
  assert.equal(resolveSupportedLanguage('de'), 'de');
  assert.equal(resolveSupportedLanguage('de-DE'), 'de');
  assert.equal(resolveSupportedLanguage('en-US'), 'en');
  assert.equal(resolveSupportedLanguage('en_GB'), 'en');
  assert.equal(resolveSupportedLanguage('es-419'), 'es');
  assert.equal(resolveSupportedLanguage('fr_CA'), 'fr');
  assert.equal(resolveSupportedLanguage('ja-JP'), 'de');
  assert.equal(resolveSupportedLanguage(null), 'de');
  assert.equal(resolveSupportedLanguage(undefined), 'de');
  assert.equal(resolveSupportedLanguage(''), 'de');
  assert.equal(SUPPORTED_LANGUAGES.length, 4);
});

test('interpolate replaces placeholders and leaves unknown placeholders intact', () => {
  assert.equal(interpolate('Hello {name}, {count} tests', { name: 'Ana', count: 14 }), 'Hello Ana, 14 tests');
  assert.equal(interpolate('Value: {missing}', { name: 'Ana' }), 'Value: {missing}');
  assert.equal(interpolate('No params'), 'No params');
});

test('TRANSLATIONS has identical key structure across de, en, es, fr and non-empty leaf values', () => {
  const baseKeys = collectLeafKeys(TRANSLATIONS.de);
  assert.ok(baseKeys.length > 200);

  const langs: SupportedLanguage[] = ['de', 'en', 'es', 'fr'];
  for (const lang of langs) {
    const keys = collectLeafKeys(TRANSLATIONS[lang]);
    assert.deepEqual(keys, baseKeys, `Key parity mismatch for language: ${lang}`);
    for (const key of keys) {
      const value = key
        .split('.')
        .reduce<unknown>((acc, part) => (acc as Record<string, unknown>)[part], TRANSLATIONS[lang]);
      assert.equal(typeof value, 'string', `${lang}.${key} must be a string`);
      assert.ok((value as string).trim().length > 0, `${lang}.${key} must not be empty`);
    }
  }
});

test('catalog i18n maps cover all categories, RBAC permissions, roles, guidelines, docs, compliance checks, and badges', () => {
  const nonDefaultLangs: SupportedLanguage[] = ['en', 'es', 'fr'];
  const allLangs: SupportedLanguage[] = ['de', 'en', 'es', 'fr'];
  const checkIds = Object.keys(COMPLIANCE_POLICY_TOOLTIPS);
  const roles = Object.keys(DEFAULT_RBAC_MATRIX);

  for (const lang of allLangs) {
    for (const cat of PLAY_STORE_CATEGORIES) {
      assert.ok(CATEGORY_LABELS[lang][cat], `Missing category "${cat}" for ${lang}`);
    }
    for (const role of roles) {
      assert.ok(ROLE_LABELS[lang][role], `Missing role "${role}" for ${lang}`);
    }
  }

  for (const lang of nonDefaultLangs) {
    for (const perm of ALL_RBAC_PERMISSIONS) {
      const locPerm = RBAC_PERMISSION_LABELS[lang][perm.key];
      assert.ok(locPerm?.label && locPerm?.description, `Missing RBAC "${perm.key}" for ${lang}`);
    }
    for (const guideline of GOOGLE_PLAY_GUIDELINES) {
      const locGuide = PLAY_GUIDELINES_I18N[lang][guideline.id];
      assert.ok(locGuide?.title && locGuide?.summary && locGuide?.officialRule, `Missing guideline "${guideline.id}" for ${lang}`);
    }
    assert.equal(DOCS_SECTIONS_I18N[lang].length, DOCUMENTATION_SECTIONS.length);
    for (const id of checkIds) {
      assert.ok(COMPLIANCE_I18N[lang].checks[id]?.label, `Missing check "${id}" for ${lang}`);
      assert.ok(COMPLIANCE_I18N[lang].tooltips[id]?.guidance, `Missing tooltip "${id}" for ${lang}`);
    }
    for (const badge of REWARD_BADGE_CATALOG) {
      assert.ok(REWARDS_I18N[lang].badges[badge.id]?.title, `Missing badge "${badge.id}" for ${lang}`);
    }
  }

  assert.equal(translateCategory('Produktivität', 'en'), 'Productivity');
  assert.equal(translateCategory('Produktivität', 'es'), 'Productividad');
  assert.equal(translateCategory('Produktivität', 'fr'), 'Productivité');
  assert.equal(translateCategory('UnknownCat', 'en'), 'UnknownCat');
});

test('evaluatePlayCompliance, evaluateFeedbackQuality, evaluateUserBadges, and buildAchievementShareText localize properly', () => {
  const reportEn = evaluatePlayCompliance(
    {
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
    },
    'en'
  );
  assert.equal(reportEn.readyForProductionApply, true);
  assert.equal(reportEn.checks.find((c) => c.id === 'pkg')?.label, 'Valid Android Package Name');
  assert.match(reportEn.checks.find((c) => c.id === 'testers')?.detail || '', /14 of at least 14/);

  const feedbackEn = evaluateFeedbackQuality(
    {
      feedback: 'Smooth onboarding flow. Offline sync resumes cleanly after unlocking the screen without data loss across sessions.',
      deviceInfo: 'Pixel 8 · Android 15',
      bugReport: 'Screen rotation crash fixed in latest build',
      rating: 5,
    },
    'en'
  );
  assert.ok(feedbackEn.breakdown.some((line) => line.includes('Detailed feedback')));

  const badgesFr = evaluateUserBadges(
    {
      xp: 220,
      qualityPoints: 170,
      testsCompleted: 5,
      reviewsWritten: 4,
      appsSubmitted: 1,
    },
    'fr'
  );
  const topFr = badgesFr.find((b) => b.id === 'top_tester');
  assert.equal(topFr?.unlocked, true);
  assert.equal(topFr?.title, 'Top Testeur');

  const shareEs = buildAchievementShareText(
    {
      displayName: 'Carlos Ruiz',
      handle: 'carlos.r',
      xp: 220,
      qualityPoints: 170,
      reviewsWritten: 4,
    },
    badgesFr,
    topFr,
    'es'
  );
  assert.match(shareEs.title, /^Insignia PlayCircle 14:/);
  assert.match(shareEs.milestoneText, /170 puntos de calidad/);
});
