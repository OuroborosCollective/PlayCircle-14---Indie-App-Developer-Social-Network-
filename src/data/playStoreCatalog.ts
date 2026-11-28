import type { UserRole } from '../types/domain';

export const PLAY_STORE_CATEGORIES: string[] = [
  'Alle Kategorien',
  'Produktivität',
  'Tools',
  'Entwickler-Tools',
  'Gesundheit & Fitness',
  'Finanzen',
  'Bildung',
  'Soziale Netzwerke',
  'Unterhaltung',
  'Fotografie',
  'Einkaufen',
  'Reisen & Lokales',
  'Musik & Audio',
  'Wetter',
  'Nachrichten & Zeitschriften',
  'Spiele',
];

export const SUBMITTABLE_CATEGORIES = PLAY_STORE_CATEGORIES.filter((c) => c !== 'Alle Kategorien');

export const ALL_RBAC_PERMISSIONS: { key: string; label: string; description: string }[] = [
  { key: 'submit_app', label: 'Apps einreichen', description: 'Neue Apps für den geschlossenen Play-Test veröffentlichen' },
  { key: 'join_test', label: 'Tests beitreten', description: 'Sich per Google OAuth als Tester registrieren' },
  { key: 'write_review', label: 'Reviews verfassen', description: 'Als zugelassener Tester strukturiertes Feedback abgeben' },
  { key: 'create_group', label: 'Private Gruppen', description: 'Geschlossene Tester-Kohorten gründen und verwalten' },
  { key: 'send_dm', label: 'Direktnachrichten', description: '1:1-Chat zwischen Entwicklern und Testern nutzen' },
  { key: 'run_tester_matcher', label: 'Tester-Zuweisung', description: 'Automatische Kohorten-Zuweisung aus der Datenbank starten' },
  { key: 'send_workspace_email', label: 'Gmail-Benachrichtigung', description: 'Automatisierte Teststart-E-Mails via Gmail API senden' },
  { key: 'export_dsgvo', label: 'DSGVO & AES-256 Export', description: 'Anonymisierte und verschlüsselte Berichte exportieren' },
  { key: 'resolve_errors', label: 'Fehlerbehebung', description: 'Gemeldete Fehler und Systemereignisse bearbeiten' },
  { key: 'manage_rbac', label: 'RBAC-Verwaltung', description: 'Modulare Rollen und Zugriffsrechte anpassen' },
  { key: 'manage_backups', label: 'System-Backups', description: 'Automatisierte Backups auslösen und verwalten' },
];

export const DEFAULT_RBAC_MATRIX: Record<UserRole, { label: string; permissions: string[] }> = {
  tester: {
    label: 'Verifizierter Tester',
    permissions: ['join_test', 'write_review', 'create_group', 'send_dm'],
  },
  developer: {
    label: 'Indie-Entwickler',
    permissions: [
      'submit_app',
      'join_test',
      'write_review',
      'create_group',
      'send_dm',
      'run_tester_matcher',
      'send_workspace_email',
      'export_dsgvo',
    ],
  },
  moderator: {
    label: 'Community-Moderator',
    permissions: [
      'submit_app',
      'join_test',
      'write_review',
      'create_group',
      'send_dm',
      'run_tester_matcher',
      'resolve_errors',
    ],
  },
  admin: {
    label: 'Plattform-Administrator',
    permissions: ALL_RBAC_PERMISSIONS.map((p) => p.key),
  },
};

export interface PlayComplianceGuideline {
  id: string;
  section: string;
  title: string;
  mandatory: boolean;
  summary: string;
  playConsolePath: string;
  officialRule: string;
}

export const GOOGLE_PLAY_GUIDELINES: PlayComplianceGuideline[] = [
  {
    id: 'closed-test-14',
    section: 'Geschlossener Test (Closed Testing)',
    title: 'Mindestens 14 (bzw. 12+) aktive Tester über 14 ununterbrochene Tage',
    mandatory: true,
    summary:
      'Für persönliche Google Play-Entwicklerkonten (erstellt ab Nov. 2023) verlangt Google einen geschlossenen Test mit realen Opt-in-Testern über mindestens 14 aufeinanderfolgende Tage vor Beantragung des Produktionszugriffs.',
    playConsolePath: 'Play Console → Testen → Geschlossener Test → Tester & Länder/Regionen',
    officialRule:
      'Tester müssen über den Opt-in-Link beitreten, die App installiert lassen und echte Interaktion sowie Feedback liefern – ohne Bots oder Mehrfachkonten.',
  },
  {
    id: 'target-api',
    section: 'Technische Anforderungen',
    title: 'Android App Bundle (.aab) & aktuelles Target API Level',
    mandatory: true,
    summary:
      'Neue Apps müssen als signiertes Android App Bundle (.aab) mit Play App Signing hochgeladen werden und das jeweils aktuelle Google Play Target API Level (API 34/35+) erfüllen.',
    playConsolePath: 'Play Console → Release → Produktion / Geschlossener Test → App-Bundles',
    officialRule:
      '64-Bit-Unterstützung (arm64-v8a / x86_64) ist für native Bibliotheken zwingend vorgeschrieben.',
  },
  {
    id: 'data-safety',
    section: 'Datenschutz & DSGVO',
    title: 'Vollständiges Formular zur Datensicherheit & Datenschutzerklärung',
    mandatory: true,
    summary:
      'Jede eingereichte App benötigt eine öffentlich erreichbare Datenschutzerklärung (URL) sowie ein wahrheitsgemäßes Data-Safety-Formular in der Play Console.',
    playConsolePath: 'Play Console → App-Inhalte → Datensicherheit & Datenschutzerklärung',
    officialRule:
      'Alle erhobenen Daten (inkl. Crash-Logs, Analytics-SDKs und Firebase Auth) müssen deklariert und verschlüsselt übertragen werden.',
  },
  {
    id: 'account-deletion',
    section: 'Nutzerrechte',
    title: 'Kontolöschungs-Pfad (In-App & Web-URL)',
    mandatory: true,
    summary:
      'Wenn deine App eine Kontoerstellung ermöglicht, muss sowohl innerhalb der App als auch über eine externe Web-URL eine vollständige Kontolöschung beantragt werden können.',
    playConsolePath: 'Play Console → App-Inhalte → Datensicherheit → Kontolöschung',
    officialRule:
      'Die Löschung umfasst Nutzerkonten und zugehörige personenbezogene Daten gemäß Play-Richtlinie und DSGVO.',
  },
  {
    id: 'app-access',
    section: 'App-Überprüfung',
    title: 'App-Zugriff & Test-Zugangsdaten für Google Reviewer',
    mandatory: true,
    summary:
      'Sofern Teile der App hinter einem Login liegen, müssen in der Play Console funktionsfähige Demo-Zugangsdaten oder Schritt-für-Schritt-Anleitungen hinterlegt werden.',
    playConsolePath: 'Play Console → App-Inhalte → App-Zugriff',
    officialRule:
      'Unzugängliche Login-Schranken führen direkt zur Ablehnung während der Produktionsprüfung.',
  },
  {
    id: 'iarc-content',
    section: 'Altersfreigabe & Store-Eintrag',
    title: 'IARC-Altersfreigabe, Zielgruppe & Store-Grafiken',
    mandatory: true,
    summary:
      'Vollständiger IARC-Fragebogen, Zielgruppen-Deklaration (Kinder/Familienrichtlinie beachten), App-Symbol (512×512 px), Funktionsgrafik (1024×500 px) und mindestens 2 echte Screenshots.',
    playConsolePath: 'Play Console → App-Inhalte → Altersfreigabe & Haupt-Store-Eintrag',
    officialRule:
      'Store-Texte und Videos dürfen keine irreführenden Leistungsversprechen oder unverifizierte Rankings enthalten.',
  },
];

export const COMPLIANCE_POLICY_TOOLTIPS: Record<
  string,
  { title: string; policyRef: string; guidance: string }
> = {
  pkg: {
    title: 'Android Application ID (Package Name)',
    policyRef: 'Google Play Developer Program Policy · App-Identität',
    guidance:
      'Muss eindeutig im Reverse-Domain-Format (z. B. de.studio.focusflow) vorliegen und exakt der applicationId in deiner build.gradle entsprechen.',
  },
  optin: {
    title: 'Geschlossener Test Opt-in-Link',
    policyRef: 'Play Console → Testen → Geschlossener Test → Tester',
    guidance:
      'Verwende ausschließlich den offiziellen Web-Opt-in-Link (https://play.google.com/apps/testing/...), damit Google Play die 14 realen Opt-ins pro Tag korrekt zählt.',
  },
  testers: {
    title: '14-Tester-Anforderung für persönliche Konten',
    policyRef: 'Google Play Testanforderungen (Persönliche Entwicklerkonten)',
    guidance:
      'Mindestens 14 (bei neueren Vorgaben 12+) reale Tester müssen dem geschlossenen Test beitreten und über Google Play die App installieren. Bots oder Mehrfachkonten führen zur Ablehnung.',
  },
  days: {
    title: '14 ununterbrochene Testtage & echtes Engagement',
    policyRef: 'Google Play Produktionszugang · Kontinuierlicher Test',
    guidance:
      'Die Tester müssen die App mindestens 14 Tage in Folge installiert lassen, regelmäßig nutzen und konstruktives Feedback liefern, bevor du den Produktionszugriff beantragst.',
  },
  api: {
    title: 'Target API Level Anforderung',
    policyRef: 'Google Play Richtlinie zum Ziel-API-Level',
    guidance:
      'Neue Apps und App-Updates müssen mindestens Android 14 (API Level 34) bzw. Android 15 (API Level 35) anvisieren und als signiertes .aab Bundle vorliegen.',
  },
  privacy: {
    title: 'Datenschutzerklärung (Privacy Policy)',
    policyRef: 'Play Console → App-Inhalte → Datenschutzerklärung',
    guidance:
      'Jede App benötigt eine öffentlich erreichbare HTTPS-URL ohne Login-Zwang. Sie muss Verantwortliche, erhobene Daten, SDKs (z. B. Firebase, AdMob) und Nutzerrechte klar benennen.',
  },
  deletion: {
    title: 'Kontolöschungs-Anforderung',
    policyRef: 'Google Play Kontolöschungs-Richtlinie',
    guidance:
      'Wenn Nutzer in deiner App ein Konto erstellen können, sind sowohl eine Löschmöglichkeit in der App als auch eine öffentliche Web-URL für Kontolöschungen Pflicht.',
  },
  datasafety: {
    title: 'Data-Safety-Formular (Datensicherheit)',
    policyRef: 'Play Console → App-Inhalte → Datensicherheit',
    guidance:
      'Alle erhobenen oder geteilten Datentypen (auch durch Drittanbieter-SDKs wie Crashlytics oder Analytics) sowie Verschlüsselung und Löschung müssen deckungsgleich zur Datenschutzerklärung deklariert sein.',
  },
  targetaudience: {
    title: 'Zielgruppen- & Familien-Deklaration',
    policyRef: 'Play Console → App-Inhalte → Zielgruppe und Inhalt',
    guidance:
      'Gib wahrheitsgemäß an, ob sich die App an Kinder unter 13 Jahren richtet. Bei gemischter oder kindgerechter Zielgruppe greift die strenge Google Play Families Policy.',
  },
  iarc: {
    title: 'IARC-Altersfreigabe',
    policyRef: 'Play Console → App-Inhalte → Altersfreigabe',
    guidance:
      'Beantworte den standardisierten IARC-Fragebogen wahrheitsgemäß zu nutzergenerierten Inhalten, Standortfreigabe und In-App-Käufen.',
  },
  reviewer: {
    title: 'App-Zugriff für Google Reviewer',
    policyRef: 'Play Console → App-Inhalte → App-Zugriff',
    guidance:
      'Hinterlege funktionsfähige Demo-Zugangsdaten oder eine Test-Anleitung, falls Bereiche hinter Login, OAuth oder Paywall liegen.',
  },
  video: {
    title: 'Vorschauvideo & Store-Präsenz',
    policyRef: 'Play Console → Haupt-Store-Eintrag',
    guidance:
      'Ein echtes App-Demo-Video hilft Beta-Testern im Netzwerk, Workflows sofort zu verstehen und qualitativ hochwertigeres Feedback zu geben.',
  },
};

export const REWARD_BADGE_CATALOG = [
  {
    id: 'first_test_join',
    title: 'Beta-Einsteiger',
    description: 'Erstem geschlossenen Google Play-Test beigetreten.',
    criteria: 'Mindestens 1 Test abgeschlossen oder aktiv (≥ 10 XP)',
    minXp: 10,
  },
  {
    id: 'quality_reviewer',
    title: 'Qualitäts-Reviewer',
    description: 'Konstruktive Reviews mit Geräte- und Reproduktionsdaten geliefert.',
    criteria: 'Mindestens 2 Reviews geschrieben (≥ 50 XP)',
    minXp: 50,
  },
  {
    id: 'top_tester',
    title: 'Top Tester',
    description: 'Ausgezeichnet für besonders detailliertes, reproduzierbares Feedback mit hoher Qualitätspunktzahl.',
    criteria: 'Mindestens 150 Qualitäts-Feedback-Punkte und ≥ 3 verifizierte Reviews',
    minXp: 150,
  },
  {
    id: '14_day_pioneer',
    title: '14-Tage-Pionier',
    description: 'Verlässlicher Tester über den gesamten 14-tägigen Google Play-Zyklus.',
    criteria: 'Mindestens 100 XP durch kontinuierliche Test-Teilnahme',
    minXp: 100,
  },
  {
    id: 'bug_hunter',
    title: 'Bug-Jäger',
    description: 'Kritische Fehlerberichte und Crash-Hinweise vor dem Launch gemeldet.',
    criteria: 'Mindestens 150 XP durch Fehleranalysen und Feedback',
    minXp: 150,
  },
  {
    id: 'play_launch_finisher',
    title: 'Play-Launch-Finisher',
    description: 'Eigene Indie-App erfolgreich durch das 14-Tester-Verfahren gebracht.',
    criteria: 'App eingereicht und Community-Meilenstein erreicht (≥ 250 XP)',
    minXp: 250,
  },
];

export const DOCUMENTATION_SECTIONS = [
  {
    id: 'doc-onboarding',
    title: '01. Einstieg & Google / GitHub OAuth 2.0 Verknüpfung',
    body: 'Melde dich über den offiziellen Google-Login an und verbinde optional dein GitHub-Konto über OAuth 2.0. So kannst du Repositories direkt mit deinen Apps verknüpfen, APK-Entwicklungspartnerschaften eingehen und GitHub Actions Workflows im gemeinsamen Workspace steuern.',
  },
  {
    id: 'doc-14-tester',
    title: '02. Die 14-Tester-Hürde & Pre-Submission Policy Checkliste',
    body: 'Reiche deine App mit gültigem Package Name, Play Opt-in-Link und Demo-Video ein. Nutze den interaktiven Play-Console-Vorabcheck mit Richtlinien-Tooltips zu Datenschutzerklärung, Data-Safety-Formular, Kontolöschung und Zielgruppen-Deklaration, bevor du den Produktionsantrag stellst.',
  },
  {
    id: 'doc-reviews',
    title: '03. Zugelassene Tester, Top-Tester-Gamification & Reviews',
    body: 'Ausschließlich zugelassene Tester einer App dürfen formelle Reviews schreiben. Unser deterministisches Qualitätsbewertungs-System vergibt anhand von Feedback-Tiefe, Geräteangaben und reproduzierbaren Fehlerberichten Qualitäts-Punkte sowie das "Top Tester"-Abzeichen, das direkt auf LinkedIn und X geteilt werden kann.',
  },
  {
    id: 'doc-workspace',
    title: '04. Google Workspace & Gemeinsamer GitHub-APK-Workspace',
    body: 'Mit expliziter Nutzerbestätigung versendet Gmail Teststart-Benachrichtigungen, Drive sichert App-Assets, Tasks verwaltet 14-Tage-Meilensteine, Forms erstellt Feedback-Bögen und Contacts lädt Tester ein. Akzeptierte GitHub-Kollaborationen schalten einen gemeinsamen Workspace für Repo-Einblick, Actions-Workflows und APK-Releases frei.',
  },
  {
    id: 'doc-dsgvo-api',
    title: '05. DSGVO-Anonymisierung, AES-256-GCM OpenSSL & Externe API',
    body: 'Exporte über /api/v1/export/dsgvo pseudonymisieren Nutzer-IDs per SHA-256-Hash, maskieren E-Mail-Adressen und verschlüsseln Datensätze serverseitig über Node.js OpenSSL (aes-256-gcm mit scrypt-Schlüsselableitung, 12-Byte-IV und GCM Auth-Tag). Externe Systeme nutzen /api/v1/analytics und /api/v1/backups.',
  },
];

