import type { SupportedLanguage } from './types';

export const CATEGORY_LABELS: Record<SupportedLanguage, Record<string, string>> = {
  de: {
    'Alle Kategorien': 'Alle Kategorien',
    'Produktivität': 'Produktivität',
    'Tools': 'Tools',
    'Entwickler-Tools': 'Entwickler-Tools',
    'Gesundheit & Fitness': 'Gesundheit & Fitness',
    'Finanzen': 'Finanzen',
    'Bildung': 'Bildung',
    'Soziale Netzwerke': 'Soziale Netzwerke',
    'Unterhaltung': 'Unterhaltung',
    'Fotografie': 'Fotografie',
    'Einkaufen': 'Einkaufen',
    'Reisen & Lokales': 'Reisen & Lokales',
    'Musik & Audio': 'Musik & Audio',
    'Wetter': 'Wetter',
    'Nachrichten & Zeitschriften': 'Nachrichten & Zeitschriften',
    'Spiele': 'Spiele',
  },
  en: {
    'Alle Kategorien': 'All Categories',
    'Produktivität': 'Productivity',
    'Tools': 'Tools',
    'Entwickler-Tools': 'Developer Tools',
    'Gesundheit & Fitness': 'Health & Fitness',
    'Finanzen': 'Finance',
    'Bildung': 'Education',
    'Soziale Netzwerke': 'Social',
    'Unterhaltung': 'Entertainment',
    'Fotografie': 'Photography',
    'Einkaufen': 'Shopping',
    'Reisen & Lokales': 'Travel & Local',
    'Musik & Audio': 'Music & Audio',
    'Wetter': 'Weather',
    'Nachrichten & Zeitschriften': 'News & Magazines',
    'Spiele': 'Games',
  },
  es: {
    'Alle Kategorien': 'Todas las categorías',
    'Produktivität': 'Productividad',
    'Tools': 'Herramientas',
    'Entwickler-Tools': 'Herramientas de desarrollo',
    'Gesundheit & Fitness': 'Salud y bienestar',
    'Finanzen': 'Finanzas',
    'Bildung': 'Educación',
    'Soziale Netzwerke': 'Redes sociales',
    'Unterhaltung': 'Entretenimiento',
    'Fotografie': 'Fotografía',
    'Einkaufen': 'Compras',
    'Reisen & Lokales': 'Viajes y guías locales',
    'Musik & Audio': 'Música y audio',
    'Wetter': 'Tiempo',
    'Nachrichten & Zeitschriften': 'Noticias y revistas',
    'Spiele': 'Juegos',
  },
  fr: {
    'Alle Kategorien': 'Toutes les catégories',
    'Produktivität': 'Productivité',
    'Tools': 'Outils',
    'Entwickler-Tools': 'Outils de développement',
    'Gesundheit & Fitness': 'Santé et remise en forme',
    'Finanzen': 'Finance',
    'Bildung': 'Éducation',
    'Soziale Netzwerke': 'Réseaux sociaux',
    'Unterhaltung': 'Divertissement',
    'Fotografie': 'Photographie',
    'Einkaufen': 'Achats',
    'Reisen & Lokales': 'Voyages et infos locales',
    'Musik & Audio': 'Musique et audio',
    'Wetter': 'Météo',
    'Nachrichten & Zeitschriften': 'Actualités et magazines',
    'Spiele': 'Jeux',
  },
};

export function translateCategory(category: string, lang: SupportedLanguage): string {
  return CATEGORY_LABELS[lang]?.[category] || category;
}

export const RBAC_PERMISSION_LABELS: Record<
  SupportedLanguage,
  Record<string, { label: string; description: string }>
> = {
  de: {},
  en: {
    submit_app: { label: 'Submit apps', description: 'Publish new apps for closed Google Play testing' },
    join_test: { label: 'Join tests', description: 'Register as a tester via Google OAuth' },
    write_review: { label: 'Write reviews', description: 'Submit structured feedback as an approved tester' },
    create_group: { label: 'Private groups', description: 'Create and manage closed tester cohorts' },
    send_dm: { label: 'Direct messages', description: 'Use 1:1 chat between developers and testers' },
    run_tester_matcher: { label: 'Tester assignment', description: 'Run automatic cohort matching from the database' },
    send_workspace_email: { label: 'Gmail notifications', description: 'Send automated test kickoff emails via Gmail API' },
    export_dsgvo: { label: 'GDPR & AES-256 export', description: 'Export anonymized and encrypted reports' },
    resolve_errors: { label: 'Error resolution', description: 'Triage and resolve reported bugs and system events' },
    manage_rbac: { label: 'RBAC management', description: 'Customize modular roles and access permissions' },
    manage_backups: { label: 'System backups', description: 'Trigger and manage automated backups' },
  },
  es: {
    submit_app: { label: 'Enviar apps', description: 'Publicar nuevas apps para pruebas cerradas de Play' },
    join_test: { label: 'Unirse a pruebas', description: 'Registrarse como tester mediante Google OAuth' },
    write_review: { label: 'Escribir reseñas', description: 'Enviar comentarios estructurados como tester aprobado' },
    create_group: { label: 'Grupos privados', description: 'Crear y gestionar cohortes cerradas de testers' },
    send_dm: { label: 'Mensajes directos', description: 'Usar chat 1:1 entre desarrolladores y testers' },
    run_tester_matcher: { label: 'Asignación de testers', description: 'Iniciar asignación automática de cohortes desde la base de datos' },
    send_workspace_email: { label: 'Avisos por Gmail', description: 'Enviar correos automáticos de inicio vía Gmail API' },
    export_dsgvo: { label: 'Exportación RGPD & AES-256', description: 'Exportar informes anonimizados y cifrados' },
    resolve_errors: { label: 'Resolución de errores', description: 'Gestionar errores reportados y eventos del sistema' },
    manage_rbac: { label: 'Gestión RBAC', description: 'Ajustar roles modulares y permisos de acceso' },
    manage_backups: { label: 'Copias de seguridad', description: 'Ejecutar y gestionar copias automatizadas' },
  },
  fr: {
    submit_app: { label: 'Soumettre des apps', description: 'Publier de nouvelles apps pour les tests fermés Play' },
    join_test: { label: 'Rejoindre des tests', description: 'S’inscrire comme testeur via Google OAuth' },
    write_review: { label: 'Rédiger des avis', description: 'Fournir des retours structurés en tant que testeur approuvé' },
    create_group: { label: 'Groupes privés', description: 'Créer et gérer des cohortes fermées de testeurs' },
    send_dm: { label: 'Messages directs', description: 'Utiliser le chat 1:1 entre développeurs et testeurs' },
    run_tester_matcher: { label: 'Attribution de testeurs', description: 'Lancer l’attribution automatique depuis la base de données' },
    send_workspace_email: { label: 'Notifications Gmail', description: 'Envoyer des e-mails de lancement via Gmail API' },
    export_dsgvo: { label: 'Export RGPD & AES-256', description: 'Exporter des rapports anonymisés et chiffrés' },
    resolve_errors: { label: 'Résolution d’erreurs', description: 'Traiter les bugs signalés et événements système' },
    manage_rbac: { label: 'Gestion RBAC', description: 'Configurer les rôles modulaires et droits d’accès' },
    manage_backups: { label: 'Sauvegardes système', description: 'Déclencher et gérer les sauvegardes automatisées' },
  },
};

export const ROLE_LABELS: Record<SupportedLanguage, Record<string, string>> = {
  de: {
    tester: 'Verifizierter Tester',
    developer: 'Indie-Entwickler',
    moderator: 'Community-Moderator',
    admin: 'Plattform-Administrator',
  },
  en: {
    tester: 'Verified Tester',
    developer: 'Indie Developer',
    moderator: 'Community Moderator',
    admin: 'Platform Administrator',
  },
  es: {
    tester: 'Tester Verificado',
    developer: 'Desarrollador Indie',
    moderator: 'Moderador Comunitario',
    admin: 'Administrador de Plataforma',
  },
  fr: {
    tester: 'Testeur Vérifié',
    developer: 'Développeur Indie',
    moderator: 'Modérateur Communautaire',
    admin: 'Administrateur Plateforme',
  },
};

export const PLAY_GUIDELINES_I18N: Record<
  SupportedLanguage,
  Record<string, { section: string; title: string; summary: string; playConsolePath: string; officialRule: string }>
> = {
  de: {},
  en: {
    'closed-test-14': {
      section: 'Closed Testing',
      title: 'At least 14 (or 12+) active testers across 14 consecutive days',
      summary:
        'For personal Google Play developer accounts (created Nov 2023 or later), Google requires a closed test with real opted-in testers running continuously for at least 14 days before applying for production access.',
      playConsolePath: 'Play Console → Testing → Closed testing → Testers & Countries/regions',
      officialRule:
        'Testers must opt in via the official link, keep the app installed, and provide genuine engagement and feedback without bots or duplicate accounts.',
    },
    'target-api': {
      section: 'Technical Requirements',
      title: 'Android App Bundle (.aab) & current Target API Level',
      summary:
        'New apps must be uploaded as signed Android App Bundles (.aab) with Play App Signing enabled and satisfy the current Google Play Target API Level (API 34/35+).',
      playConsolePath: 'Play Console → Release → Production / Closed testing → App bundles',
      officialRule: '64-bit architecture support (arm64-v8a / x86_64) is mandatory for native libraries.',
    },
    'data-safety': {
      section: 'Privacy & GDPR',
      title: 'Complete Data Safety form & public Privacy Policy',
      summary:
        'Every submitted app requires a publicly accessible Privacy Policy URL as well as an accurate Data Safety declaration in Google Play Console.',
      playConsolePath: 'Play Console → App content → Data safety & Privacy policy',
      officialRule:
        'All collected data (including crash logs, analytics SDKs, and Firebase Auth) must be declared and transmitted over encrypted channels.',
    },
    'account-deletion': {
      section: 'User Rights',
      title: 'Account deletion path (In-App & Web URL)',
      summary:
        'If your app supports account creation, users must be able to request complete account deletion both inside the app and via a public external web URL.',
      playConsolePath: 'Play Console → App content → Data safety → Account deletion',
      officialRule: 'Deletion must cover user accounts and associated personal data under Play Policy and GDPR.',
    },
    'app-access': {
      section: 'App Review',
      title: 'App access & reviewer credentials for Google Review Team',
      summary:
        'If any part of your app is gated behind login, OAuth, or paywalls, provide working demo credentials or step-by-step reviewer instructions in Play Console.',
      playConsolePath: 'Play Console → App content → App access',
      officialRule: 'Inaccessible login barriers lead directly to rejection during production review.',
    },
    'iarc-content': {
      section: 'Content Rating & Store Listing',
      title: 'IARC age rating, target audience & store graphics',
      summary:
        'Complete the IARC questionnaire, Target Audience declaration (watch Families Policy), app icon (512×512 px), feature graphic (1024×500 px), and at least 2 real screenshots.',
      playConsolePath: 'Play Console → App content → Content rating & Main store listing',
      officialRule: 'Store copy and videos must not contain misleading claims or unverified rankings.',
    },
  },
  es: {
    'closed-test-14': {
      section: 'Prueba cerrada (Closed Testing)',
      title: 'Al menos 14 (o 12+) testers activos durante 14 días consecutivos',
      summary:
        'Para cuentas personales de Google Play (creadas desde nov. 2023), Google exige una prueba cerrada con testers reales inscritos durante al menos 14 días seguidos antes de solicitar acceso a producción.',
      playConsolePath: 'Play Console → Pruebas → Prueba cerrada → Testers y países/regiones',
      officialRule:
        'Los testers deben unirse por el enlace oficial, mantener la app instalada y aportar interacción y feedback real sin bots ni cuentas duplicadas.',
    },
    'target-api': {
      section: 'Requisitos técnicos',
      title: 'Android App Bundle (.aab) y Target API Level vigente',
      summary:
        'Las apps nuevas deben subirse como Android App Bundle (.aab) firmado con Play App Signing y cumplir el nivel de API objetivo vigente (API 34/35+).',
      playConsolePath: 'Play Console → Lanzamiento → Producción / Prueba cerrada → App bundles',
      officialRule: 'El soporte de 64 bits (arm64-v8a / x86_64) es obligatorio para librerías nativas.',
    },
    'data-safety': {
      section: 'Privacidad y RGPD',
      title: 'Formulario de seguridad de datos y política de privacidad',
      summary:
        'Cada app requiere una URL pública de política de privacidad y una declaración veraz de seguridad de datos en Play Console.',
      playConsolePath: 'Play Console → Contenido de la app → Seguridad de los datos y privacidad',
      officialRule: 'Todos los datos recogidos (incluidos logs, analítica y Firebase Auth) deben declararse y cifrarse en tránsito.',
    },
    'account-deletion': {
      section: 'Derechos del usuario',
      title: 'Eliminación de cuenta (dentro de la app y URL web)',
      summary:
        'Si tu app permite crear cuentas, debe ofrecer una vía de eliminación completa tanto en la app como mediante una URL web pública.',
      playConsolePath: 'Play Console → Contenido de la app → Seguridad de datos → Eliminación de cuenta',
      officialRule: 'La eliminación incluye la cuenta y los datos personales asociados según Play Policy y RGPD.',
    },
    'app-access': {
      section: 'Revisión de la app',
      title: 'Acceso a la app y credenciales para revisores de Google',
      summary:
        'Si hay zonas detrás de un inicio de sesión, aporta credenciales demo funcionales o instrucciones paso a paso en Play Console.',
      playConsolePath: 'Play Console → Contenido de la app → Acceso a la app',
      officialRule: 'Un acceso bloqueado provoca el rechazo directo en la revisión de producción.',
    },
    'iarc-content': {
      section: 'Clasificación y ficha',
      title: 'Clasificación IARC, público objetivo y recursos gráficos',
      summary:
        'Completa el cuestionario IARC, declaración de público objetivo, icono (512×512 px), gráfico de funciones (1024×500 px) y al menos 2 capturas reales.',
      playConsolePath: 'Play Console → Contenido de la app → Clasificación y ficha de Store',
      officialRule: 'Los textos y vídeos no deben incluir promesas engañosas ni rankings sin verificar.',
    },
  },
  fr: {
    'closed-test-14': {
      section: 'Test fermé (Closed Testing)',
      title: 'Au moins 14 (ou 12+) testeurs actifs pendant 14 jours consécutifs',
      summary:
        'Pour les comptes développeurs personnels Google Play (créés depuis nov. 2023), Google exige un test fermé avec de vrais testeurs inscrits pendant au moins 14 jours continus avant la demande de mise en production.',
      playConsolePath: 'Play Console → Tests → Test fermé → Testeurs et pays/régions',
      officialRule:
        'Les testeurs doivent rejoindre via le lien officiel, conserver l’app installée et fournir de vrais retours sans bots ni comptes multiples.',
    },
    'target-api': {
      section: 'Exigences techniques',
      title: 'Android App Bundle (.aab) et niveau d’API cible actuel',
      summary:
        'Les nouvelles apps doivent être publiées au format Android App Bundle (.aab) signé avec Play App Signing et cibler l’API Google Play requise (API 34/35+).',
      playConsolePath: 'Play Console → Version → Production / Test fermé → App bundles',
      officialRule: 'La prise en charge 64 bits (arm64-v8a / x86_64) est obligatoire pour les bibliothèques natives.',
    },
    'data-safety': {
      section: 'Confidentialité & RGPD',
      title: 'Formulaire Sécurité des données et politique de confidentialité',
      summary:
        'Chaque app soumise doit fournir une URL publique de politique de confidentialité et une déclaration Sécurité des données exacte.',
      playConsolePath: 'Play Console → Contenu de l’app → Sécurité des données et confidentialité',
      officialRule: 'Toutes les données collectées (crash logs, SDK analytiques, Firebase Auth) doivent être déclarées et chiffrées.',
    },
    'account-deletion': {
      section: 'Droits des utilisateurs',
      title: 'Suppression de compte (In-App & URL Web)',
      summary:
        'Si votre app propose la création de compte, la suppression complète doit être accessible à la fois dans l’app et via une URL publique.',
      playConsolePath: 'Play Console → Contenu de l’app → Sécurité des données → Suppression de compte',
      officialRule: 'La suppression couvre le compte utilisateur et les données personnelles associées selon Play Policy et RGPD.',
    },
    'app-access': {
      section: 'Examen de l’application',
      title: 'Accès à l’app et identifiants pour les examinateurs Google',
      summary:
        'Si des écrans nécessitent une connexion, fournissez des identifiants de démonstration fonctionnels ou des instructions détaillées dans la Play Console.',
      playConsolePath: 'Play Console → Contenu de l’app → Accès à l’application',
      officialRule: 'Un écran de connexion inaccessible entraîne un rejet immédiat lors de la validation.',
    },
    'iarc-content': {
      section: 'Classification & fiche Store',
      title: 'Classification IARC, public cible et visuels Store',
      summary:
        'Complétez le questionnaire IARC, la déclaration de public cible, l’icône (512×512 px), le visuel de présentation (1024×500 px) et au moins 2 captures réelles.',
      playConsolePath: 'Play Console → Contenu de l’app → Classification et fiche principale',
      officialRule: 'Les descriptions et vidéos ne doivent pas contenir de promesses trompeuses ou de classements non vérifiés.',
    },
  },
};

export const DOCS_SECTIONS_I18N: Record<
  SupportedLanguage,
  { id: string; title: string; body: string }[]
> = {
  de: [],
  en: [
    {
      id: 'doc-onboarding',
      title: '01. Onboarding & Google / GitHub OAuth 2.0 Connection',
      body: 'Sign in with official Google OAuth 2.0 and optionally link your GitHub account. This enables linking repositories directly to your apps, entering APK co-development partnerships, and dispatching GitHub Actions workflows from a shared workspace.',
    },
    {
      id: 'doc-14-tester',
      title: '02. The 14-Tester Requirement & Pre-Submission Policy Checklist',
      body: 'Submit your app with a valid package name, Play Opt-in link, and preview video. Run the interactive Play Console pre-submission check with policy tooltips for Privacy Policy, Data Safety form, Account Deletion, and Target Audience declarations before requesting production access.',
    },
    {
      id: 'doc-reviews',
      title: '03. Approved Testers, Top Tester Gamification & Reviews',
      body: 'Only approved testers of an app can submit formal reviews. Our deterministic feedback quality engine awards Quality Points and XP based on feedback depth, device specs, and reproducible bug reports, unlocking the Top Tester badge shareable directly on LinkedIn and X.',
    },
    {
      id: 'doc-workspace',
      title: '04. Google Workspace & Shared GitHub APK Workspace',
      body: 'With explicit user confirmation, Gmail sends test kickoff emails, Drive stores app assets, Tasks tracks 14-day milestones, Forms generates feedback surveys, and Contacts invites testers. Accepted GitHub collaborations unlock a shared workspace for repo inspection, Actions workflows, and APK releases.',
    },
    {
      id: 'doc-dsgvo-api',
      title: '05. GDPR Anonymization, OpenSSL AES-256-GCM & External API',
      body: 'Exports via /api/v1/export/dsgvo pseudonymize user IDs using SHA-256 hashes, mask email addresses, and encrypt records server-side with Node.js OpenSSL (aes-256-gcm with scrypt key derivation, 12-byte IV, and GCM auth tag). External systems integrate via /api/v1/analytics and /api/v1/backups.',
    },
  ],
  es: [
    {
      id: 'doc-onboarding',
      title: '01. Inicio y conexión OAuth 2.0 con Google / GitHub',
      body: 'Inicia sesión con Google OAuth 2.0 y conecta opcionalmente tu cuenta de GitHub. Así podrás vincular repositorios a tus apps, colaborar en el desarrollo de APKs y lanzar workflows de GitHub Actions desde un espacio compartido.',
    },
    {
      id: 'doc-14-tester',
      title: '02. El requisito de 14 testers y la lista previa de políticas',
      body: 'Publica tu app con Package Name válido, enlace Opt-in de Play y vídeo de muestra. Usa el validador interactivo de Play Console con tooltips sobre política de privacidad, formulario Data Safety, eliminación de cuenta y público objetivo antes de pedir acceso a producción.',
    },
    {
      id: 'doc-reviews',
      title: '03. Testers aprobados, gamificación Top Tester y reseñas',
      body: 'Solo los testers aprobados pueden publicar reseñas formales. Nuestro motor determinista otorga puntos de calidad y XP según la profundidad del análisis, datos del dispositivo y reportes de fallos reproducibles, desbloqueando la insignia Top Tester compartible en LinkedIn y X.',
    },
    {
      id: 'doc-workspace',
      title: '04. Google Workspace y espacio compartido GitHub-APK',
      body: 'Con confirmación explícita del usuario, Gmail envía avisos de inicio, Drive guarda archivos, Tasks gestiona hitos de 14 días, Forms crea encuestas y Contacts invita testers. Las colaboraciones aceptadas en GitHub habilitan un espacio común para repositorios, Actions y releases APK.',
    },
    {
      id: 'doc-dsgvo-api',
      title: '05. Anonimización RGPD, OpenSSL AES-256-GCM y API externa',
      body: 'Las exportaciones vía /api/v1/export/dsgvo seudonomizan IDs mediante SHA-256, enmascaran correos y cifran registros en el servidor con OpenSSL (aes-256-gcm, scrypt, IV de 12 bytes y etiqueta GCM). Los sistemas externos consultan /api/v1/analytics y /api/v1/backups.',
    },
  ],
  fr: [
    {
      id: 'doc-onboarding',
      title: '01. Démarrage & connexion OAuth 2.0 Google / GitHub',
      body: 'Connectez-vous via Google OAuth 2.0 et associez votre compte GitHub si vous le souhaitez. Vous pourrez lier vos dépôts à vos apps, co-développer des APK et déclencher des workflows GitHub Actions dans un espace partagé.',
    },
    {
      id: 'doc-14-tester',
      title: '02. Exigence des 14 testeurs & liste de contrôle pré-soumission',
      body: 'Soumettez votre app avec un identifiant de package valide, le lien Opt-in Play et une vidéo de démonstration. Utilisez le validateur interactif Play Console avec infobulles sur la confidentialité, le formulaire Data Safety, la suppression de compte et le public cible.',
    },
    {
      id: 'doc-reviews',
      title: '03. Testeurs approuvés, gamification Top Testeur & avis',
      body: 'Seuls les testeurs approuvés peuvent déposer un avis formel. Notre moteur déterministe attribue des points de qualité et de l’XP selon la précision du retour, les infos appareil et les bugs reproductibles, débloquant le badge Top Testeur partageable sur LinkedIn et X.',
    },
    {
      id: 'doc-workspace',
      title: '04. Google Workspace & espace partagé GitHub-APK',
      body: 'Avec votre confirmation explicite, Gmail envoie les invitations de test, Drive héberge vos ressources, Tasks suit le cycle de 14 jours, Forms crée des questionnaires et Contacts invite vos testeurs. Les collaborations GitHub acceptées ouvrent un espace commun pour dépôts, Actions et APK.',
    },
    {
      id: 'doc-dsgvo-api',
      title: '05. Anonymisation RGPD, OpenSSL AES-256-GCM & API externe',
      body: 'Les exports /api/v1/export/dsgvo pseudonymisent les identifiants par hachage SHA-256, masquent les e-mails et chiffrent côté serveur via OpenSSL (aes-256-gcm avec scrypt, IV 12 octets et tag GCM). Les outils externes utilisent /api/v1/analytics et /api/v1/backups.',
    },
  ],
};

export const COMPLIANCE_I18N: Record<
  SupportedLanguage,
  {
    checks: Record<string, { label: string; passDetail: string; failDetail: string }>;
    tooltips: Record<string, { title: string; policyRef: string; guidance: string }>;
    policyFallback: string;
  }
> = {
  de: { checks: {}, tooltips: {}, policyFallback: 'Google Play Console Richtlinie' },
  en: {
    policyFallback: 'Google Play Console Policy',
    checks: {
      pkg: {
        label: 'Valid Android Package Name',
        passDetail: 'Format verified ({packageName})',
        failDetail: 'Expected reverse-domain format like com.studio.appname',
      },
      optin: {
        label: 'Official Play Console Opt-in Link',
        passDetail: 'Link points to play.google.com/apps/testing/',
        failDetail: 'Must start with https://play.google.com/apps/testing/',
      },
      testers: {
        label: '14-tester threshold reached',
        passDetail: '{count} of at least 14 registered testers',
        failDetail: '{count} of at least 14 registered testers',
      },
      days: {
        label: '14 consecutive testing days met',
        passDetail: '{count} of 14 consecutive active days',
        failDetail: '{count} of 14 consecutive active days',
      },
      api: {
        label: 'Target API Level ≥ 34 (Android 14/15)',
        passDetail: 'Configured Target API Level: {level}',
        failDetail: 'Configured Target API Level: {level}',
      },
      privacy: {
        label: 'HTTPS Privacy Policy provided',
        passDetail: 'Public HTTPS URL provided',
        failDetail: 'Valid HTTPS Privacy Policy URL required',
      },
      deletion: {
        label: 'Account Deletion URL (GDPR / Play Policy)',
        passDetail: 'Account deletion URL provided',
        failDetail: 'Valid HTTPS URL for account deletion requests required',
      },
      datasafety: {
        label: 'Data Safety form completed',
        passDetail: 'Data Safety declaration fully completed',
        failDetail: 'Complete the Data Safety form in Play Console',
      },
      targetaudience: {
        label: 'Target Audience & Families declaration confirmed',
        passDetail: 'Target age group and Families Policy declared',
        failDetail: 'Declare target audience (including children/families status) in Play Console',
      },
      iarc: {
        label: 'IARC content rating completed',
        passDetail: 'IARC questionnaire submitted',
        failDetail: 'Complete the IARC questionnaire in Play Console',
      },
      reviewer: {
        label: 'App access credentials for Google Review team',
        passDetail: 'Test credentials or open access documented',
        failDetail: 'Provide test credentials if any area requires sign-in',
      },
      video: {
        label: 'App preview video for testers',
        passDetail: 'Preview video linked',
        failDetail: 'Optional, significantly increases tester conversion',
      },
    },
    tooltips: {
      pkg: {
        title: 'Android Application ID (Package Name)',
        policyRef: 'Google Play Developer Program Policy · App Identity',
        guidance: 'Must be unique in reverse-domain format (e.g., com.studio.focusflow) and match applicationId in build.gradle.',
      },
      optin: {
        title: 'Closed Testing Opt-in Link',
        policyRef: 'Play Console → Testing → Closed testing → Testers',
        guidance: 'Use only the official web opt-in link (https://play.google.com/apps/testing/...) so Google Play accurately counts 14 real opted-in testers.',
      },
      testers: {
        title: '14-Tester Requirement for Personal Accounts',
        policyRef: 'Google Play Testing Requirements (Personal Accounts)',
        guidance: 'At least 14 (or 12+ on newer tiers) real testers must opt in and install via Google Play. Bots or duplicate accounts result in rejection.',
      },
      days: {
        title: '14 Consecutive Testing Days & Real Engagement',
        policyRef: 'Google Play Production Access · Continuous Testing',
        guidance: 'Testers should keep the app installed for at least 14 consecutive days, use it regularly, and submit constructive feedback before you apply for production.',
      },
      api: {
        title: 'Target API Level Requirement',
        policyRef: 'Google Play Target API Level Policy',
        guidance: 'New apps and updates must target at least Android 14 (API 34) or Android 15 (API 35) and be uploaded as a signed .aab bundle.',
      },
      privacy: {
        title: 'Privacy Policy URL',
        policyRef: 'Play Console → App content → Privacy policy',
        guidance: 'Every app requires a publicly reachable HTTPS URL without login walls detailing the controller, collected data, SDKs (e.g., Firebase, AdMob), and user rights.',
      },
      deletion: {
        title: 'Account Deletion Requirement',
        policyRef: 'Google Play Account Deletion Policy',
        guidance: 'If users can create an account in your app, both an in-app deletion path and a public web URL for account deletion are mandatory.',
      },
      datasafety: {
        title: 'Data Safety Form',
        policyRef: 'Play Console → App content → Data safety',
        guidance: 'All collected or shared data types (including third-party SDKs like Crashlytics or Analytics), encryption, and deletion practices must match your Privacy Policy.',
      },
      targetaudience: {
        title: 'Target Audience & Families Declaration',
        policyRef: 'Play Console → App content → Target audience and content',
        guidance: 'Accurately declare whether your app targets children under 13. Mixed or child-directed audiences trigger Google Play Families Policy requirements.',
      },
      iarc: {
        title: 'IARC Content Rating',
        policyRef: 'Play Console → App content → Content rating',
        guidance: 'Answer the standardized IARC questionnaire accurately regarding user-generated content, location sharing, and in-app purchases.',
      },
      reviewer: {
        title: 'App Access for Google Reviewers',
        policyRef: 'Play Console → App content → App access',
        guidance: 'Provide working demo credentials or test instructions if parts of your app are gated behind login, OAuth, or paywalls.',
      },
      video: {
        title: 'Preview Video & Store Presence',
        policyRef: 'Play Console → Main store listing',
        guidance: 'A real app demo video helps beta testers understand core flows immediately and deliver higher-quality feedback.',
      },
    },
  },
  es: {
    policyFallback: 'Política de Google Play Console',
    checks: {
      pkg: {
        label: 'Package Name de Android válido',
        passDetail: 'Formato verificado ({packageName})',
        failDetail: 'Se espera formato dominio inverso como com.studio.appname',
      },
      optin: {
        label: 'Enlace Opt-in oficial de Play Console',
        passDetail: 'El enlace apunta a play.google.com/apps/testing/',
        failDetail: 'Debe comenzar con https://play.google.com/apps/testing/',
      },
      testers: {
        label: 'Umbral de 14 testers alcanzado',
        passDetail: '{count} de al menos 14 testers registrados',
        failDetail: '{count} de al menos 14 testers registrados',
      },
      days: {
        label: '14 días consecutivos de prueba cumplidos',
        passDetail: '{count} de 14 días activos consecutivos',
        failDetail: '{count} de 14 días activos consecutivos',
      },
      api: {
        label: 'Target API Level ≥ 34 (Android 14/15)',
        passDetail: 'Target API Level configurado: {level}',
        failDetail: 'Target API Level configurado: {level}',
      },
      privacy: {
        label: 'Política de privacidad HTTPS incluida',
        passDetail: 'URL HTTPS pública proporcionada',
        failDetail: 'Se requiere una URL HTTPS válida de política de privacidad',
      },
      deletion: {
        label: 'URL de eliminación de cuenta (RGPD / Play Policy)',
        passDetail: 'URL de eliminación de cuenta incluida',
        failDetail: 'Se requiere una URL HTTPS válida para eliminación de cuenta',
      },
      datasafety: {
        label: 'Formulario Data Safety completado',
        passDetail: 'Declaración de seguridad de datos completa',
        failDetail: 'Completa el formulario Data Safety en Play Console',
      },
      targetaudience: {
        label: 'Declaración de público objetivo y familias',
        passDetail: 'Grupo de edad y política familiar declarados',
        failDetail: 'Declara el público objetivo (incluidos menores/familias) en Play Console',
      },
      iarc: {
        label: 'Clasificación de edad IARC completada',
        passDetail: 'Cuestionario IARC completado',
        failDetail: 'Completa el cuestionario IARC en Play Console',
      },
      reviewer: {
        label: 'Acceso a la app para revisores de Google',
        passDetail: 'Credenciales de prueba o acceso libre documentados',
        failDetail: 'Aporta credenciales de prueba si existen áreas protegidas',
      },
      video: {
        label: 'Vídeo de vista previa para testers',
        passDetail: 'Vídeo de vista previa vinculado',
        failDetail: 'Opcional, mejora notablemente la conversión de testers',
      },
    },
    tooltips: {
      pkg: {
        title: 'Android Application ID (Package Name)',
        policyRef: 'Google Play Developer Program Policy · Identidad',
        guidance: 'Debe ser único en formato de dominio inverso (ej. com.studio.focusflow) y coincidir exactamente con applicationId en build.gradle.',
      },
      optin: {
        title: 'Enlace Opt-in de prueba cerrada',
        policyRef: 'Play Console → Pruebas → Prueba cerrada → Testers',
        guidance: 'Usa únicamente el enlace web oficial (https://play.google.com/apps/testing/...) para que Google Play cuente los 14 testers reales.',
      },
      testers: {
        title: 'Requisito de 14 testers en cuentas personales',
        policyRef: 'Requisitos de prueba de Google Play (Cuentas personales)',
        guidance: 'Al menos 14 (o 12+) testers reales deben unirse e instalar la app desde Google Play. Los bots provocan rechazo.',
      },
      days: {
        title: '14 días consecutivos de prueba e interacción real',
        policyRef: 'Acceso a producción de Google Play · Prueba continua',
        guidance: 'Los testers deben mantener la app instalada al menos 14 días seguidos, usarla y aportar feedback constructivo antes de solicitar producción.',
      },
      api: {
        title: 'Requisito de Target API Level',
        policyRef: 'Política de nivel de API objetivo de Google Play',
        guidance: 'Las nuevas apps deben apuntar al menos a Android 14 (API 34) o Android 15 (API 35) y subirse como .aab firmado.',
      },
      privacy: {
        title: 'Política de privacidad',
        policyRef: 'Play Console → Contenido de la app → Política de privacidad',
        guidance: 'Toda app necesita una URL HTTPS pública sin inicio de sesión que detalle responsable, datos recogidos, SDKs y derechos.',
      },
      deletion: {
        title: 'Requisito de eliminación de cuenta',
        policyRef: 'Política de eliminación de cuentas de Google Play',
        guidance: 'Si la app permite crear cuentas, es obligatorio ofrecer eliminación tanto dentro de la app como mediante una URL web pública.',
      },
      datasafety: {
        title: 'Formulario de seguridad de datos (Data Safety)',
        policyRef: 'Play Console → Contenido de la app → Seguridad de los datos',
        guidance: 'Todos los datos recogidos o compartidos (incluidos SDKs como Crashlytics o Analytics) deben coincidir con la política de privacidad.',
      },
      targetaudience: {
        title: 'Declaración de público objetivo y familias',
        policyRef: 'Play Console → Contenido de la app → Público objetivo',
        guidance: 'Indica con veracidad si la app se dirige a menores de 13 años. Si es mixta o infantil aplica la Families Policy.',
      },
      iarc: {
        title: 'Clasificación IARC',
        policyRef: 'Play Console → Contenido de la app → Clasificación',
        guidance: 'Responde con precisión al cuestionario IARC sobre contenido de usuarios, ubicación y compras integradas.',
      },
      reviewer: {
        title: 'Acceso para revisores de Google',
        policyRef: 'Play Console → Contenido de la app → Acceso a la app',
        guidance: 'Aporta credenciales demo funcionales o guía paso a paso si hay pantallas tras login, OAuth o muro de pago.',
      },
      video: {
        title: 'Vídeo de vista previa y ficha',
        policyRef: 'Play Console → Ficha principal',
        guidance: 'Un vídeo demo real ayuda a los beta testers a entender la app al instante y dar mejor feedback.',
      },
    },
  },
  fr: {
    policyFallback: 'Politique Google Play Console',
    checks: {
      pkg: {
        label: 'Package Name Android valide',
        passDetail: 'Format vérifié ({packageName})',
        failDetail: 'Format domaine inversé attendu (ex. com.studio.appname)',
      },
      optin: {
        label: 'Lien Opt-in officiel Play Console',
        passDetail: 'Le lien pointe vers play.google.com/apps/testing/',
        failDetail: 'Doit commencer par https://play.google.com/apps/testing/',
      },
      testers: {
        label: 'Seuil de 14 testeurs atteint',
        passDetail: '{count} sur au moins 14 testeurs inscrits',
        failDetail: '{count} sur au moins 14 testeurs inscrits',
      },
      days: {
        label: '14 jours de test consécutifs atteints',
        passDetail: '{count} sur 14 jours actifs consécutifs',
        failDetail: '{count} sur 14 jours actifs consécutifs',
      },
      api: {
        label: 'Target API Level ≥ 34 (Android 14/15)',
        passDetail: 'Target API Level configuré : {level}',
        failDetail: 'Target API Level configuré : {level}',
      },
      privacy: {
        label: 'Politique de confidentialité HTTPS fournie',
        passDetail: 'URL HTTPS publique fournie',
        failDetail: 'URL HTTPS valide requise pour la confidentialité',
      },
      deletion: {
        label: 'URL de suppression de compte (RGPD / Play Policy)',
        passDetail: 'URL de suppression de compte fournie',
        failDetail: 'URL HTTPS valide requise pour la suppression de compte',
      },
      datasafety: {
        label: 'Formulaire Data Safety complété',
        passDetail: 'Déclaration de sécurité des données complète',
        failDetail: 'Compléter le formulaire Data Safety dans Play Console',
      },
      targetaudience: {
        label: 'Déclaration public cible & familles confirmée',
        passDetail: 'Tranche d’âge et politique familles déclarées',
        failDetail: 'Déclarer le public cible (dont enfants/familles) dans Play Console',
      },
      iarc: {
        label: 'Classification d’âge IARC complétée',
        passDetail: 'Questionnaire IARC renseigné',
        failDetail: 'Compléter le questionnaire IARC dans Play Console',
      },
      reviewer: {
        label: 'Identifiants d’accès pour l’équipe Google Review',
        passDetail: 'Accès de test ou accès libre documenté',
        failDetail: 'Fournir des identifiants de test si des écrans sont protégés',
      },
      video: {
        label: 'Vidéo de démonstration pour les testeurs',
        passDetail: 'Vidéo de démonstration liée',
        failDetail: 'Optionnel, augmente nettement l’engagement des testeurs',
      },
    },
    tooltips: {
      pkg: {
        title: 'Android Application ID (Package Name)',
        policyRef: 'Google Play Developer Program Policy · Identité',
        guidance: 'Doit être unique au format domaine inversé (ex. fr.studio.focusflow) et correspondre à applicationId dans build.gradle.',
      },
      optin: {
        title: 'Lien Opt-in de test fermé',
        policyRef: 'Play Console → Tests → Test fermé → Testeurs',
        guidance: 'Utilisez uniquement le lien web officiel (https://play.google.com/apps/testing/...) pour comptabiliser les 14 testeurs réels.',
      },
      testers: {
        title: 'Exigence des 14 testeurs pour comptes personnels',
        policyRef: 'Exigences de test Google Play (Comptes personnels)',
        guidance: 'Au moins 14 (ou 12+) vrais testeurs doivent rejoindre le test fermé et installer l’app via Google Play.',
      },
      days: {
        title: '14 jours continus & engagement réel',
        policyRef: 'Accès en production Google Play · Test continu',
        guidance: 'Les testeurs doivent garder l’app installée pendant au moins 14 jours consécutifs et soumettre des retours constructifs.',
      },
      api: {
        title: 'Exigence Target API Level',
        policyRef: 'Politique Google Play sur le niveau d’API cible',
        guidance: 'Les nouvelles apps doivent cibler au moins Android 14 (API 34) ou Android 15 (API 35) au format .aab signé.',
      },
      privacy: {
        title: 'Politique de confidentialité',
        policyRef: 'Play Console → Contenu de l’app → Confidentialité',
        guidance: 'Toute app exige une URL HTTPS publique sans connexion obligatoire détaillant données collectées, SDKs et droits utilisateurs.',
      },
      deletion: {
        title: 'Exigence de suppression de compte',
        policyRef: 'Politique Google Play sur la suppression de compte',
        guidance: 'Si l’app permet de créer un compte, la suppression doit être proposée dans l’app et via une URL publique.',
      },
      datasafety: {
        title: 'Formulaire Data Safety',
        policyRef: 'Play Console → Contenu de l’app → Sécurité des données',
        guidance: 'Toutes les données collectées ou partagées (SDKs tiers inclus) doivent correspondre à votre politique de confidentialité.',
      },
      targetaudience: {
        title: 'Déclaration Public cible & Familles',
        policyRef: 'Play Console → Contenu de l’app → Public cible',
        guidance: 'Indiquez fidèlement si l’app s’adresse aux enfants de moins de 13 ans afin de respecter la Google Play Families Policy.',
      },
      iarc: {
        title: 'Classification IARC',
        policyRef: 'Play Console → Contenu de l’app → Classification',
        guidance: 'Répondez avec exactitude au questionnaire IARC concernant les contenus générés, la localisation et les achats intégrés.',
      },
      reviewer: {
        title: 'Accès pour les examinateurs Google',
        policyRef: 'Play Console → Contenu de l’app → Accès à l’app',
        guidance: 'Fournissez des identifiants de démo fonctionnels si certaines zones exigent une connexion, OAuth ou un paiement.',
      },
      video: {
        title: 'Vidéo de démonstration & fiche Store',
        policyRef: 'Play Console → Fiche Play Store principale',
        guidance: 'Une vraie vidéo démo aide les testeurs bêta à comprendre l’app immédiatement et améliore la qualité des retours.',
      },
    },
  },
};

export const REWARDS_I18N: Record<
  SupportedLanguage,
  {
    badges: Record<string, { title: string; description: string; criteria: string }>;
    breakdown: {
      deep: string;
      detailed: string;
      basic: string;
      short: string;
      device: string;
      bug: string;
      multiSentence: string;
    };
    shareBadgeTitle: string;
    shareBadgeMilestone: string;
    shareProfileTitle: string;
    shareProfileMilestone: string;
    betaStarterFallback: string;
  }
> = {
  de: {
    badges: {},
    breakdown: {
      deep: 'Ausführliche Analyse (+45 Punkte)',
      detailed: 'Detailliertes Feedback (+30 Punkte)',
      basic: 'Grundlegendes Feedback (+15 Punkte)',
      short: 'Kurz-Feedback (+5 Punkte)',
      device: 'Geräte- & Android-OS-Angabe (+20 Punkte)',
      bug: 'Reproduzierbarer Bug-Bericht (+25 Punkte)',
      multiSentence: 'Strukturierte Mehr-Satz-Bewertung (+10 Punkte)',
    },
    shareBadgeTitle: 'PlayCircle 14 Auszeichnung: {badge}',
    shareBadgeMilestone:
      '{name} (@{handle}) hat "{badge}" erreicht ({qp} Qualitäts-Punkte · {reviews} verifizierte Reviews · {xp} XP).',
    shareProfileTitle: 'PlayCircle 14 Tester-Profil: {name}',
    shareProfileMilestone:
      '{count} Auszeichnungen freigeschaltet ({badges}) · {qp} Qualitäts-Punkte & {xp} XP im Google Play Indie-Netzwerk.',
    betaStarterFallback: 'Beta-Einsteiger',
  },
  en: {
    badges: {
      first_test_join: {
        title: 'Beta Starter',
        description: 'Joined first closed Google Play test.',
        criteria: 'At least 1 test completed or active (≥ 10 XP)',
      },
      quality_reviewer: {
        title: 'Quality Reviewer',
        description: 'Delivered constructive reviews with device and reproduction details.',
        criteria: 'At least 2 reviews written (≥ 50 XP)',
      },
      top_tester: {
        title: 'Top Tester',
        description: 'Awarded for detailed, reproducible feedback with high quality scores.',
        criteria: 'At least 150 quality feedback points and ≥ 3 verified reviews',
      },
      '14_day_pioneer': {
        title: '14-Day Pioneer',
        description: 'Reliable tester across the full 14-day Google Play cycle.',
        criteria: 'At least 100 XP from continuous test participation',
      },
      bug_hunter: {
        title: 'Bug Hunter',
        description: 'Reported critical bugs and crash details before launch.',
        criteria: 'At least 150 XP from bug analysis and feedback',
      },
      play_launch_finisher: {
        title: 'Play Launch Finisher',
        description: 'Guided an indie app successfully through the 14-tester requirement.',
        criteria: 'App submitted and community milestone reached (≥ 250 XP)',
      },
    },
    breakdown: {
      deep: 'In-depth analysis (+45 pts)',
      detailed: 'Detailed feedback (+30 pts)',
      basic: 'Standard feedback (+15 pts)',
      short: 'Brief feedback (+5 pts)',
      device: 'Device & Android OS details (+20 pts)',
      bug: 'Reproducible bug report (+25 pts)',
      multiSentence: 'Structured multi-sentence review (+10 pts)',
    },
    shareBadgeTitle: 'PlayCircle 14 Badge: {badge}',
    shareBadgeMilestone:
      '{name} (@{handle}) unlocked "{badge}" ({qp} quality points · {reviews} verified reviews · {xp} XP).',
    shareProfileTitle: 'PlayCircle 14 Tester Profile: {name}',
    shareProfileMilestone:
      '{count} badges unlocked ({badges}) · {qp} quality points & {xp} XP in the Google Play indie network.',
    betaStarterFallback: 'Beta Starter',
  },
  es: {
    badges: {
      first_test_join: {
        title: 'Iniciado Beta',
        description: 'Se unió a su primera prueba cerrada de Google Play.',
        criteria: 'Al menos 1 prueba completada o activa (≥ 10 XP)',
      },
      quality_reviewer: {
        title: 'Revisor de Calidad',
        description: 'Aportó reseñas constructivas con dispositivo y pasos de reproducción.',
        criteria: 'Al menos 2 reseñas escritas (≥ 50 XP)',
      },
      top_tester: {
        title: 'Top Tester',
        description: 'Reconocido por feedback detallado y reproducible de alta puntuación.',
        criteria: 'Al menos 150 puntos de calidad y ≥ 3 reseñas verificadas',
      },
      '14_day_pioneer': {
        title: 'Pionero 14 Días',
        description: 'Tester constante durante todo el ciclo de 14 días de Google Play.',
        criteria: 'Al menos 100 XP por participación continua',
      },
      bug_hunter: {
        title: 'Cazador de Bugs',
        description: 'Reportó fallos críticos y detalles de crashes antes del lanzamiento.',
        criteria: 'Al menos 150 XP por análisis de fallos y feedback',
      },
      play_launch_finisher: {
        title: 'Finalista Play Launch',
        description: 'Completó con éxito el proceso de 14 testers con su app indie.',
        criteria: 'App enviada e hito comunitario alcanzado (≥ 250 XP)',
      },
    },
    breakdown: {
      deep: 'Análisis profundo (+45 pts)',
      detailed: 'Feedback detallado (+30 pts)',
      basic: 'Feedback básico (+15 pts)',
      short: 'Feedback breve (+5 pts)',
      device: 'Datos de dispositivo y Android (+20 pts)',
      bug: 'Reporte de bug reproducible (+25 pts)',
      multiSentence: 'Valoración estructurada (+10 pts)',
    },
    shareBadgeTitle: 'Insignia PlayCircle 14: {badge}',
    shareBadgeMilestone:
      '{name} (@{handle}) alcanzó "{badge}" ({qp} puntos de calidad · {reviews} reseñas verificadas · {xp} XP).',
    shareProfileTitle: 'Perfil de Tester PlayCircle 14: {name}',
    shareProfileMilestone:
      '{count} insignias desbloqueadas ({badges}) · {qp} puntos de calidad y {xp} XP en la red indie de Google Play.',
    betaStarterFallback: 'Iniciado Beta',
  },
  fr: {
    badges: {
      first_test_join: {
        title: 'Débutant Bêta',
        description: 'A rejoint un premier test fermé Google Play.',
        criteria: 'Au moins 1 test terminé ou actif (≥ 10 XP)',
      },
      quality_reviewer: {
        title: 'Testeur Qualité',
        description: 'A fourni des avis constructifs avec appareil et étapes de reproduction.',
        criteria: 'Au moins 2 avis rédigés (≥ 50 XP)',
      },
      top_tester: {
        title: 'Top Testeur',
        description: 'Distingué pour des retours détaillés, reproductibles et à fort score qualité.',
        criteria: 'Au moins 150 points qualité et ≥ 3 avis vérifiés',
      },
      '14_day_pioneer': {
        title: 'Pionnier 14 Jours',
        description: 'Testeur fiable tout au long du cycle de 14 jours Google Play.',
        criteria: 'Au moins 100 XP via une participation continue',
      },
      bug_hunter: {
        title: 'Chasseur de Bugs',
        description: 'A signalé des bugs critiques et crashs avant le lancement.',
        criteria: 'Au moins 150 XP grâce à l’analyse d’anomalies',
      },
      play_launch_finisher: {
        title: 'Finaliste Play Launch',
        description: 'A mené sa propre app indie à travers l’étape des 14 testeurs.',
        criteria: 'App soumise et palier atteint (≥ 250 XP)',
      },
    },
    breakdown: {
      deep: 'Analyse approfondie (+45 pts)',
      detailed: 'Retour détaillé (+30 pts)',
      basic: 'Retour standard (+15 pts)',
      short: 'Retour court (+5 pts)',
      device: 'Infos appareil & Android (+20 pts)',
      bug: 'Rapport de bug reproductible (+25 pts)',
      multiSentence: 'Avis structuré multi-phrases (+10 pts)',
    },
    shareBadgeTitle: 'Distinction PlayCircle 14 : {badge}',
    shareBadgeMilestone:
      '{name} (@{handle}) a obtenu « {badge} » ({qp} points qualité · {reviews} avis vérifiés · {xp} XP).',
    shareProfileTitle: 'Profil Testeur PlayCircle 14 : {name}',
    shareProfileMilestone:
      '{count} distinctions débloquées ({badges}) · {qp} points qualité & {xp} XP sur le réseau indie Google Play.',
    betaStarterFallback: 'Débutant Bêta',
  },
};
