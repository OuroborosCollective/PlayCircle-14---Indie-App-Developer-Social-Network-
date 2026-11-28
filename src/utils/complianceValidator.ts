import { COMPLIANCE_POLICY_TOOLTIPS } from '../data/playStoreCatalog';
import { COMPLIANCE_I18N } from '../i18n/catalogI18n';
import { interpolate, type SupportedLanguage } from '../i18n/types';
import { VALIDATION_LIMITS } from '../types/domain';

export interface ComplianceCheckInput {
  packageName: string;
  playOptInUrl: string;
  privacyPolicyUrl: string;
  accountDeletionUrl: string;
  targetApiLevel: number;
  testersCount: number;
  activeDaysCount: number;
  hasDataSafetyForm: boolean;
  hasTargetAudienceDeclaration: boolean;
  hasIarcRating: boolean;
  hasReviewerCredentials: boolean;
  hasDemoVideo: boolean;
}

export interface ComplianceCheckItem {
  id: string;
  label: string;
  passed: boolean;
  detail: string;
  severity: 'blocker' | 'recommended';
  tooltipTitle: string;
  tooltipPolicyRef: string;
  tooltipGuidance: string;
}

export interface ComplianceReport {
  readyForProductionApply: boolean;
  passedCount: number;
  totalCount: number;
  checks: ComplianceCheckItem[];
}

function attachTooltip(
  id: string,
  base: Omit<ComplianceCheckItem, 'id' | 'tooltipTitle' | 'tooltipPolicyRef' | 'tooltipGuidance'>,
  lang: SupportedLanguage = 'de',
  params?: Record<string, string | number>
): ComplianceCheckItem {
  const tipDe = COMPLIANCE_POLICY_TOOLTIPS[id];
  const loc = COMPLIANCE_I18N[lang];
  const locCheck = loc?.checks?.[id];
  const locTip = loc?.tooltips?.[id];

  const label = locCheck?.label || base.label;
  const detail = locCheck
    ? interpolate(base.passed ? locCheck.passDetail : locCheck.failDetail, params)
    : base.detail;

  return {
    id,
    ...base,
    label,
    detail,
    tooltipTitle: locTip?.title || tipDe?.title || label,
    tooltipPolicyRef: locTip?.policyRef || tipDe?.policyRef || loc.policyFallback,
    tooltipGuidance: locTip?.guidance || tipDe?.guidance || detail,
  };
}

export function evaluatePlayCompliance(
  input: ComplianceCheckInput,
  lang: SupportedLanguage = 'de'
): ComplianceReport {
  const pkgValid =
    input.packageName.length >= VALIDATION_LIMITS.PACKAGE_NAME_MIN &&
    input.packageName.length <= VALIDATION_LIMITS.PACKAGE_NAME_MAX &&
    VALIDATION_LIMITS.PACKAGE_NAME_PATTERN.test(input.packageName);

  const optInValid = /^https:\/\/play\.google\.com\/apps\/testing\/[a-zA-Z0-9_.]+/.test(
    input.playOptInUrl.trim()
  );

  const privacyValid = /^https:\/\/[^\s/$.?#].[^\s]*$/i.test(input.privacyPolicyUrl.trim());
  const deletionValid = /^https:\/\/[^\s/$.?#].[^\s]*$/i.test(input.accountDeletionUrl.trim());

  const checks: ComplianceCheckItem[] = [
    attachTooltip(
      'pkg',
      {
        label: 'Gültiger Android Package Name',
        passed: pkgValid,
        detail: pkgValid
          ? `Format bestätigt (${input.packageName})`
          : 'Erwartet Reverse-Domain-Format wie com.studio.appname',
        severity: 'blocker',
      },
      lang,
      { packageName: input.packageName }
    ),
    attachTooltip(
      'optin',
      {
        label: 'Offizieller Play Console Opt-in-Link',
        passed: optInValid,
        detail: optInValid
          ? 'Link verweist auf play.google.com/apps/testing/'
          : 'Muss mit https://play.google.com/apps/testing/ beginnen',
        severity: 'blocker',
      },
      lang
    ),
    attachTooltip(
      'testers',
      {
        label: '14-Tester-Schwelle erreicht',
        passed: input.testersCount >= 14,
        detail: `${input.testersCount} von mindestens 14 registrierten Testern`,
        severity: 'blocker',
      },
      lang,
      { count: input.testersCount }
    ),
    attachTooltip(
      'days',
      {
        label: '14 ununterbrochene Testtage erfüllt',
        passed: input.activeDaysCount >= 14,
        detail: `${input.activeDaysCount} von 14 Tagen durchgehend aktiv`,
        severity: 'blocker',
      },
      lang,
      { count: input.activeDaysCount }
    ),
    attachTooltip(
      'api',
      {
        label: 'Target API Level ≥ 34 (Android 14/15)',
        passed: input.targetApiLevel >= 34,
        detail: `Eingetragenes Target API Level: ${input.targetApiLevel}`,
        severity: 'blocker',
      },
      lang,
      { level: input.targetApiLevel }
    ),
    attachTooltip(
      'privacy',
      {
        label: 'HTTPS-Datenschutzerklärung hinterlegt',
        passed: privacyValid,
        detail: privacyValid
          ? 'Öffentliche HTTPS-URL angegeben'
          : 'Gültige HTTPS-URL zur Datenschutzerklärung erforderlich',
        severity: 'blocker',
      },
      lang
    ),
    attachTooltip(
      'deletion',
      {
        label: 'Kontolöschungs-URL (DSGVO / Play Policy)',
        passed: deletionValid,
        detail: deletionValid
          ? 'Kontolöschungs-URL hinterlegt'
          : 'Gültige HTTPS-URL für Kontolöschungsanfragen erforderlich',
        severity: 'blocker',
      },
      lang
    ),
    attachTooltip(
      'datasafety',
      {
        label: 'Data-Safety-Formular ausgefüllt',
        passed: input.hasDataSafetyForm,
        detail: input.hasDataSafetyForm
          ? 'Datensicherheitserklärung vollständig ausgefüllt'
          : 'Data-Safety-Formular in der Play Console abschließen',
        severity: 'blocker',
      },
      lang
    ),
    attachTooltip(
      'targetaudience',
      {
        label: 'Zielgruppen- & Familien-Deklaration bestätigt',
        passed: input.hasTargetAudienceDeclaration,
        detail: input.hasTargetAudienceDeclaration
          ? 'Alterszielgruppe und Familienrichtlinie deklariert'
          : 'Zielgruppe (inkl. Kinder-/Familienstatus) in der Play Console angeben',
        severity: 'blocker',
      },
      lang
    ),
    attachTooltip(
      'iarc',
      {
        label: 'IARC-Altersfreigabe abgeschlossen',
        passed: input.hasIarcRating,
        detail: input.hasIarcRating
          ? 'IARC-Fragebogen liegt vor'
          : 'IARC-Fragebogen in der Play Console ausfüllen',
        severity: 'blocker',
      },
      lang
    ),
    attachTooltip(
      'reviewer',
      {
        label: 'App-Zugriffsdaten für Google Review-Team',
        passed: input.hasReviewerCredentials,
        detail: input.hasReviewerCredentials
          ? 'Test-Zugang oder freier Zugriff dokumentiert'
          : 'Bei geschützten Bereichen Test-Zugangsdaten hinterlegen',
        severity: 'blocker',
      },
      lang
    ),
    attachTooltip(
      'video',
      {
        label: 'App-Vorschauvideo für Tester',
        passed: input.hasDemoVideo,
        detail: input.hasDemoVideo
          ? 'Vorschauvideo verknüpft'
          : 'Optional, erhöht die Tester-Konversion deutlich',
        severity: 'recommended',
      },
      lang
    ),
  ];

  const blockers = checks.filter((c) => c.severity === 'blocker');
  const readyForProductionApply = blockers.every((c) => c.passed);
  const passedCount = checks.filter((c) => c.passed).length;

  return {
    readyForProductionApply,
    passedCount,
    totalCount: checks.length,
    checks,
  };
}

