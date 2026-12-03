import type { SupportedLanguage } from './types';

export interface TranslationMessages {
  common: {
    brand: string;
    languageMenuLabel: string;
    selectLanguage: string;
    close: string;
    cancel: string;
    send: string;
    save: string;
    saving: string;
    confirmAndRun: string;
    closeDialog: string;
    signInWithGoogle: string;
    signIn: string;
    signOut: string;
    loading: string;
    all: string;
    open: string;
    loadErrorTitle: string;
    reloadPage: string;
    unexpectedError: string;
  };
  app: {
    documentTitle: string;
    metaDescription: string;
    nav: {
      feed: string;
      groups: string;
      messages: string;
      workspace: string;
      github: string;
      compliance: string;
      analytics: string;
      docs: string;
      profile: string;
      more: string;
    };
    mobileNavAria: string;
    mainNavAria: string;
    profileLoadError: string;
    signInAbortedError: string;
    workspaceSessionEndedError: string;
    signOutError: string;
    shareMilestone: string;
    shareReadyFor: string;
    postOnX: string;
    shareOnLinkedIn: string;
    oauthCardTitle: string;
    oauthCardDesc: string;
    notifsTitle: string;
    notifsNewCount: string;
    notifsSignedOut: string;
    notifsEmpty: string;
    markNotifReadAria: string;
    campaignsTitle: string;
    campaignsEmpty: string;
  };
  feed: {
    heroAlt: string;
    heroTitle: string;
    heroSubtitle: string;
    welcomeTitle: string;
    welcomeText: string;
    welcomeExplore: string;
    welcomeSubmit: string;
    welcomeDismissAria: string;
    closeForm: string;
    submitApp: string;
    composerTitle: string;
    targetTestersGoal: string;
    appNameLabel: string;
    appNamePlaceholder: string;
    packageNameLabel: string;
    packageNamePlaceholder: string;
    categoryLabel: string;
    optInLabel: string;
    optInPlaceholder: string;
    descLabel: string;
    descPlaceholder: string;
    focusLabel: string;
    focusPlaceholder: string;
    videoLabel: string;
    videoUploading: string;
    videoReady: string;
    videoSelect: string;
    githubRepoLabel: string;
    githubRepoPlaceholder: string;
    apkCollabCheckbox: string;
    publishing: string;
    publishButton: string;
    allAppsTab: string;
    forYouTab: string;
    searchPlaceholder: string;
    searchAria: string;
    emptyTitle: string;
    emptySubtitle: string;
    resetFilter: string;
    errVideoUpload: string;
    errTitleMin: string;
    errPackageInvalid: string;
    errOptInInvalid: string;
    errDescMin: string;
    errSubmitFailed: string;
  };
  circles: {
    sectionTitle: string;
    sectionSubtitle: string;
    composerTitle: string;
    bodyPlaceholder: string;
    hashtagsLabel: string;
    hashtagsPlaceholder: string;
    linkLabel: string;
    linkPlaceholder: string;
    appSelectLabel: string;
    appSelectNone: string;
    imageLabel: string;
    imageUploadBtn: string;
    imageUploading: string;
    imageReady: string;
    imageUrlPlaceholder: string;
    removeImage: string;
    trendingHashtags: string;
    fileSizeError: string;
    videoUploadBtn: string;
    videoUploading: string;
    videoReady: string;
    removeVideo: string;
    sendCircleBtn: string;
    sendingCircle: string;
    activeTagFilter: string;
    clearFilter: string;
    emptyTitle: string;
    emptySubtitle: string;
    loadMoreBtn: string;
    showingCount: string;
    areUpLabel: string;
    areDownLabel: string;
    areUpAria: string;
    areDownAria: string;
    commentsLabel: string;
    openDetailHint: string;
    backToMainBtn: string;
    detailHeading: string;
    linkedAppLabel: string;
    openAppTestBtn: string;
    openLinkBtn: string;
    commentsHeading: string;
    commentPlaceholder: string;
    commentSubmitBtn: string;
    noCommentsYet: string;
    signInToPost: string;
    signInToVote: string;
    signInToComment: string;
    errBodyMin: string;
    errInvalidImageUrl: string;
    errInvalidLinkUrl: string;
    errImageUpload: string;
    errPostFailed: string;
    errVoteFailed: string;
    errCommentMin: string;
    errCommentFailed: string;
    msgCircleSent: string;
  };
  card: {
    statusRecruiting: string;
    statusActive14d: string;
    statusCompleted: string;
    statusArchived: string;
    testingFocus: string;
    apkCollabOpen: string;
    previewVideo: string;
    progressLabel: string;
    progressTesters: string;
    upvoteAria: string;
    commentsAria: string;
    discussionCount: string;
    shareXAria: string;
    shareLinkedInAria: string;
    joining: string;
    joinTest: string;
    testCockpit: string;
  };
  detail: {
    backToFeed: string;
    openPlayOptIn: string;
    developerPrefix: string;
    messageDeveloper: string;
    requestApkCollab: string;
    joinAsTester: string;
    githubRepoLabel: string;
    openForApkCollab: string;
    openInGithubWorkspace: string;
    collabFormTitle: string;
    collabPlaceholder: string;
    sendRequest: string;
    cohortHeading: string;
    autoAssign: string;
    sendKickoffGmail: string;
    emailSubjectTemplate: string;
    emailBodyTemplate: string;
    signInForCohorts: string;
    noTestersYet: string;
    colTester: string;
    colGroup: string;
    colStatus: string;
    colActiveDays: string;
    colAction: string;
    defaultGroup: string;
    approveTester: string;
    logDay: string;
    reviewsHeading: string;
    approvedPrompt: string;
    starsAria: string;
    devicePlaceholder: string;
    feedbackPlaceholder: string;
    bugPlaceholder: string;
    liveQualityTitle: string;
    publishReview: string;
    onlyApprovedNote: string;
    noReviewsYet: string;
    bugReportPrefix: string;
    commentsHeading: string;
    commentPlaceholder: string;
    msgRegistered: string;
    errJoinFailed: string;
    errNoCandidates: string;
    msgAssigned: string;
    errAssignFailed: string;
    msgApproved: string;
    errApproveFailed: string;
    msgDayLogged: string;
    errLogDayFailed: string;
    errReviewMin: string;
    msgReviewSaved: string;
    errReviewFailed: string;
    errCollabMin: string;
    msgCollabSent: string;
    errCollabFailed: string;
    errCommentFailed: string;
    gaugeTitle: string;
    gaugeTargetReached: string;
    gaugeRemaining: string;
    gaugeActiveApproved: string;
    gaugePending: string;
    gaugeRemainingSlots: string;
    gaugeCompletedDays: string;
    gaugeOfTarget: string;
    gaugeAriaLabel: string;
  };
  compliance: {
    tabCompliance: string;
    tabDocs: string;
    coverAlt: string;
    heroTitle: string;
    heroSubtitle: string;
    validatorTitle: string;
    criteriaMet: string;
    readyLabel: string;
    checkRequiredLabel: string;
    pkgLabel: string;
    optInLabel: string;
    privacyLabel: string;
    privacyPlaceholder: string;
    deletionLabel: string;
    deletionPlaceholder: string;
    targetApiLabel: string;
    activeTestersLabel: string;
    consecutiveDaysLabel: string;
    dataSafetyCheck: string;
    targetAudienceCheck: string;
    iarcCheck: string;
    reviewerCheck: string;
    demoVideoCheck: string;
    policyButton: string;
    policyButtonAria: string;
    severityBlocker: string;
    severityRecommended: string;
    guidelinesHeading: string;
    ruleLabel: string;
    docsHeading: string;
    docsSubtitle: string;
    restRefHeading: string;
    colMethodPath: string;
    colAuth: string;
    colFunction: string;
    authPublic: string;
    authBearer: string;
    authPassphrase: string;
    authAdmin: string;
    fnHealth: string;
    fnAnalytics: string;
    fnExport: string;
    fnDecrypt: string;
    fnBackups: string;
  };
  profile: {
    createTitle: string;
    createSubtitle: string;
    topTesterBadge: string;
    rolePrefix: string;
    metricXp: string;
    metricQp: string;
    metricAvg: string;
    metricTests: string;
    metricReviews: string;
    metricApps: string;
    labelDisplayName: string;
    labelHandle: string;
    labelAvatar: string;
    labelDevId: string;
    placeholderDevId: string;
    labelPlayUrl: string;
    labelDevice: string;
    placeholderDevice: string;
    labelAndroid: string;
    placeholderAndroid: string;
    labelBio: string;
    placeholderBio: string;
    labelInterests: string;
    saveProfile: string;
    saveSuccess: string;
    saveFailed: string;
    rewardsEmblemAlt: string;
    rewardsTitle: string;
    rewardsProgress: string;
    shareAllAchievements: string;
    shareReadyTitle: string;
    profileAndBadgesLabel: string;
    postOnX: string;
    shareOnLinkedIn: string;
    unlocked: string;
    shareBadge: string;
    directoryTitle: string;
    exportCsv: string;
    filterSearchPlaceholder: string;
    filterOsPlaceholder: string;
    filterMinXpPlaceholder: string;
    colMember: string;
    colDeviceOs: string;
    colInterests: string;
    colXp: string;
    colContact: string;
    noTestersFound: string;
    chatButton: string;
  };
  github: {
    title: string;
    subtitle: string;
    checkStatus: string;
    disconnect: string;
    connectButton: string;
    connectedAs: string;
    reposLoaded: string;
    openProfile: string;
    setupTitle: string;
    setupDesc: string;
    activeCallback: string;
    oauthReadyPrefix: string;
    oauthReadyButton: string;
    oauthReadySuffix: string;
    signInTitle: string;
    signInSubtitle: string;
    linkFormTitle: string;
    noAppsYet: string;
    ownAppLabel: string;
    selectFromReposLabel: string;
    selectRepoPlaceholder: string;
    repoPrivate: string;
    repoPublic: string;
    repoInputLabel: string;
    repoPlaceholder: string;
    collabOpenCheckbox: string;
    linkRepoButton: string;
    requestFormTitle: string;
    noOtherApps: string;
    targetAppLabel: string;
    proposalLabel: string;
    proposalPlaceholder: string;
    sending: string;
    requestCollabButton: string;
    workspacesHeading: string;
    noWorkspaces: string;
    requestFrom: string;
    ownerLabel: string;
    accept: string;
    decline: string;
    openWorkspace: string;
    sharedWorkspaceHeading: string;
    openRepoOnGithub: string;
    ownerCanLinkRepo: string;
    linkedRepoConnectPrompt: string;
    connectGithubShort: string;
    loadingRepoDetails: string;
    statBranch: string;
    statLanguage: string;
    statOpenIssues: string;
    statLinkedWorkflows: string;
    workflowsHeading: string;
    noWorkflows: string;
    workflowStatus: string;
    workflowLinked: string;
    workflowLink: string;
    triggerWorkflow: string;
    releasesHeading: string;
    releaseArtifactsTitle: string;
    noReleases: string;
    recentRunsTitle: string;
    noRuns: string;
    sharedNotesLabel: string;
    sharedNotesPlaceholder: string;
    saveNotes: string;
    taskBoardHeading: string;
    taskTitlePlaceholder: string;
    taskWorkflowPlaceholder: string;
    addTaskButton: string;
    statusTodo: string;
    statusInProgress: string;
    statusDone: string;
    confirmDispatchTitle: string;
    confirmDispatchDesc: string;
    confirmDispatchButton: string;
    msgConnected: string;
    msgDisconnected: string;
    msgRepoLinked: string;
    msgCollabSent: string;
    msgAccepted: string;
    msgDeclined: string;
    msgWorkflowRemoved: string;
    msgWorkflowAdded: string;
    msgNotesSaved: string;
    msgWorkflowDispatched: string;
    errCheckFailed: string;
    errSyncFailed: string;
    errOAuthCancelled: string;
    errRepoDetails: string;
    errOAuthStart: string;
    errDisconnect: string;
    errRepoFormat: string;
    errLinkFailed: string;
    errSelectApp: string;
    errMsgMin: string;
    errSendFailed: string;
    errRespondFailed: string;
    errWorkflowLink: string;
    errNotesFailed: string;
    errTaskFailed: string;
    errDispatchFailed: string;
    patTitle: string;
    patDesc: string;
    patInputLabel: string;
    patInputPlaceholder: string;
    patShow: string;
    patHide: string;
    patConnectBtn: string;
    patConnecting: string;
    patSecurityNote: string;
    authMethodOAuth: string;
    authMethodPat: string;
    errPatEmpty: string;
    errPatConnectFailed: string;
    msgPatConnected: string;
  };
  groups: {
    tabGroups: string;
    tabDm: string;
    createGroupButton: string;
    newGroupTitle: string;
    groupNamePlaceholder: string;
    groupDescPlaceholder: string;
    privateCheckbox: string;
    saveGroupButton: string;
    availableGroups: string;
    noGroups: string;
    membersCount: string;
    privateLabel: string;
    publicLabel: string;
    openChat: string;
    joinAndOpen: string;
    groupChatTitle: string;
    selectGroupPrompt: string;
    noGroupMessages: string;
    groupMsgPlaceholder: string;
    activeChats: string;
    signInPrompt: string;
    noDmYet: string;
    communityMembers: string;
    privateChatWith: string;
    privateChatArea: string;
    selectConvPrompt: string;
    dmPlaceholder: string;
    errNameMin: string;
    errCreateFailed: string;
    errJoinFailed: string;
    errSendMsgFailed: string;
    errOpenChatFailed: string;
    errDmFailed: string;
  };
  workspace: {
    introTitle: string;
    introSubtitle: string;
    signInAndConnect: string;
    hubTitle: string;
    connectedSummary: string;
    gmailTitle: string;
    checkInbox: string;
    emailToPlaceholder: string;
    emailSubjectPlaceholder: string;
    emailBodyPlaceholder: string;
    sendEmailConfirmBtn: string;
    noSubject: string;
    confirmEmailTitle: string;
    confirmEmailDesc: string;
    detailTo: string;
    detailSubject: string;
    gmailSentMsg: string;
    gmailLoadedMsg: string;
    driveTitle: string;
    loadFiles: string;
    driveFileAria: string;
    uploadButton: string;
    confirmDriveTitle: string;
    confirmDriveDesc: string;
    detailFile: string;
    detailSize: string;
    driveLoadedMsg: string;
    driveUploadedMsg: string;
    contactsTitle: string;
    fetchContacts: string;
    contactsEmpty: string;
    useForEmail: string;
    contactsLoadedMsg: string;
    tasksTitle: string;
    loadTasks: string;
    defaultTaskTitle: string;
    confirmTaskTitle: string;
    confirmTaskDesc: string;
    detailTask: string;
    createTaskBtn: string;
    tasksLoadedMsg: string;
    taskCreatedMsg: string;
    taskNotes: string;
    formsTitle: string;
    defaultAppOption: string;
    createFormBtn: string;
    confirmFormTitle: string;
    confirmFormDesc: string;
    formCreatedMsg: string;
    openForm: string;
    responsesReceived: string;
    refreshResponses: string;
    errApiFailed: string;
  };
  analytics: {
    title: string;
    subtitle: string;
    activeLabel: string;
    inactiveLabel: string;
    kpiApps: string;
    kpiUsers: string;
    kpiSlots: string;
    kpiGoalReached: string;
    chartTitle: string;
    chartEmpty: string;
    dsgvoTitle: string;
    exportFormatLabel: string;
    formatEncryptedJson: string;
    formatAnonymizedJson: string;
    formatAnonymizedCsv: string;
    passphraseLabel: string;
    passphrasePlaceholder: string;
    generateReportBtn: string;
    downloadFileBtn: string;
    verifyDecryptBtn: string;
    decryptedVerifiedLabel: string;
    backupsTitle: string;
    createSnapshotBtn: string;
    noBackups: string;
    downloadBackup: string;
    rbacTitle: string;
    rbacRoleAria: string;
    saveRbacBtn: string;
    adminOnlyRbac: string;
    errorsTitle: string;
    apiRequests: string;
    errSourcePlaceholder: string;
    sevInfo: string;
    sevWarning: string;
    sevCritical: string;
    errMsgPlaceholder: string;
    logErrorBtn: string;
    noOpenErrors: string;
    markResolvedBtn: string;
    msgRbacSaved: string;
    errAdminOnlyRbac: string;
    errRbacSaveFailed: string;
    msgExportEncrypted: string;
    msgExportCsv: string;
    msgExportJson: string;
    errExportFailed: string;
    errDecryptFailed: string;
    msgBackupCreated: string;
    errBackupFailed: string;
    msgErrorLogged: string;
    errErrorLogFailed: string;
  };
}

export const TRANSLATIONS: Record<SupportedLanguage, TranslationMessages> = {
  de: {
    common: {
      brand: 'PlayCircle 14',
      languageMenuLabel: 'Sprache wählen',
      selectLanguage: 'Website-Sprache',
      close: 'Schließen',
      cancel: 'Abbrechen',
      send: 'Senden',
      save: 'Speichern',
      saving: 'Speichert...',
      confirmAndRun: 'Bestätigen & Ausführen',
      closeDialog: 'Dialog schließen',
      signInWithGoogle: 'Mit Google anmelden',
      signIn: 'Login',
      signOut: 'Abmelden',
      loading: 'Lädt...',
      all: 'Alle',
      open: 'Öffnen',
      loadErrorTitle: 'Systemfehler abgefangen',
      reloadPage: 'Neu laden',
      unexpectedError: 'Ein unerwarteter Anwendungsfehler ist aufgetreten.',
    },
    app: {
      documentTitle: 'PlayCircle 14 — Indie Google Play Test-Netzwerk & Circles',
      metaDescription:
        'PlayCircle 14 verbindet Indie-Android-Entwickler mit verifizierten Beta-Testern für die Google Play 14-Tester-Hürde – inklusive Circles-Feed, ARE-UP/ARE-Down-Feedback, GitHub OAuth & PAT APK-Workspaces.',
      nav: {
        feed: 'Feed',
        groups: 'Gruppen',
        messages: 'Nachrichten',
        workspace: 'Workspace',
        github: 'GitHub & APK',
        compliance: 'Play-Regeln',
        analytics: 'Analytics & DSGVO',
        docs: 'Dokumentation',
        profile: 'Profil',
        more: 'Mehr',
      },
      mobileNavAria: 'Mobile Navigation',
      mainNavAria: 'Hauptnavigation',
      profileLoadError: 'Profil konnte nicht geladen werden.',
      signInAbortedError: 'Google-Anmeldung wurde abgebrochen oder blockiert.',
      workspaceSessionEndedError: 'Die Workspace-Sitzung wurde beendet. Melde dich erneut an, um fortzufahren.',
      signOutError: 'Die Abmeldung ist fehlgeschlagen.',
      shareMilestone: '{count}/{target} Tester im geschlossenen Google Play Test!',
      shareReadyFor: 'Teilen bereit für',
      postOnX: 'Auf X posten',
      shareOnLinkedIn: 'Auf LinkedIn teilen',
      oauthCardTitle: 'OAuth 2.0 Konto verbinden',
      oauthCardDesc:
        'Melde dich über Google an, um Apps einzureichen, als Tester beizutreten, Reviews zu schreiben und Google Workspace zu nutzen.',
      notifsTitle: 'Echtzeit-Benachrichtigungen',
      notifsNewCount: '{count} neu',
      notifsSignedOut:
        'Nach Anmeldung erscheinen hier neue Testanfragen, Freigaben und Systemereignisse in Echtzeit.',
      notifsEmpty: 'Keine neuen Benachrichtigungen.',
      markNotifReadAria: 'Benachrichtigung {title} als gelesen markieren',
      campaignsTitle: 'Laufende Test-Kampagnen',
      campaignsEmpty: 'Noch keine aktiven Kampagnen.',
    },
    feed: {
      heroAlt: 'PlayCircle 14 Entwickler-Testnetzwerk',
      heroTitle: 'Echte Indie-Tester für deinen Google Play Launch',
      heroSubtitle:
        'Meistere die 14-Tester-Hürde durch verifiziertes Feedback, automatische Kohorten-Zuweisung und Play-Compliance.',
      welcomeTitle: 'Neu bei PlayCircle?',
      welcomeText: 'Entdecke Indie-Apps im Community-Feed, teile Updates oder stelle dein Projekt vor.',
      welcomeExplore: 'Apps entdecken',
      welcomeSubmit: 'Projekt zum Testen vorstellen',
      welcomeDismissAria: 'Willkommenshinweis ausblenden',
      closeForm: 'Formular schließen',
      submitApp: 'App einreichen',
      composerTitle: 'Neue App für den 14-Tage Play-Test vorstellen',
      targetTestersGoal: 'Ziel: 14 verifizierte Tester',
      appNameLabel: 'App-Name',
      appNamePlaceholder: 'z. B. FocusFlow Timer',
      packageNameLabel: 'Android Package Name',
      packageNamePlaceholder: 'com.indie.focusflow',
      categoryLabel: 'Google Play Kategorie',
      optInLabel: 'Play Console Opt-in-URL',
      optInPlaceholder: 'https://play.google.com/apps/testing/com.indie.focusflow',
      descLabel: 'Beschreibung & Mehrwert für Tester',
      descPlaceholder:
        'Was macht deine App und welches Feedback hilft dir vor dem Produktions-Release?',
      focusLabel: 'Testfokus (optional)',
      focusPlaceholder: 'z. B. Offline-Sync, Dark Mode, Login-Flow',
      videoLabel: 'Vorschauvideo hochladen (.mp4, .webm, .mov)',
      videoUploading: 'Lädt hoch...',
      videoReady: 'Video bereit',
      videoSelect: 'Video auswählen',
      githubRepoLabel: 'GitHub Repository (optional, owner/repo)',
      githubRepoPlaceholder: 'z. B. indie-studio/focusflow-android',
      apkCollabCheckbox: 'Offen für gemeinsame APK-Entwicklung (GitHub-Workspace)',
      publishing: 'Wird veröffentlicht...',
      publishButton: 'App im Netzwerk veröffentlichen',
      allAppsTab: 'Alle Apps',
      forYouTab: 'Für dich (Interessen)',
      searchPlaceholder: 'App, Package-ID oder Kategorie...',
      searchAria: 'Apps durchsuchen',
      emptyTitle: 'Keine Apps in dieser Auswahl gefunden.',
      emptySubtitle:
        'Reiche deine erste Android-App ein oder wechsle den Play-Store-Kategoriefilter.',
      resetFilter: 'Filter zurücksetzen',
      errVideoUpload: 'Video-Upload fehlgeschlagen.',
      errTitleMin: 'App-Titel muss mindestens 2 Zeichen lang sein.',
      errPackageInvalid: 'Ungültiger Package Name (z. B. com.indie.myapp).',
      errOptInInvalid: 'Bitte einen gültigen Google Play Opt-in-Link angeben.',
      errDescMin: 'Beschreibung muss mindestens 10 Zeichen lang sein.',
      errSubmitFailed: 'App konnte nicht eingereicht werden.',
    },
    circles: {
      sectionTitle: 'Circles — Community-Stream',
      sectionSubtitle:
        'Teile kurze Updates mit optionalen #Hashtags, Bild, Link oder verknüpfter Play-App. Maximal 10 neueste Circles direkt sichtbar.',
      composerTitle: 'Neuen Circle senden',
      bodyPlaceholder:
        'Teile ein Update, einen Release-Meilenstein oder eine Testfrage (optional mit #Hashtag)...',
      hashtagsLabel: 'Hashtags (optional)',
      hashtagsPlaceholder: '#indiedev #googleplay #android',
      linkLabel: 'Link (optional, https://...)',
      linkPlaceholder: 'https://deine-app.de/changelog',
      appSelectLabel: 'Eigene App verknüpfen (optional)',
      appSelectNone: 'Keine App auswählen',
      imageLabel: 'Bild oder Video (optional, max 5MB)',
      imageUploadBtn: 'Bild/Video hochladen',
      imageUploading: 'Mediendatei hochladen...',
      imageReady: 'Mediendatei angehängt',
      imageUrlPlaceholder: 'Oder sichere Bild-/Video-URL (https://...)',
      removeImage: 'Datei entfernen',
      trendingHashtags: 'Trending Hashtags (24h)',
      fileSizeError: 'Maximale Dateigröße beträgt 5MB.',
      videoUploadBtn: 'Video hochladen',
      videoUploading: 'Video hochladen...',
      videoReady: 'Video angehängt',
      removeVideo: 'Video entfernen',
      sendCircleBtn: 'Neuen Circle senden',
      sendingCircle: 'Sendet Circle...',
      activeTagFilter: 'Aktiver Hashtag-Filter:',
      clearFilter: 'Filter aufheben',
      emptyTitle: 'Noch keine Circles vorhanden.',
      emptySubtitle: 'Sende den ersten Circle über das Formular oben.',
      loadMoreBtn: 'Weitere Nachrichten laden',
      showingCount: '{shown} neueste Circles angezeigt',
      areUpLabel: 'ARE-UP',
      areDownLabel: 'ARE-Down',
      areUpAria: 'ARE-UP (gut) für {author}',
      areDownAria: 'ARE-Down (schlecht) für {author}',
      commentsLabel: '{count} Kommentare',
      openDetailHint: 'Circle öffnen',
      backToMainBtn: 'Zurück zur Hauptseite',
      detailHeading: 'Circle-Detailansicht',
      linkedAppLabel: 'Verknüpfte App:',
      openAppTestBtn: 'App-Test-Cockpit öffnen',
      openLinkBtn: 'Link öffnen',
      commentsHeading: 'Kommentare ({count})',
      commentPlaceholder: 'Kommentar zu diesem Circle schreiben...',
      commentSubmitBtn: 'Kommentar senden',
      noCommentsYet: 'Noch keine Kommentare zu diesem Circle.',
      signInToPost: 'Melde dich mit Google an, um einen neuen Circle zu senden.',
      signInToVote: 'Melde dich an, um mit ARE-UP oder ARE-Down zu bewerten.',
      signInToComment: 'Melde dich mit Google an, um zu kommentieren.',
      errBodyMin: 'Bitte gib einen Text für deinen Circle ein.',
      errInvalidImageUrl: 'Bitte gib eine gültige Bild-URL (https://... oder hochgeladenes Bild) an.',
      errInvalidLinkUrl: 'Bitte gib eine gültige URL (http:// oder https://) an.',
      errImageUpload: 'Bild-Upload fehlgeschlagen.',
      errPostFailed: 'Circle konnte nicht gesendet werden.',
      errVoteFailed: 'Bewertung konnte nicht gespeichert werden.',
      errCommentMin: 'Bitte gib einen Kommentartext ein.',
      errCommentFailed: 'Kommentar konnte nicht gesendet werden.',
      msgCircleSent: 'Dein neuer Circle wurde veröffentlicht.',
    },
    card: {
      statusRecruiting: 'Tester gesucht',
      statusActive14d: '14-Tage-Test aktiv',
      statusCompleted: '14 Tage abgeschlossen',
      statusArchived: 'Archiviert',
      testingFocus: 'Testfokus:',
      apkCollabOpen: 'APK-Mitarbeit offen',
      previewVideo: 'App-Vorschauvideo',
      progressLabel: '14-Tester Play-Fortschritt',
      progressTesters: '{count} / {target} Tester ({pct}%)',
      upvoteAria: 'Qualitätsbewertung für {title}',
      commentsAria: 'Kommentare und Reviews für {title}',
      discussionCount: '{count} Diskussion',
      shareXAria: '{title} auf X teilen',
      shareLinkedInAria: '{title} auf LinkedIn teilen',
      joining: 'Wird angemeldet...',
      joinTest: 'Für Test anmelden',
      testCockpit: 'Test-Cockpit',
    },
    detail: {
      backToFeed: 'Zurück zum Feed',
      openPlayOptIn: 'Play Opt-in öffnen',
      developerPrefix: 'Entwickler:',
      messageDeveloper: 'Entwickler schreiben',
      requestApkCollab: 'APK-Mitarbeit anfragen',
      joinAsTester: 'Als Tester anmelden',
      githubRepoLabel: 'GitHub Repository:',
      openForApkCollab: '· Offen für APK-Kollaboration',
      openInGithubWorkspace: 'Im GitHub-Workspace öffnen',
      collabFormTitle: 'Gemeinsame APK-Entwicklung für „{title}“ anfragen',
      collabPlaceholder:
        'Beschreibe kurz, wie du am APK, Code oder GitHub Actions Workflow mitarbeiten möchtest...',
      sendRequest: 'Anfrage absenden',
      cohortHeading: 'Tester-Kohorten & 14-Tage-Tracking ({count} / {target})',
      autoAssign: 'Auto-Zuweisung ({count} Treffer)',
      sendKickoffGmail: 'Teststart per Gmail senden',
      emailSubjectTemplate: 'Teststart: {title} ({pkg})',
      emailBodyTemplate:
        'Hallo Beta-Tester,\n\nder geschlossene 14-Tage-Test für "{title}" startet jetzt.\nPlay Opt-in-Link: {url}\nTestfokus: {focus}\n\nVielen Dank für dein konstruktives Feedback!',
      signInForCohorts:
        'Melde dich mit Google an, um registrierte Tester-Kohorten einzusehen oder beizutreten.',
      noTestersYet:
        'Noch keine Tester registriert. Nutze die automatische Zuweisung oder lade Beta-Tester ein.',
      colTester: 'Tester',
      colGroup: 'Gruppe',
      colStatus: 'Status',
      colActiveDays: 'Aktive Tage',
      colAction: 'Aktion',
      defaultGroup: 'Standard',
      approveTester: 'Zulassen',
      logDay: '+1 Testtag',
      reviewsHeading: 'Verifizierte Tester-Reviews ({count})',
      approvedPrompt: 'Du bist zugelassener Tester – hinterlege dein konstruktives Review',
      starsAria: '{count} Sterne',
      devicePlaceholder: 'Testgerät & OS (z. B. Pixel 8 · Android 15)',
      feedbackPlaceholder:
        'Konstruktives Feedback zu Onboarding, UI, Performance und Play-Compliance...',
      bugPlaceholder:
        'Optional: Gefundene Fehler / Crash-Reproduktion (wird auch im Fehler-Log erfasst)',
      liveQualityTitle: 'Live-Feedback-Qualitätsbewertung (Top Tester Ziel)',
      publishReview: 'Review veröffentlichen',
      onlyApprovedNote:
        'Nur zugelassene Tester dieser App können formelle Reviews abgeben (durch Firestore-Sicherheitsregeln geschützt).',
      noReviewsYet: 'Noch keine Tester-Reviews vorhanden.',
      bugReportPrefix: 'Fehlermeldung:',
      commentsHeading: 'Community-Kommentare ({count})',
      commentPlaceholder: 'Frage oder Hinweis zur App schreiben...',
      msgRegistered:
        'Test-Anfrage über OAuth 2.0 registriert. Nach Freigabe kannst du Reviews schreiben.',
      errJoinFailed: 'Anmeldung fehlgeschlagen.',
      errNoCandidates: 'Keine weiteren passenden Tester in der Datenbank gefunden.',
      msgAssigned: '{count} Tester automatisch nach Interessen & Geräteprofil zugewiesen.',
      errAssignFailed: 'Zuweisung fehlgeschlagen.',
      msgApproved: '{name} wurde zugelassen.',
      errApproveFailed: 'Freigabe fehlgeschlagen.',
      msgDayLogged: 'Testtag {days}/14 protokolliert.',
      errLogDayFailed: 'Protokollierung fehlgeschlagen.',
      errReviewMin: 'Bitte schreibe mindestens 10 Zeichen konstruktives Feedback.',
      msgReviewSaved:
        'Konstruktives Review gespeichert: +{qp} Qualitäts-Punkte & +{xp} XP für dein Top-Tester-Ranking.',
      errReviewFailed: 'Review konnte nicht gespeichert werden.',
      errCollabMin: 'Bitte gib mindestens 5 Zeichen für deine APK-Mitarbeitsanfrage ein.',
      msgCollabSent:
        'APK-Mitarbeitsanfrage an {owner} gesendet. Bei Annahme wird der gemeinsame GitHub-Workspace freigeschaltet.',
      errCollabFailed: 'Anfrage fehlgeschlagen.',
      errCommentFailed: 'Kommentar fehlgeschlagen.',
      gaugeTitle: '14-Tester-Ziel (Closed Testing)',
      gaugeTargetReached: 'Ziel erreicht – bereit für das 14-Tage-Tracking',
      gaugeRemaining: 'Noch {count} Tester bis zum Ziel',
      gaugeActiveApproved: 'Aktiv & zugelassen',
      gaugePending: 'Wartend',
      gaugeRemainingSlots: 'Offene Plätze',
      gaugeCompletedDays: '{count} Tester haben 14 Tage abgeschlossen',
      gaugeOfTarget: '{percent}% des {target}-Tester-Ziels erreicht',
      gaugeAriaLabel: 'Tester-Fortschrittsanzeige: {current} von {target} Testern ({percent}%)',
    },
    compliance: {
      tabCompliance: 'Play-Richtlinien & Validator',
      tabDocs: 'Dokumentation & API',
      coverAlt: 'Google Play Store Einreichungsrichtlinien',
      heroTitle: 'Offizielle Google Play Regelkonformität',
      heroSubtitle:
        'Verifizierte Voraussetzungen für den geschlossenen 14-Tage-Test und den erfolgreichen Produktions-Antrag in der Google Play Console.',
      validatorTitle: 'Interaktiver Play-Console-Vorabcheck',
      criteriaMet: '{passed} / {total} Kriterien erfüllt · {status}',
      readyLabel: 'Freigabe-bereit',
      checkRequiredLabel: 'Pflichtfelder prüfen',
      pkgLabel: 'Android Package Name',
      optInLabel: 'Play Opt-in-URL',
      privacyLabel: 'Datenschutzerklärung (HTTPS)',
      privacyPlaceholder: 'https://deinedomain.de/datenschutz',
      deletionLabel: 'Kontolöschungs-URL (HTTPS)',
      deletionPlaceholder: 'https://deinedomain.de/konto-loeschen',
      targetApiLabel: 'Target API Level',
      activeTestersLabel: 'Aktive Tester',
      consecutiveDaysLabel: 'Testtage in Folge',
      dataSafetyCheck: 'Data-Safety-Formular',
      targetAudienceCheck: 'Zielgruppen- & Familien-Deklaration',
      iarcCheck: 'IARC-Altersfreigabe',
      reviewerCheck: 'App-Zugriff für Google Reviewer',
      demoVideoCheck: 'Vorschauvideo vorhanden',
      policyButton: 'Richtlinie',
      policyButtonAria: 'Play-Richtlinie für {label} anzeigen',
      severityBlocker: 'Pflicht',
      severityRecommended: 'Empfohlen',
      guidelinesHeading: 'Bestätigte Google Play Einreichungsinformationen',
      ruleLabel: 'Richtlinie:',
      docsHeading: 'Plattform-Dokumentation & Benutzerführung',
      docsSubtitle:
        'Vollständige Anleitung für Entwickler, Beta-Tester, Administratoren und externe API-Consumer.',
      restRefHeading: 'REST API Schnittstellen-Referenz',
      colMethodPath: 'Methode & Pfad',
      colAuth: 'Auth',
      colFunction: 'Funktion',
      authPublic: 'Öffentlich',
      authBearer: 'Bearer Key',
      authPassphrase: 'Passphrase',
      authAdmin: 'Admin/Session',
      fnHealth: 'Systemstatus & OpenSSL AES-256-GCM Verifizierung',
      fnAnalytics: 'Externe Analyse-Metriken & Export-Statistiken',
      fnExport: 'DSGVO-Anonymisierung & OpenSSL AES-256-GCM Export',
      fnDecrypt: 'Entschlüsselung & Verifizierung eines AES-256-GCM Bundles',
      fnBackups: 'Automatisierte AES-256-GCM Backups auflisten & erzeugen',
    },
    profile: {
      createTitle: 'Entwickler- & Tester-Profil erstellen',
      createSubtitle:
        'Verknüpfe dein Google-Konto, um dein Play-Developer-Profil vorzustellen, Auszeichnungen zu sammeln und als verifizierter Beta-Tester gefunden zu werden.',
      topTesterBadge: 'Top Tester',
      rolePrefix: 'Rolle:',
      metricXp: 'XP',
      metricQp: 'Qualitätspunkte',
      metricAvg: 'Feedback-Ø',
      metricTests: 'Tests',
      metricReviews: 'Reviews',
      metricApps: 'Apps',
      labelDisplayName: 'Anzeigename',
      labelHandle: 'Handle',
      labelAvatar: 'Avatar Bild-URL (optional)',
      labelDevId: 'Google Play Entwickler-ID (freiwillig)',
      placeholderDevId: 'z. B. Dev-ID 689123456',
      labelPlayUrl: 'Play Store Entwicklerseite (freiwillig)',
      labelDevice: 'Testgerät',
      placeholderDevice: 'z. B. Pixel 8',
      labelAndroid: 'Android-Version',
      placeholderAndroid: 'z. B. Android 15',
      labelBio: 'Kurze Vorstellung (Bio & freiwillige Angaben)',
      placeholderBio: 'Welche Apps entwickelst du oder worauf achtest du beim Testen?',
      labelInterests: 'Test-Interessen für automatische Kohorten-Zuweisung (max. 10)',
      saveProfile: 'Profil speichern',
      saveSuccess: 'Entwickler- & Testerprofil erfolgreich aktualisiert.',
      saveFailed: 'Speichern fehlgeschlagen.',
      rewardsEmblemAlt: '14-Tage Tester Emblem',
      rewardsTitle: 'Auszeichnungen, Top-Tester-Status & Social Sharing',
      rewardsProgress: 'Top Tester: {qp}/150 Qualitätspunkte · {reviews}/3 verifizierte Reviews',
      shareAllAchievements: 'Erfolge auf X / LinkedIn teilen',
      shareReadyTitle: 'Teilen bereit: {label}',
      profileAndBadgesLabel: 'Tester-Profil & Auszeichnungen',
      postOnX: 'Auf X (Twitter) posten',
      shareOnLinkedIn: 'Auf LinkedIn teilen',
      unlocked: 'Freigeschaltet',
      shareBadge: 'Auszeichnung teilen',
      directoryTitle: 'Tester-Verzeichnis für zukünftige Betaprogramme ({count})',
      exportCsv: 'DSGVO-CSV exportieren',
      filterSearchPlaceholder: 'Name, Handle oder Gerät...',
      filterOsPlaceholder: 'OS Filter (z. B. Android 15)',
      filterMinXpPlaceholder: 'Min. XP',
      colMember: 'Mitglied',
      colDeviceOs: 'Gerät / OS',
      colInterests: 'Interessen',
      colXp: 'XP',
      colContact: 'Kontakt',
      noTestersFound: 'Keine passenden Testerprofile gefunden.',
      chatButton: 'Chat',
    },
    github: {
      title: 'GitHub OAuth 2.0, Repositories & APK-Kollaboration',
      subtitle:
        'Verbinde dein GitHub-Konto, verknüpfe App-Repositories und arbeite nach Freigabe gemeinsam an APKs, Releases und GitHub Actions Workflows.',
      checkStatus: 'Status prüfen',
      disconnect: 'GitHub trennen',
      connectButton: 'Mit GitHub anmelden',
      connectedAs: 'Verbunden als @{login}',
      reposLoaded: '{count} Repositories geladen · Profil wird automatisch mit deinem Netzwerk-Konto synchronisiert',
      openProfile: 'GitHub Profil öffnen',
      setupTitle: 'GitHub OAuth App Einrichtung erforderlich (GITHUB_CLIENT_ID & GITHUB_CLIENT_SECRET)',
      setupDesc:
        'Lege unter GitHub Developer Settings eine OAuth App an, hinterlege beide Variablen in den App-Secrets und trage exakt eine der folgenden Authorization Callback URLs ein:',
      activeCallback: 'Aktiv:',
      oauthReadyPrefix: 'GitHub OAuth 2.0 ist bereit. Klicke auf',
      oauthReadyButton: 'Mit GitHub anmelden',
      oauthReadySuffix: ', um deine Repositories und GitHub Actions Workflows sicher zu verbinden.',
      signInTitle: 'Google-Konto für APK-Kollaborationen verbinden',
      signInSubtitle:
        'Melde dich im Netzwerk an, um Repositories mit deinen Apps zu verknüpfen, APK-Mitarbeit anzufragen und gemeinsame Workspaces zu öffnen.',
      linkFormTitle: 'GitHub-Repository mit eigener App verknüpfen',
      noAppsYet: 'Reiche zuerst im Feed eine App ein, um ihr ein GitHub-Repository zuzuordnen.',
      ownAppLabel: 'Eigene App',
      selectFromReposLabel: 'Aus deinen GitHub-Repositories wählen',
      selectRepoPlaceholder: '-- Repository übernehmen --',
      repoPrivate: '(Privat)',
      repoPublic: '(Öffentlich)',
      repoInputLabel: 'Repository (owner/repo)',
      repoPlaceholder: 'z. B. mein-studio/focusflow-android',
      collabOpenCheckbox: 'APK-Entwicklungspartnerschaften für andere Nutzer öffnen',
      linkRepoButton: 'Repository verknüpfen',
      requestFormTitle: 'Gemeinsame APK-Entwicklung anfragen',
      noOtherApps:
        'Sobald andere Entwickler Apps im Netzwerk vorstellen, kannst du hier eine APK-Zusammenarbeit anfragen.',
      targetAppLabel: 'Ziel-App auswählen',
      proposalLabel: 'Vorschlag für gemeinsame APK-Entwicklung & CI/CD',
      proposalPlaceholder:
        'Wie möchtest du am APK mitarbeiten (z. B. Compose UI, Gradle Release Workflow, Bugfixes)?',
      sending: 'Sendet...',
      requestCollabButton: 'APK-Mitarbeit anfragen',
      workspacesHeading: 'Kollaborations-Anfragen & Aktive APK-Workspaces ({count})',
      noWorkspaces:
        'Noch keine APK-Kollaborationen vorhanden. Sende eine Anfrage oder nimm eingehende Anfragen an.',
      requestFrom: 'Anfrage von {name}',
      ownerLabel: 'Inhaber: {name}',
      accept: 'Annehmen',
      decline: 'Ablehnen',
      openWorkspace: 'Workspace öffnen',
      sharedWorkspaceHeading: 'Gemeinsamer GitHub & APK Workspace · {title}',
      openRepoOnGithub: 'Repository auf GitHub öffnen',
      ownerCanLinkRepo:
        'Der App-Inhaber kann oben noch ein GitHub-Repository verknüpfen, um Actions Workflows und APK-Releases direkt hier einzubinden.',
      linkedRepoConnectPrompt:
        'Verknüpftes Repository: {repo}. Melde dich oben mit GitHub an, um Live-Workflows, Runs und APK-Releases zu laden.',
      connectGithubShort: 'GitHub verbinden',
      loadingRepoDetails: 'Lade Repository-, Workflow- und APK-Release-Daten von GitHub...',
      statBranch: 'Branch',
      statLanguage: 'Sprache',
      statOpenIssues: 'Offene Issues',
      statLinkedWorkflows: 'Verknüpfte Workflows',
      workflowsHeading: 'GitHub Actions Workflows im Workspace verknüpfen & starten',
      noWorkflows: 'Keine `.github/workflows/*.yml` Dateien im Repository gefunden.',
      workflowStatus: 'Status:',
      workflowLinked: 'Mit Workspace verknüpft',
      workflowLink: 'Mit Workspace verknüpfen',
      triggerWorkflow: 'Starten',
      releasesHeading: 'GitHub APK / AAB Releases & Workflow Runs',
      releaseArtifactsTitle: 'APK / AAB Release-Artefakte',
      noReleases: 'Keine GitHub Releases veröffentlicht.',
      recentRunsTitle: 'Letzte GitHub Actions Runs',
      noRuns: 'Keine Actions-Läufe vorhanden.',
      sharedNotesLabel: 'Gemeinsame APK-Architektur- & Release-Notizen',
      sharedNotesPlaceholder: 'Signing-Konfiguration, Gradle-Flags, Test-APKs, Verlinkte Workflows...',
      saveNotes: 'Notizen speichern',
      taskBoardHeading: 'Gemeinsames APK-Entwicklungsboard ({count})',
      taskTitlePlaceholder: 'Neue Entwicklungs- oder APK-Build-Aufgabe...',
      taskWorkflowPlaceholder: 'Optional: Workflow-Name',
      addTaskButton: 'Aufgabe',
      statusTodo: 'Offen',
      statusInProgress: 'In Arbeit',
      statusDone: 'Erledigt',
      confirmDispatchTitle: 'GitHub Actions Workflow starten?',
      confirmDispatchDesc:
        'Der ausgewählte Workflow wird direkt über dein verbundenes GitHub-Konto (workflow_dispatch) ausgelöst.',
      confirmDispatchButton: 'Workflow auslösen',
      msgConnected: 'GitHub-Konto @{login} erfolgreich verbunden.',
      msgDisconnected: 'GitHub-Sitzung beendet.',
      msgRepoLinked: 'Repository {repo} mit deiner App verknüpft.',
      msgCollabSent: 'APK-Mitarbeitsanfrage für "{title}" gesendet.',
      msgAccepted: 'Mitarbeit für "{title}" akzeptiert – gemeinsamer Workspace aktiv.',
      msgDeclined: 'Anfrage abgelehnt.',
      msgWorkflowRemoved: 'Workflow "{name}" aus Workspace entfernt.',
      msgWorkflowAdded: 'Workflow "{name}" direkt mit dem Workspace verknüpft.',
      msgNotesSaved: 'Gemeinsame Workspace-Notizen gespeichert.',
      msgWorkflowDispatched: 'GitHub Actions Workflow "{name}" auf Branch {ref} gestartet.',
      errCheckFailed: 'GitHub-Verbindung konnte nicht geprüft werden.',
      errSyncFailed: 'GitHub-Synchronisation fehlgeschlagen.',
      errOAuthCancelled: 'GitHub OAuth wurde abgebrochen.',
      errRepoDetails: 'GitHub Repository-Details nicht abrufbar.',
      errOAuthStart: 'GitHub OAuth Start fehlgeschlagen.',
      errDisconnect: 'Abmeldung fehlgeschlagen.',
      errRepoFormat: 'Bitte Repository im Format owner/repository angeben.',
      errLinkFailed: 'Verknüpfung fehlgeschlagen.',
      errSelectApp: 'Bitte wähle eine App für die APK-Mitarbeit aus.',
      errMsgMin: 'Bitte beschreibe deine geplante APK-Mitarbeit (mindestens 5 Zeichen).',
      errSendFailed: 'Anfrage konnte nicht gesendet werden.',
      errRespondFailed: 'Antwort fehlgeschlagen.',
      errWorkflowLink: 'Workflow-Verknüpfung fehlgeschlagen.',
      errNotesFailed: 'Notizen konnten nicht gespeichert werden.',
      errTaskFailed: 'Aufgabe konnte nicht erstellt werden.',
      errDispatchFailed: 'Workflow-Start fehlgeschlagen.',
      patTitle: 'Mit GitHub Token / Personal Access Token (PAT) verbinden',
      patDesc:
        'Alternativ zum GitHub.com OAuth-Login kannst du hier direkt ein GitHub Personal Access Token (Classic oder Fine-grained mit repo-Zugriff) eingeben.',
      patInputLabel: 'GitHub Token / PAT',
      patInputPlaceholder: 'ghp_... oder github_pat_...',
      patShow: 'Token anzeigen',
      patHide: 'Token verbergen',
      patConnectBtn: 'Mit PAT verbinden',
      patConnecting: 'Prüft Token...',
      patSecurityNote:
        'Sicherheitshinweis: Dein Token wird ausschließlich über TLS an den Server übertragen, in deiner verschlüsselten HttpOnly-Session im Arbeitsspeicher gehalten und niemals in Firestore oder im Browser gespeichert.',
      authMethodOAuth: 'GitHub OAuth 2.0',
      authMethodPat: 'GitHub Personal Access Token (PAT)',
      errPatEmpty: 'Bitte gib ein gültiges GitHub Token / PAT ein.',
      errPatConnectFailed: 'GitHub PAT konnte nicht verifiziert werden.',
      msgPatConnected: 'GitHub-Konto @{login} erfolgreich per Personal Access Token verbunden.',
    },
    groups: {
      tabGroups: 'Private & Offene Gruppen',
      tabDm: 'Direktnachrichten (1:1)',
      createGroupButton: 'Gruppe erstellen',
      newGroupTitle: 'Neue Tester-Gruppe anlegen',
      groupNamePlaceholder: 'Gruppenname (z. B. Produktivität Beta-Zirkel)',
      groupDescPlaceholder: 'Beschreibung der Zielgruppe oder Testkriterien...',
      privateCheckbox: 'Als private Gruppe führen (nur Mitglieder lesen Chat)',
      saveGroupButton: 'Gruppe speichern',
      availableGroups: 'Verfügbare Gruppen ({count})',
      noGroups: 'Noch keine Gruppen angelegt. Erstelle eine private oder offene Test-Kohorte.',
      membersCount: '{count} Mitglieder',
      privateLabel: 'Privat',
      publicLabel: 'Öffentlich',
      openChat: 'Chat öffnen',
      joinAndOpen: 'Beitreten & Öffnen',
      groupChatTitle: 'Gruppen-Chat',
      selectGroupPrompt: 'Wähle links eine Gruppe aus, um Nachrichten zu lesen.',
      noGroupMessages: 'Noch keine Nachrichten in dieser Gruppe.',
      groupMsgPlaceholder: 'Nachricht an Gruppe...',
      activeChats: 'Aktive Chats',
      signInPrompt: 'Bitte zuerst mit Google anmelden.',
      noDmYet: 'Noch keine Direktnachrichten.',
      communityMembers: 'Community-Mitglieder anschreiben',
      privateChatWith: 'Privater Chat: {name}',
      privateChatArea: 'Privater Chatbereich',
      selectConvPrompt: 'Wähle eine Unterhaltung oder ein Mitglied links aus.',
      dmPlaceholder: 'Direktnachricht schreiben...',
      errNameMin: 'Gruppenname muss mindestens 2 Zeichen lang sein.',
      errCreateFailed: 'Gruppe konnte nicht erstellt werden.',
      errJoinFailed: 'Beitritt fehlgeschlagen.',
      errSendMsgFailed: 'Nachricht konnte nicht gesendet werden.',
      errOpenChatFailed: 'Chat konnte nicht geöffnet werden.',
      errDmFailed: 'Nachricht fehlgeschlagen.',
    },
    workspace: {
      introTitle: 'Google Workspace Integration (OAuth 2.0)',
      introSubtitle:
        'Google-Berechtigungen werden erst angefragt, wenn du den jeweiligen Dienst nutzt: Gmail, Drive, Aufgaben, Formulare oder Kontakte.',
      signInAndConnect: 'Mit Google anmelden & Workspace verbinden',
      hubTitle: 'Google Workspace Hub',
      connectedSummary:
        'Verbunden als {name} (@{handle}) · Echte API-Aufrufe mit Nutzerbestätigung',
      gmailTitle: 'Gmail: Automatisierte Teststart-Benachrichtigung',
      checkInbox: 'Posteingang prüfen',
      emailToPlaceholder: 'Empfänger E-Mail (z. B. aus Kontakten)',
      emailSubjectPlaceholder: 'Betreff: Teststart deiner Play-App',
      emailBodyPlaceholder: 'Nachrichtentext inkl. Play Opt-in-Link...',
      sendEmailConfirmBtn: 'E-Mail senden (mit Bestätigung)',
      noSubject: '(Kein Betreff)',
      confirmEmailTitle: 'Gmail-Nachricht wirklich senden?',
      confirmEmailDesc:
        'Diese Aktion sendet eine echte E-Mail über dein verbundenes Gmail-Konto an den angegebenen Tester.',
      detailTo: 'An:',
      detailSubject: 'Betreff:',
      gmailSentMsg: 'E-Mail über Gmail versendet (ID: {id}).',
      gmailLoadedMsg: '{count} aktuelle Gmail-Nachrichten geladen.',
      driveTitle: 'Google Drive Assets',
      loadFiles: 'Dateien laden',
      driveFileAria: 'Datei für Google Drive auswählen',
      uploadButton: 'Hochladen',
      confirmDriveTitle: 'Datei in Google Drive hochladen?',
      confirmDriveDesc:
        'Die ausgewählte Datei (Video, APK-Notiz oder Backup) wird in dein Google Drive hochgeladen.',
      detailFile: 'Datei:',
      detailSize: 'Größe:',
      driveLoadedMsg: '{count} Drive-Dateien abgerufen.',
      driveUploadedMsg: 'In Google Drive gespeichert: {name}',
      contactsTitle: 'Google Kontakte (Tester-Einladung)',
      fetchContacts: 'Kontakte abrufen',
      contactsEmpty:
        'Klicke auf "Kontakte abrufen", um bekannte Beta-Tester direkt für Gmail-Einladungen zu übernehmen.',
      useForEmail: 'Für E-Mail wählen',
      contactsLoadedMsg: '{count} Kontakte mit E-Mail gefunden.',
      tasksTitle: 'Google Tasks: 14-Tage Checkliste',
      loadTasks: 'Tasks laden',
      defaultTaskTitle: '14-Tage Play Opt-in Kohorte prüfen',
      confirmTaskTitle: 'Aufgabe in Google Tasks anlegen?',
      confirmTaskDesc: 'Erstellt eine neue Test-Aufgabe in deiner Standard-Google-Tasks-Liste.',
      detailTask: 'Aufgabe:',
      createTaskBtn: 'Anlegen',
      tasksLoadedMsg: '{count} Aufgaben aus Google Tasks geladen.',
      taskCreatedMsg: 'Aufgabe erstellt: {title}',
      taskNotes: 'Erstellt über PlayCircle 14 Workspace Hub',
      formsTitle: 'Google Forms: Tester-Feedback-Bogen',
      defaultAppOption: 'Eigene App im Netzwerk',
      createFormBtn: 'Formular erzeugen',
      confirmFormTitle: 'Feedback-Formular in Google Forms erstellen?',
      confirmFormDesc:
        'Legt ein neues Google Forms Formular mit 3 standardisierten Beta-Tester-Fragen in deinem Konto an.',
      formCreatedMsg: 'Google Form erstellt (ID: {id}).',
      openForm: 'Formular öffnen',
      responsesReceived: 'Eingegangene Antworten:',
      refreshResponses: 'Antworten aktualisieren',
      errApiFailed: 'Google Workspace Anfrage fehlgeschlagen.',
    },
    analytics: {
      title: 'Analytics, Fehler-Monitoring, RBAC & DSGVO-Export',
      subtitle:
        'Echte Plattformmetriken, OpenSSL AES-256-GCM Verschlüsselung und rollenbasierte Zugriffskontrolle',
      activeLabel: 'Aktiv',
      inactiveLabel: 'Inaktiv',
      kpiApps: 'Eingereichte Apps',
      kpiUsers: 'Registrierte Nutzer',
      kpiSlots: 'Aktive Test-Slots',
      kpiGoalReached: '14-Tester-Ziel erreicht',
      chartTitle: 'Kampagnen nach Play-Store-Kategorie',
      chartEmpty: 'Sobald Apps eingereicht werden, erscheint hier die echte Kategorien-Verteilung.',
      dsgvoTitle: 'DSGVO-Anonymisierung & AES-256-GCM OpenSSL-Export',
      exportFormatLabel: 'Export-Format',
      formatEncryptedJson: 'AES-256-GCM verschlüsselt (OpenSSL)',
      formatAnonymizedJson: 'Anonymisiertes JSON (DSGVO)',
      formatAnonymizedCsv: 'Anonymisiertes CSV (DSGVO)',
      passphraseLabel: 'AES-256 Passphrase (min. 8 Zeichen, für scrypt + GCM Auth-Tag)',
      passphrasePlaceholder: 'Sichere Passphrase eingeben...',
      generateReportBtn: 'DSGVO-Bericht generieren',
      downloadFileBtn: 'Datei herunterladen',
      verifyDecryptBtn: 'Entschlüsselung prüfen',
      decryptedVerifiedLabel: 'Verifiziert entschlüsselter Klartext:',
      backupsTitle: 'System-Backups (AES-256)',
      createSnapshotBtn: 'Snapshot sichern',
      noBackups: 'Noch keine Backup-Snapshots vorhanden.',
      downloadBackup: 'Laden',
      rbacTitle: 'Rechtesystem (RBAC)',
      rbacRoleAria: 'RBAC Rolle auswählen',
      saveRbacBtn: 'Rollenmatrix in Firestore speichern',
      adminOnlyRbac: 'Schreibzugriff auf RBAC-Regeln ist Administratoren vorbehalten.',
      errorsTitle: 'Fehlermeldungen & Systemereignisse ({count})',
      apiRequests: 'API-Anfragen:',
      errSourcePlaceholder: 'Quelle / Package',
      sevInfo: 'Info',
      sevWarning: 'Warnung',
      sevCritical: 'Kritisch',
      errMsgPlaceholder: 'Fehlermeldung erfassen...',
      logErrorBtn: 'Fehler protokollieren',
      noOpenErrors: 'Keine offenen Fehlermeldungen registriert.',
      markResolvedBtn: 'Als behoben markieren',
      msgRbacSaved: 'RBAC-Berechtigungen für "{role}" gespeichert.',
      errAdminOnlyRbac: 'Nur Administratoren können RBAC-Rollen in Firestore speichern.',
      errRbacSaveFailed: 'RBAC-Speicherung fehlgeschlagen.',
      msgExportEncrypted:
        'AES-256-GCM OpenSSL-Export ({count} anonymisierte Datensätze) erstellt.',
      msgExportCsv: 'Anonymisierter CSV-Export ({count} Datensätze) erstellt.',
      msgExportJson: 'Anonymisierter JSON-Export ({count} Datensätze) erstellt.',
      errExportFailed: 'DSGVO-Export fehlgeschlagen.',
      errDecryptFailed: 'Entschlüsselung fehlgeschlagen.',
      msgBackupCreated: 'Verschlüsseltes Backup erstellt: {filename} ({bytes} Bytes)',
      errBackupFailed: 'Backup fehlgeschlagen.',
      msgErrorLogged: 'Fehlermeldung im Monitoring erfasst.',
      errErrorLogFailed: 'Fehlerbericht konnte nicht gespeichert werden.',
    },
  },
  en: {
    common: {
      brand: 'PlayCircle 14',
      languageMenuLabel: 'Select language',
      selectLanguage: 'Site Language',
      close: 'Close',
      cancel: 'Cancel',
      send: 'Send',
      save: 'Save',
      saving: 'Saving...',
      confirmAndRun: 'Confirm & Run',
      closeDialog: 'Close dialog',
      signInWithGoogle: 'Sign in with Google',
      signIn: 'Sign in',
      signOut: 'Sign out',
      loading: 'Loading...',
      all: 'All',
      open: 'Open',
      loadErrorTitle: 'System error caught',
      reloadPage: 'Reload',
      unexpectedError: 'An unexpected application error occurred.',
    },
    app: {
      documentTitle: 'PlayCircle 14 — Indie Google Play Testing Network & Circles',
      metaDescription:
        'PlayCircle 14 connects indie Android developers with verified beta testers for the Google Play 14-tester requirement — featuring Circles feed, ARE-UP/ARE-Down feedback, and GitHub OAuth & PAT APK workspaces.',
      nav: {
        feed: 'Feed',
        groups: 'Groups',
        messages: 'Messages',
        workspace: 'Workspace',
        github: 'GitHub & APK',
        compliance: 'Play Rules',
        analytics: 'Analytics & GDPR',
        docs: 'Docs',
        profile: 'Profile',
        more: 'More',
      },
      mobileNavAria: 'Mobile Navigation',
      mainNavAria: 'Main Navigation',
      profileLoadError: 'Could not load user profile.',
      signInAbortedError: 'Google sign-in was cancelled or blocked.',
      workspaceSessionEndedError: 'The Workspace session ended. Sign in again to continue.',
      signOutError: 'Sign-out failed.',
      shareMilestone: '{count}/{target} testers in closed Google Play test!',
      shareReadyFor: 'Ready to share for',
      postOnX: 'Post on X',
      shareOnLinkedIn: 'Share on LinkedIn',
      oauthCardTitle: 'Connect OAuth 2.0 Account',
      oauthCardDesc:
        'Sign in with Google to submit apps, join closed tests, write verified reviews, and use Google Workspace.',
      notifsTitle: 'Real-Time Notifications',
      notifsNewCount: '{count} new',
      notifsSignedOut:
        'After signing in, test requests, approvals, and system events appear here in real time.',
      notifsEmpty: 'No new notifications.',
      markNotifReadAria: 'Mark notification {title} as read',
      campaignsTitle: 'Active Test Campaigns',
      campaignsEmpty: 'No active campaigns yet.',
    },
    feed: {
      heroAlt: 'PlayCircle 14 Developer Testing Network',
      heroTitle: 'Real Indie Testers for Your Google Play Launch',
      heroSubtitle:
        'Clear the 14-tester requirement honestly through verified feedback, automatic cohort matching, and Play policy compliance.',
      welcomeTitle: 'New to PlayCircle?',
      welcomeText: 'Discover indie apps in the community feed, share updates, or introduce your project.',
      welcomeExplore: 'Discover apps',
      welcomeSubmit: 'Submit a project for testing',
      welcomeDismissAria: 'Dismiss welcome message',
      closeForm: 'Close form',
      submitApp: 'Submit app',
      composerTitle: 'Pitch a new app for the 14-day Play closed test',
      targetTestersGoal: 'Goal: 14 verified testers',
      appNameLabel: 'App Name',
      appNamePlaceholder: 'e.g. FocusFlow Timer',
      packageNameLabel: 'Android Package Name',
      packageNamePlaceholder: 'com.indie.focusflow',
      categoryLabel: 'Google Play Category',
      optInLabel: 'Play Console Opt-in URL',
      optInPlaceholder: 'https://play.google.com/apps/testing/com.indie.focusflow',
      descLabel: 'Description & Tester Value',
      descPlaceholder:
        'What does your app do and what feedback helps you most before production launch?',
      focusLabel: 'Testing Focus (optional)',
      focusPlaceholder: 'e.g. Offline sync, Dark Mode, Onboarding flow',
      videoLabel: 'Upload preview video (.mp4, .webm, .mov)',
      videoUploading: 'Uploading...',
      videoReady: 'Video ready',
      videoSelect: 'Choose video',
      githubRepoLabel: 'GitHub Repository (optional, owner/repo)',
      githubRepoPlaceholder: 'e.g. indie-studio/focusflow-android',
      apkCollabCheckbox: 'Open to joint APK development (GitHub Workspace)',
      publishing: 'Publishing...',
      publishButton: 'Publish app to network',
      allAppsTab: 'All Apps',
      forYouTab: 'For You (Interests)',
      searchPlaceholder: 'App, package ID or category...',
      searchAria: 'Search apps',
      emptyTitle: 'No apps found for this filter.',
      emptySubtitle:
        'Submit your first Android app or adjust the Google Play category filter.',
      resetFilter: 'Reset filters',
      errVideoUpload: 'Video upload failed.',
      errTitleMin: 'App title must be at least 2 characters long.',
      errPackageInvalid: 'Invalid package name (e.g. com.indie.myapp).',
      errOptInInvalid: 'Please enter a valid Google Play opt-in link.',
      errDescMin: 'Description must be at least 10 characters long.',
      errSubmitFailed: 'Could not submit app.',
    },
    circles: {
      sectionTitle: 'Circles — Community Stream',
      sectionSubtitle:
        'Share updates with optional #hashtags, image, link, or linked Play app. Up to 10 newest Circles shown immediately.',
      composerTitle: 'Send new Circle',
      bodyPlaceholder:
        'Share an update, release milestone, or testing question (optionally with #hashtag)...',
      hashtagsLabel: 'Hashtags (optional)',
      hashtagsPlaceholder: '#indiedev #googleplay #android',
      linkLabel: 'Link (optional, https://...)',
      linkPlaceholder: 'https://your-app.dev/changelog',
      appSelectLabel: 'Link one of your apps (optional)',
      appSelectNone: 'Do not link an app',
      imageLabel: 'Image or Video (optional, max 5MB)',
      imageUploadBtn: 'Upload image/video',
      imageUploading: 'Uploading media...',
      imageReady: 'Media attached',
      imageUrlPlaceholder: 'Or safe image/video URL (https://...)',
      removeImage: 'Remove file',
      trendingHashtags: 'Trending Hashtags (24h)',
      fileSizeError: 'Maximum file size is 5MB.',
      videoUploadBtn: 'Upload video',
      videoUploading: 'Uploading video...',
      videoReady: 'Video attached',
      removeVideo: 'Remove video',
      sendCircleBtn: 'Send new Circle',
      sendingCircle: 'Sending Circle...',
      activeTagFilter: 'Active hashtag filter:',
      clearFilter: 'Clear filter',
      emptyTitle: 'No Circles posted yet.',
      emptySubtitle: 'Send the first Circle using the composer above.',
      loadMoreBtn: 'Load more posts',
      showingCount: 'Showing {shown} newest Circles',
      areUpLabel: 'ARE-UP',
      areDownLabel: 'ARE-Down',
      areUpAria: 'ARE-UP (good) for {author}',
      areDownAria: 'ARE-Down (bad) for {author}',
      commentsLabel: '{count} Comments',
      openDetailHint: 'Open Circle',
      backToMainBtn: 'Back to main page',
      detailHeading: 'Circle Detail View',
      linkedAppLabel: 'Linked App:',
      openAppTestBtn: 'Open App Test Cockpit',
      openLinkBtn: 'Open link',
      commentsHeading: 'Comments ({count})',
      commentPlaceholder: 'Write a comment on this Circle...',
      commentSubmitBtn: 'Send comment',
      noCommentsYet: 'No comments on this Circle yet.',
      signInToPost: 'Sign in with Google to send a new Circle.',
      signInToVote: 'Sign in to vote with ARE-UP or ARE-Down.',
      signInToComment: 'Sign in with Google to comment.',
      errBodyMin: 'Please enter a message for your Circle.',
      errInvalidImageUrl: 'Please enter a valid image URL (https://... or uploaded image).',
      errInvalidLinkUrl: 'Please enter a valid link URL (http:// or https://).',
      errImageUpload: 'Image upload failed.',
      errPostFailed: 'Could not send Circle.',
      errVoteFailed: 'Could not save rating.',
      errCommentMin: 'Please enter a comment message.',
      errCommentFailed: 'Could not send comment.',
      msgCircleSent: 'Your new Circle has been published.',
    },
    card: {
      statusRecruiting: 'Seeking testers',
      statusActive14d: '14-day test active',
      statusCompleted: '14 days completed',
      statusArchived: 'Archived',
      testingFocus: 'Test focus:',
      apkCollabOpen: 'APK collab open',
      previewVideo: 'App preview video',
      progressLabel: '14-Tester Play Progress',
      progressTesters: '{count} / {target} testers ({pct}%)',
      upvoteAria: 'Quality upvote for {title}',
      commentsAria: 'Comments and reviews for {title}',
      discussionCount: '{count} Discussion',
      shareXAria: 'Share {title} on X',
      shareLinkedInAria: 'Share {title} on LinkedIn',
      joining: 'Joining...',
      joinTest: 'Join closed test',
      testCockpit: 'Test Cockpit',
    },
    detail: {
      backToFeed: 'Back to feed',
      openPlayOptIn: 'Open Play Opt-in',
      developerPrefix: 'Developer:',
      messageDeveloper: 'Message developer',
      requestApkCollab: 'Request APK collab',
      joinAsTester: 'Join as tester',
      githubRepoLabel: 'GitHub Repository:',
      openForApkCollab: '· Open for APK collaboration',
      openInGithubWorkspace: 'Open in GitHub Workspace',
      collabFormTitle: 'Request joint APK development for “{title}”',
      collabPlaceholder:
        'Briefly describe how you want to contribute to the APK, code, or GitHub Actions workflow...',
      sendRequest: 'Send request',
      cohortHeading: 'Tester Cohorts & 14-Day Tracking ({count} / {target})',
      autoAssign: 'Auto-assign ({count} matches)',
      sendKickoffGmail: 'Send kickoff via Gmail',
      emailSubjectTemplate: 'Test kickoff: {title} ({pkg})',
      emailBodyTemplate:
        'Hello Beta Tester,\n\nThe closed 14-day test for "{title}" starts now.\nPlay Opt-in link: {url}\nTest focus: {focus}\n\nThank you for your constructive feedback!',
      signInForCohorts: 'Sign in with Google to view or join registered tester cohorts.',
      noTestersYet:
        'No testers registered yet. Run automatic cohort matching or invite beta testers.',
      colTester: 'Tester',
      colGroup: 'Group',
      colStatus: 'Status',
      colActiveDays: 'Active Days',
      colAction: 'Action',
      defaultGroup: 'Standard',
      approveTester: 'Approve',
      logDay: '+1 Test day',
      reviewsHeading: 'Verified Tester Reviews ({count})',
      approvedPrompt: 'You are an approved tester — submit your constructive review',
      starsAria: '{count} stars',
      devicePlaceholder: 'Test device & OS (e.g. Pixel 8 · Android 15)',
      feedbackPlaceholder:
        'Constructive feedback on onboarding, UI, performance, and Play compliance...',
      bugPlaceholder:
        'Optional: Bugs / crash reproduction steps (also logged to issue monitor)',
      liveQualityTitle: 'Live Feedback Quality Score (Top Tester Goal)',
      publishReview: 'Publish review',
      onlyApprovedNote:
        'Only approved testers of this app may submit formal reviews (enforced by Firestore security rules).',
      noReviewsYet: 'No tester reviews yet.',
      bugReportPrefix: 'Bug report:',
      commentsHeading: 'Community Comments ({count})',
      commentPlaceholder: 'Write a question or note about the app...',
      msgRegistered:
        'Test request registered via OAuth 2.0. Once approved, you can publish reviews.',
      errJoinFailed: 'Registration failed.',
      errNoCandidates: 'No additional matching testers found in the database.',
      msgAssigned: '{count} testers automatically assigned by interests and device profile.',
      errAssignFailed: 'Assignment failed.',
      msgApproved: '{name} has been approved.',
      errApproveFailed: 'Approval failed.',
      msgDayLogged: 'Test day {days}/14 logged.',
      errLogDayFailed: 'Could not log active day.',
      errReviewMin: 'Please write at least 10 characters of constructive feedback.',
      msgReviewSaved:
        'Constructive review saved: +{qp} Quality Points & +{xp} XP toward your Top Tester rank.',
      errReviewFailed: 'Could not save review.',
      errCollabMin: 'Please enter at least 5 characters for your APK collaboration request.',
      msgCollabSent:
        'APK collaboration request sent to {owner}. Acceptance unlocks the shared GitHub workspace.',
      errCollabFailed: 'Request failed.',
      errCommentFailed: 'Comment failed.',
      gaugeTitle: '14-Tester Closed Testing Target',
      gaugeTargetReached: 'Target reached — ready for 14-day tracking',
      gaugeRemaining: '{count} more testers needed',
      gaugeActiveApproved: 'Active & approved',
      gaugePending: 'Pending review',
      gaugeRemainingSlots: 'Open slots',
      gaugeCompletedDays: '{count} testers completed 14 days',
      gaugeOfTarget: '{percent}% of {target}-tester target reached',
      gaugeAriaLabel: 'Tester progress gauge: {current} of {target} testers ({percent}%)',
    },
    compliance: {
      tabCompliance: 'Play Policies & Validator',
      tabDocs: 'Docs & API',
      coverAlt: 'Google Play Store Submission Guidelines',
      heroTitle: 'Official Google Play Policy Compliance',
      heroSubtitle:
        'Verified prerequisites for the 14-day closed test and a successful production access review in Google Play Console.',
      validatorTitle: 'Interactive Play Console Pre-Submission Check',
      criteriaMet: '{passed} / {total} criteria met · {status}',
      readyLabel: 'Ready for review',
      checkRequiredLabel: 'Check required fields',
      pkgLabel: 'Android Package Name',
      optInLabel: 'Play Opt-in URL',
      privacyLabel: 'Privacy Policy (HTTPS)',
      privacyPlaceholder: 'https://yourdomain.com/privacy',
      deletionLabel: 'Account Deletion URL (HTTPS)',
      deletionPlaceholder: 'https://yourdomain.com/delete-account',
      targetApiLabel: 'Target API Level',
      activeTestersLabel: 'Active Testers',
      consecutiveDaysLabel: 'Consecutive Test Days',
      dataSafetyCheck: 'Data Safety form',
      targetAudienceCheck: 'Target Audience & Families declaration',
      iarcCheck: 'IARC content rating',
      reviewerCheck: 'App access for Google reviewers',
      demoVideoCheck: 'Preview video available',
      policyButton: 'Policy',
      policyButtonAria: 'Show Play policy for {label}',
      severityBlocker: 'Required',
      severityRecommended: 'Recommended',
      guidelinesHeading: 'Verified Google Play Submission Requirements',
      ruleLabel: 'Policy rule:',
      docsHeading: 'Platform Documentation & User Guide',
      docsSubtitle:
        'Complete guide for developers, beta testers, administrators, and external API consumers.',
      restRefHeading: 'REST API Endpoint Reference',
      colMethodPath: 'Method & Path',
      colAuth: 'Auth',
      colFunction: 'Purpose',
      authPublic: 'Public',
      authBearer: 'Bearer Key',
      authPassphrase: 'Passphrase',
      authAdmin: 'Admin/Session',
      fnHealth: 'System health & OpenSSL AES-256-GCM verification',
      fnAnalytics: 'External analytics metrics & export statistics',
      fnExport: 'GDPR anonymization & OpenSSL AES-256-GCM export',
      fnDecrypt: 'Decrypt & verify an AES-256-GCM export envelope',
      fnBackups: 'List & generate automated AES-256-GCM backups',
    },
    profile: {
      createTitle: 'Create Developer & Tester Profile',
      createSubtitle:
        'Link your Google account to showcase your Play developer profile, earn badges, and get discovered as a verified beta tester.',
      topTesterBadge: 'Top Tester',
      rolePrefix: 'Role:',
      metricXp: 'XP',
      metricQp: 'Quality Pts',
      metricAvg: 'Feedback Avg',
      metricTests: 'Tests',
      metricReviews: 'Reviews',
      metricApps: 'Apps',
      labelDisplayName: 'Display Name',
      labelHandle: 'Handle',
      labelAvatar: 'Avatar Image URL (optional)',
      labelDevId: 'Google Play Developer ID (optional)',
      placeholderDevId: 'e.g. Dev-ID 689123456',
      labelPlayUrl: 'Play Store Developer Page (optional)',
      labelDevice: 'Test Device',
      placeholderDevice: 'e.g. Pixel 8',
      labelAndroid: 'Android Version',
      placeholderAndroid: 'e.g. Android 15',
      labelBio: 'Short Bio (optional details)',
      placeholderBio: 'What apps do you build or focus on when testing?',
      labelInterests: 'Testing interests for automatic cohort matching (max. 10)',
      saveProfile: 'Save profile',
      saveSuccess: 'Developer & tester profile updated.',
      saveFailed: 'Could not save profile.',
      rewardsEmblemAlt: '14-Day Tester Emblem',
      rewardsTitle: 'Badges, Top Tester Status & Social Sharing',
      rewardsProgress: 'Top Tester: {qp}/150 quality points · {reviews}/3 verified reviews',
      shareAllAchievements: 'Share achievements on X / LinkedIn',
      shareReadyTitle: 'Ready to share: {label}',
      profileAndBadgesLabel: 'Tester Profile & Badges',
      postOnX: 'Post on X (Twitter)',
      shareOnLinkedIn: 'Share on LinkedIn',
      unlocked: 'Unlocked',
      shareBadge: 'Share badge',
      directoryTitle: 'Tester Directory for Future Beta Programs ({count})',
      exportCsv: 'Export GDPR CSV',
      filterSearchPlaceholder: 'Name, handle or device...',
      filterOsPlaceholder: 'OS filter (e.g. Android 15)',
      filterMinXpPlaceholder: 'Min. XP',
      colMember: 'Member',
      colDeviceOs: 'Device / OS',
      colInterests: 'Interests',
      colXp: 'XP',
      colContact: 'Contact',
      noTestersFound: 'No matching tester profiles found.',
      chatButton: 'Chat',
    },
    github: {
      title: 'GitHub OAuth 2.0, Repositories & APK Collaboration',
      subtitle:
        'Connect your GitHub account, link app repositories, and collaborate on APKs, releases, and GitHub Actions workflows once accepted.',
      checkStatus: 'Check status',
      disconnect: 'Disconnect GitHub',
      connectButton: 'Sign in with GitHub',
      connectedAs: 'Connected as @{login}',
      reposLoaded: '{count} repositories loaded · Profile automatically synced with your network account',
      openProfile: 'Open GitHub Profile',
      setupTitle: 'GitHub OAuth App setup required (GITHUB_CLIENT_ID & GITHUB_CLIENT_SECRET)',
      setupDesc:
        'Create an OAuth App in GitHub Developer Settings, store both secrets in app configuration, and register one of these Authorization Callback URLs:',
      activeCallback: 'Active:',
      oauthReadyPrefix: 'GitHub OAuth 2.0 is ready. Click',
      oauthReadyButton: 'Sign in with GitHub',
      oauthReadySuffix: 'to securely connect your repositories and GitHub Actions workflows.',
      signInTitle: 'Connect Google Account for APK Collaborations',
      signInSubtitle:
        'Sign in to the network to link repositories to your apps, request APK collaborations, and open shared workspaces.',
      linkFormTitle: 'Link GitHub Repository to Your App',
      noAppsYet: 'Submit an app in the feed first to link a GitHub repository.',
      ownAppLabel: 'Your App',
      selectFromReposLabel: 'Select from your GitHub repositories',
      selectRepoPlaceholder: '-- Select repository --',
      repoPrivate: '(Private)',
      repoPublic: '(Public)',
      repoInputLabel: 'Repository (owner/repo)',
      repoPlaceholder: 'e.g. my-studio/focusflow-android',
      collabOpenCheckbox: 'Open APK development collaborations to other users',
      linkRepoButton: 'Link repository',
      requestFormTitle: 'Request Joint APK Development',
      noOtherApps:
        'Once other developers publish apps in the network, you can request APK collaboration here.',
      targetAppLabel: 'Select Target App',
      proposalLabel: 'Proposal for Joint APK Development & CI/CD',
      proposalPlaceholder:
        'How would you like to contribute to the APK (e.g. Compose UI, Gradle Release workflow, bug fixes)?',
      sending: 'Sending...',
      requestCollabButton: 'Request APK collaboration',
      workspacesHeading: 'Collaboration Requests & Active APK Workspaces ({count})',
      noWorkspaces:
        'No APK collaborations yet. Send a request or accept incoming requests.',
      requestFrom: 'Request from {name}',
      ownerLabel: 'Owner: {name}',
      accept: 'Accept',
      decline: 'Decline',
      openWorkspace: 'Open workspace',
      sharedWorkspaceHeading: 'Shared GitHub & APK Workspace · {title}',
      openRepoOnGithub: 'Open repository on GitHub',
      ownerCanLinkRepo:
        'The app owner can link a GitHub repository above to connect Actions workflows and APK releases directly here.',
      linkedRepoConnectPrompt:
        'Linked repository: {repo}. Sign in with GitHub above to load live workflows, runs, and APK releases.',
      connectGithubShort: 'Connect GitHub',
      loadingRepoDetails: 'Loading repository, workflow, and APK release data from GitHub...',
      statBranch: 'Branch',
      statLanguage: 'Language',
      statOpenIssues: 'Open Issues',
      statLinkedWorkflows: 'Linked Workflows',
      workflowsHeading: 'Link & Trigger GitHub Actions Workflows in Workspace',
      noWorkflows: 'No `.github/workflows/*.yml` files found in repository.',
      workflowStatus: 'Status:',
      workflowLinked: 'Linked to workspace',
      workflowLink: 'Link to workspace',
      triggerWorkflow: 'Run',
      releasesHeading: 'GitHub APK / AAB Releases & Workflow Runs',
      releaseArtifactsTitle: 'APK / AAB Release Artifacts',
      noReleases: 'No GitHub Releases published.',
      recentRunsTitle: 'Recent GitHub Actions Runs',
      noRuns: 'No Actions runs found.',
      sharedNotesLabel: 'Shared APK Architecture & Release Notes',
      sharedNotesPlaceholder: 'Signing configuration, Gradle flags, test APKs, linked workflows...',
      saveNotes: 'Save notes',
      taskBoardHeading: 'Shared APK Development Board ({count})',
      taskTitlePlaceholder: 'New development or APK build task...',
      taskWorkflowPlaceholder: 'Optional: Workflow name',
      addTaskButton: 'Task',
      statusTodo: 'To Do',
      statusInProgress: 'In Progress',
      statusDone: 'Done',
      confirmDispatchTitle: 'Trigger GitHub Actions Workflow?',
      confirmDispatchDesc:
        'The selected workflow will be dispatched directly via your connected GitHub account (workflow_dispatch).',
      confirmDispatchButton: 'Trigger workflow',
      msgConnected: 'GitHub account @{login} connected.',
      msgDisconnected: 'GitHub session disconnected.',
      msgRepoLinked: 'Repository {repo} linked to your app.',
      msgCollabSent: 'APK collaboration request sent for "{title}".',
      msgAccepted: 'Collaboration accepted for "{title}" — shared workspace active.',
      msgDeclined: 'Request declined.',
      msgWorkflowRemoved: 'Workflow "{name}" removed from workspace.',
      msgWorkflowAdded: 'Workflow "{name}" linked directly to workspace.',
      msgNotesSaved: 'Shared workspace notes saved.',
      msgWorkflowDispatched: 'GitHub Actions workflow "{name}" started on branch {ref}.',
      errCheckFailed: 'Could not verify GitHub connection.',
      errSyncFailed: 'GitHub synchronization failed.',
      errOAuthCancelled: 'GitHub OAuth was cancelled.',
      errRepoDetails: 'Could not load GitHub repository details.',
      errOAuthStart: 'GitHub OAuth start failed.',
      errDisconnect: 'Disconnect failed.',
      errRepoFormat: 'Please enter repository in owner/repository format.',
      errLinkFailed: 'Linking failed.',
      errSelectApp: 'Please choose an app for APK collaboration.',
      errMsgMin: 'Please describe your planned APK collaboration (at least 5 characters).',
      errSendFailed: 'Could not send request.',
      errRespondFailed: 'Response failed.',
      errWorkflowLink: 'Could not update workflow link.',
      errNotesFailed: 'Could not save notes.',
      errTaskFailed: 'Could not create task.',
      errDispatchFailed: 'Workflow trigger failed.',
      patTitle: 'Connect with GitHub Token / Personal Access Token (PAT)',
      patDesc:
        'As an alternative to GitHub.com OAuth sign-in, enter a GitHub Personal Access Token (Classic or Fine-grained with repo scope) directly.',
      patInputLabel: 'GitHub Token / PAT',
      patInputPlaceholder: 'ghp_... or github_pat_...',
      patShow: 'Show token',
      patHide: 'Hide token',
      patConnectBtn: 'Connect with PAT',
      patConnecting: 'Verifying token...',
      patSecurityNote:
        'Security notice: Your token is sent over TLS to the backend, kept strictly in memory behind an HttpOnly session cookie, and never stored in Firestore or browser storage.',
      authMethodOAuth: 'GitHub OAuth 2.0',
      authMethodPat: 'GitHub Personal Access Token (PAT)',
      errPatEmpty: 'Please enter a valid GitHub Token / PAT.',
      errPatConnectFailed: 'Could not verify GitHub PAT.',
      msgPatConnected: 'GitHub account @{login} connected via Personal Access Token.',
    },
    groups: {
      tabGroups: 'Private & Public Groups',
      tabDm: 'Direct Messages (1:1)',
      createGroupButton: 'Create group',
      newGroupTitle: 'Create New Tester Group',
      groupNamePlaceholder: 'Group name (e.g. Productivity Beta Circle)',
      groupDescPlaceholder: 'Description of target audience or test criteria...',
      privateCheckbox: 'Private group (only members can read chat)',
      saveGroupButton: 'Save group',
      availableGroups: 'Available Groups ({count})',
      noGroups: 'No groups created yet. Start a private or open test cohort.',
      membersCount: '{count} members',
      privateLabel: 'Private',
      publicLabel: 'Public',
      openChat: 'Open chat',
      joinAndOpen: 'Join & Open',
      groupChatTitle: 'Group Chat',
      selectGroupPrompt: 'Select a group on the left to read messages.',
      noGroupMessages: 'No messages in this group yet.',
      groupMsgPlaceholder: 'Message group...',
      activeChats: 'Active Chats',
      signInPrompt: 'Please sign in with Google first.',
      noDmYet: 'No direct messages yet.',
      communityMembers: 'Message Community Members',
      privateChatWith: 'Private Chat: {name}',
      privateChatArea: 'Private Chat Area',
      selectConvPrompt: 'Select a conversation or member on the left.',
      dmPlaceholder: 'Write direct message...',
      errNameMin: 'Group name must be at least 2 characters long.',
      errCreateFailed: 'Could not create group.',
      errJoinFailed: 'Failed to join group.',
      errSendMsgFailed: 'Could not send message.',
      errOpenChatFailed: 'Could not open chat.',
      errDmFailed: 'Direct message failed.',
    },
    workspace: {
      introTitle: 'Google Workspace Integration (OAuth 2.0)',
      introSubtitle:
        'Google permissions are requested only when you use the corresponding service: Gmail, Drive, Tasks, Forms, or Contacts.',
      signInAndConnect: 'Sign in with Google & Connect Workspace',
      hubTitle: 'Google Workspace Hub',
      connectedSummary:
        'Connected as {name} (@{handle}) · Real API calls with user confirmation',
      gmailTitle: 'Gmail: Automated Test Kickoff Notification',
      checkInbox: 'Check inbox',
      emailToPlaceholder: 'Recipient email (e.g. from contacts)',
      emailSubjectPlaceholder: 'Subject: Closed test launch for your Play app',
      emailBodyPlaceholder: 'Message body including Play opt-in link...',
      sendEmailConfirmBtn: 'Send email (with confirmation)',
      noSubject: '(No subject)',
      confirmEmailTitle: 'Send Gmail message?',
      confirmEmailDesc:
        'This action sends a real email via your connected Gmail account to the specified tester.',
      detailTo: 'To:',
      detailSubject: 'Subject:',
      gmailSentMsg: 'Email sent via Gmail (ID: {id}).',
      gmailLoadedMsg: 'Loaded {count} recent Gmail messages.',
      driveTitle: 'Google Drive Assets',
      loadFiles: 'Load files',
      driveFileAria: 'Select file for Google Drive',
      uploadButton: 'Upload',
      confirmDriveTitle: 'Upload file to Google Drive?',
      confirmDriveDesc:
        'The selected file (video, APK release note, or backup) will be uploaded to your Google Drive.',
      detailFile: 'File:',
      detailSize: 'Size:',
      driveLoadedMsg: 'Fetched {count} Drive files.',
      driveUploadedMsg: 'Saved to Google Drive: {name}',
      contactsTitle: 'Google Contacts (Tester Invites)',
      fetchContacts: 'Load contacts',
      contactsEmpty:
        'Click "Load contacts" to pick known beta testers directly for Gmail invitations.',
      useForEmail: 'Use for email',
      contactsLoadedMsg: 'Found {count} contacts with email.',
      tasksTitle: 'Google Tasks: 14-Day Checklist',
      loadTasks: 'Load tasks',
      defaultTaskTitle: 'Review 14-day Play opt-in cohort',
      confirmTaskTitle: 'Create task in Google Tasks?',
      confirmTaskDesc: 'Creates a new testing task in your default Google Tasks list.',
      detailTask: 'Task:',
      createTaskBtn: 'Create',
      tasksLoadedMsg: 'Loaded {count} tasks from Google Tasks.',
      taskCreatedMsg: 'Task created: {title}',
      taskNotes: 'Created via PlayCircle 14 Workspace Hub',
      formsTitle: 'Google Forms: Tester Feedback Survey',
      defaultAppOption: 'Your Network App',
      createFormBtn: 'Create form',
      confirmFormTitle: 'Create feedback survey in Google Forms?',
      confirmFormDesc:
        'Creates a new Google Form with 3 standardized beta-tester questions in your account.',
      formCreatedMsg: 'Google Form created (ID: {id}).',
      openForm: 'Open form',
      responsesReceived: 'Responses received:',
      refreshResponses: 'Refresh responses',
      errApiFailed: 'Google Workspace request failed.',
    },
    analytics: {
      title: 'Analytics, Error Monitoring, RBAC & GDPR Export',
      subtitle:
        'Live platform metrics, OpenSSL AES-256-GCM encryption, and role-based access control',
      activeLabel: 'Active',
      inactiveLabel: 'Inactive',
      kpiApps: 'Submitted Apps',
      kpiUsers: 'Registered Users',
      kpiSlots: 'Active Test Slots',
      kpiGoalReached: '14-Tester Goal Reached',
      chartTitle: 'Campaigns by Play Store Category',
      chartEmpty: 'Real category distribution will appear here once apps are submitted.',
      dsgvoTitle: 'GDPR Anonymization & OpenSSL AES-256-GCM Export',
      exportFormatLabel: 'Export Format',
      formatEncryptedJson: 'AES-256-GCM encrypted (OpenSSL)',
      formatAnonymizedJson: 'Anonymized JSON (GDPR)',
      formatAnonymizedCsv: 'Anonymized CSV (GDPR)',
      passphraseLabel: 'AES-256 Passphrase (min. 8 chars, for scrypt + GCM auth tag)',
      passphrasePlaceholder: 'Enter strong passphrase...',
      generateReportBtn: 'Generate GDPR report',
      downloadFileBtn: 'Download file',
      verifyDecryptBtn: 'Verify decryption',
      decryptedVerifiedLabel: 'Verified decrypted plaintext:',
      backupsTitle: 'System Backups (AES-256)',
      createSnapshotBtn: 'Save snapshot',
      noBackups: 'No backup snapshots created yet.',
      downloadBackup: 'Download',
      rbacTitle: 'Access Control (RBAC)',
      rbacRoleAria: 'Select RBAC role',
      saveRbacBtn: 'Save role matrix to Firestore',
      adminOnlyRbac: 'Write access to RBAC rules is restricted to administrators.',
      errorsTitle: 'Error Logs & System Events ({count})',
      apiRequests: 'API Requests:',
      errSourcePlaceholder: 'Source / Package',
      sevInfo: 'Info',
      sevWarning: 'Warning',
      sevCritical: 'Critical',
      errMsgPlaceholder: 'Describe error...',
      logErrorBtn: 'Log error',
      noOpenErrors: 'No open error reports.',
      markResolvedBtn: 'Mark resolved',
      msgRbacSaved: 'RBAC permissions saved for "{role}".',
      errAdminOnlyRbac: 'Only administrators can save RBAC roles in Firestore.',
      errRbacSaveFailed: 'Failed to save RBAC matrix.',
      msgExportEncrypted: 'AES-256-GCM OpenSSL export created ({count} anonymized records).',
      msgExportCsv: 'Anonymized CSV export created ({count} records).',
      msgExportJson: 'Anonymized JSON export created ({count} records).',
      errExportFailed: 'GDPR export failed.',
      errDecryptFailed: 'Decryption failed.',
      msgBackupCreated: 'Encrypted backup created: {filename} ({bytes} bytes)',
      errBackupFailed: 'Backup failed.',
      msgErrorLogged: 'Error report logged to monitor.',
      errErrorLogFailed: 'Could not save error report.',
    },
  },
  es: {
    common: {
      brand: 'PlayCircle 14',
      languageMenuLabel: 'Elegir idioma',
      selectLanguage: 'Idioma del sitio',
      close: 'Cerrar',
      cancel: 'Cancelar',
      send: 'Enviar',
      save: 'Guardar',
      saving: 'Guardando...',
      confirmAndRun: 'Confirmar y ejecutar',
      closeDialog: 'Cerrar diálogo',
      signInWithGoogle: 'Iniciar sesión con Google',
      signIn: 'Entrar',
      signOut: 'Cerrar sesión',
      loading: 'Cargando...',
      all: 'Todas',
      open: 'Abrir',
      loadErrorTitle: 'Error del sistema capturado',
      reloadPage: 'Recargar',
      unexpectedError: 'Ha ocurrido un error inesperado en la aplicación.',
    },
    app: {
      documentTitle: 'PlayCircle 14 — Red Indie de Pruebas Google Play y Circles',
      metaDescription:
        'PlayCircle 14 conecta a desarrolladores indie de Android con testers verificados para el requisito de 14 testers en Google Play, con feed de Circles, votos ARE-UP/ARE-Down y GitHub OAuth y PAT.',
      nav: {
        feed: 'Feed',
        groups: 'Grupos',
        messages: 'Mensajes',
        workspace: 'Workspace',
        github: 'GitHub y APK',
        compliance: 'Reglas Play',
        analytics: 'Analítica y RGPD',
        docs: 'Documentación',
        profile: 'Perfil',
        more: 'Más',
      },
      mobileNavAria: 'Navegación móvil',
      mainNavAria: 'Navegación principal',
      profileLoadError: 'No se pudo cargar el perfil.',
      signInAbortedError: 'El inicio de sesión con Google fue cancelado o bloqueado.',
      workspaceSessionEndedError: 'La sesión de Workspace ha terminado. Vuelve a iniciar sesión para continuar.',
      signOutError: 'No se pudo cerrar la sesión.',
      shareMilestone: '¡{count}/{target} testers en la prueba cerrada de Google Play!',
      shareReadyFor: 'Listo para compartir:',
      postOnX: 'Publicar en X',
      shareOnLinkedIn: 'Compartir en LinkedIn',
      oauthCardTitle: 'Conectar cuenta OAuth 2.0',
      oauthCardDesc:
        'Inicia sesión con Google para publicar apps, unirte a pruebas, escribir reseñas y usar Google Workspace.',
      notifsTitle: 'Notificaciones en tiempo real',
      notifsNewCount: '{count} nuevas',
      notifsSignedOut:
        'Al iniciar sesión verás aquí nuevas solicitudes de prueba, aprobaciones y eventos en tiempo real.',
      notifsEmpty: 'Sin notificaciones nuevas.',
      markNotifReadAria: 'Marcar notificación {title} como leída',
      campaignsTitle: 'Campañas de prueba activas',
      campaignsEmpty: 'Aún no hay campañas activas.',
    },
    feed: {
      heroAlt: 'Red de pruebas para desarrolladores PlayCircle 14',
      heroTitle: 'Testers Indie reales para tu lanzamiento en Google Play',
      heroSubtitle:
        'Supera el requisito de 14 testers de forma honesta con feedback verificado, asignación automática de cohortes y cumplimiento Play.',
      welcomeTitle: '¿Nuevo en PlayCircle?',
      welcomeText: 'Descubre apps indie en el feed, comparte novedades o presenta tu proyecto.',
      welcomeExplore: 'Descubrir apps',
      welcomeSubmit: 'Presentar un proyecto para pruebas',
      welcomeDismissAria: 'Ocultar bienvenida',
      closeForm: 'Cerrar formulario',
      submitApp: 'Enviar app',
      composerTitle: 'Presentar nueva app para prueba cerrada de 14 días',
      targetTestersGoal: 'Objetivo: 14 testers verificados',
      appNameLabel: 'Nombre de la app',
      appNamePlaceholder: 'ej. FocusFlow Timer',
      packageNameLabel: 'Android Package Name',
      packageNamePlaceholder: 'com.indie.focusflow',
      categoryLabel: 'Categoría de Google Play',
      optInLabel: 'URL Opt-in de Play Console',
      optInPlaceholder: 'https://play.google.com/apps/testing/com.indie.focusflow',
      descLabel: 'Descripción y valor para testers',
      descPlaceholder:
        '¿Qué hace tu app y qué comentarios te ayudan más antes del lanzamiento?',
      focusLabel: 'Enfoque de prueba (opcional)',
      focusPlaceholder: 'ej. Sincronización offline, Modo oscuro, Flujo de login',
      videoLabel: 'Subir vídeo de muestra (.mp4, .webm, .mov)',
      videoUploading: 'Subiendo...',
      videoReady: 'Vídeo listo',
      videoSelect: 'Elegir vídeo',
      githubRepoLabel: 'Repositorio GitHub (opcional, owner/repo)',
      githubRepoPlaceholder: 'ej. indie-studio/focusflow-android',
      apkCollabCheckbox: 'Abierta a desarrollo conjunto de APK (GitHub Workspace)',
      publishing: 'Publicando...',
      publishButton: 'Publicar app en la red',
      allAppsTab: 'Todas las apps',
      forYouTab: 'Para ti (Intereses)',
      searchPlaceholder: 'App, Package ID o categoría...',
      searchAria: 'Buscar apps',
      emptyTitle: 'No se encontraron apps en esta selección.',
      emptySubtitle:
        'Publica tu primera app Android o cambia el filtro de categoría de Play Store.',
      resetFilter: 'Restablecer filtros',
      errVideoUpload: 'Error al subir el vídeo.',
      errTitleMin: 'El título debe tener al menos 2 caracteres.',
      errPackageInvalid: 'Package Name no válido (ej. com.indie.myapp).',
      errOptInInvalid: 'Introduce un enlace Opt-in válido de Google Play.',
      errDescMin: 'La descripción debe tener al menos 10 caracteres.',
      errSubmitFailed: 'No se pudo enviar la app.',
    },
    circles: {
      sectionTitle: 'Circles — Flujo de la comunidad',
      sectionSubtitle:
        'Comparte mensajes con #hashtags, imagen, enlace o app vinculada opcionales. Se muestran hasta los 10 Circles más recientes.',
      composerTitle: 'Enviar nuevo Circle',
      bodyPlaceholder:
        'Comparte una actualización, hito de lanzamiento o duda de prueba (opcional con #hashtag)...',
      hashtagsLabel: 'Hashtags (opcional)',
      hashtagsPlaceholder: '#indiedev #googleplay #android',
      linkLabel: 'Enlace (opcional, https://...)',
      linkPlaceholder: 'https://tu-app.dev/changelog',
      appSelectLabel: 'Vincular una de tus apps (opcional)',
      appSelectNone: 'No vincular ninguna app',
      imageLabel: 'Imagen o Vídeo (opcional, máx 5MB)',
      imageUploadBtn: 'Subir imagen/vídeo',
      imageUploading: 'Subiendo archivo...',
      imageReady: 'Archivo adjunto',
      imageUrlPlaceholder: 'O URL segura de imagen/vídeo (https://...)',
      removeImage: 'Quitar archivo',
      trendingHashtags: 'Hashtags en tendencia (24h)',
      fileSizeError: 'El tamaño máximo de archivo es 5MB.',
      videoUploadBtn: 'Subir vídeo',
      videoUploading: 'Subiendo vídeo...',
      videoReady: 'Vídeo adjunto',
      removeVideo: 'Eliminar vídeo',
      sendCircleBtn: 'Enviar nuevo Circle',
      sendingCircle: 'Enviando Circle...',
      activeTagFilter: 'Filtro de hashtag activo:',
      clearFilter: 'Quitar filtro',
      emptyTitle: 'Aún no hay Circles publicados.',
      emptySubtitle: 'Envía el primer Circle desde el formulario superior.',
      loadMoreBtn: 'Cargar más mensajes',
      showingCount: 'Mostrando los {shown} Circles más recientes',
      areUpLabel: 'ARE-UP',
      areDownLabel: 'ARE-Down',
      areUpAria: 'ARE-UP (positivo) para {author}',
      areDownAria: 'ARE-Down (negativo) para {author}',
      commentsLabel: '{count} Comentarios',
      openDetailHint: 'Abrir Circle',
      backToMainBtn: 'Volver a la página principal',
      detailHeading: 'Vista de detalle del Circle',
      linkedAppLabel: 'App vinculada:',
      openAppTestBtn: 'Abrir panel de prueba',
      openLinkBtn: 'Abrir enlace',
      commentsHeading: 'Comentarios ({count})',
      commentPlaceholder: 'Escribe un comentario sobre este Circle...',
      commentSubmitBtn: 'Enviar comentario',
      noCommentsYet: 'Aún no hay comentarios en este Circle.',
      signInToPost: 'Inicia sesión con Google para enviar un nuevo Circle.',
      signInToVote: 'Inicia sesión para votar con ARE-UP o ARE-Down.',
      signInToComment: 'Inicia sesión con Google para comentar.',
      errBodyMin: 'Escribe un texto para tu Circle.',
      errInvalidImageUrl: 'Introduce una URL de imagen válida (https://... o imagen subida).',
      errInvalidLinkUrl: 'Introduce una URL válida (http:// o https://).',
      errImageUpload: 'Error al subir la imagen.',
      errPostFailed: 'No se pudo enviar el Circle.',
      errVoteFailed: 'No se pudo guardar la valoración.',
      errCommentMin: 'Escribe un comentario.',
      errCommentFailed: 'No se pudo enviar el comentario.',
      msgCircleSent: 'Tu nuevo Circle ha sido publicado.',
    },
    card: {
      statusRecruiting: 'Buscando testers',
      statusActive14d: 'Prueba 14 días activa',
      statusCompleted: '14 días completados',
      statusArchived: 'Archivada',
      testingFocus: 'Foco de prueba:',
      apkCollabOpen: 'Colaboración APK abierta',
      previewVideo: 'Vídeo de muestra',
      progressLabel: 'Progreso 14 Testers Play',
      progressTesters: '{count} / {target} testers ({pct}%)',
      upvoteAria: 'Voto de calidad para {title}',
      commentsAria: 'Comentarios y reseñas para {title}',
      discussionCount: '{count} Debate',
      shareXAria: 'Compartir {title} en X',
      shareLinkedInAria: 'Compartir {title} en LinkedIn',
      joining: 'Uniéndose...',
      joinTest: 'Unirse a prueba',
      testCockpit: 'Panel de prueba',
    },
    detail: {
      backToFeed: 'Volver al feed',
      openPlayOptIn: 'Abrir Play Opt-in',
      developerPrefix: 'Desarrollador:',
      messageDeveloper: 'Escribir al dev',
      requestApkCollab: 'Solicitar collab APK',
      joinAsTester: 'Unirse como tester',
      githubRepoLabel: 'Repositorio GitHub:',
      openForApkCollab: '· Abierta a colaboración APK',
      openInGithubWorkspace: 'Abrir en GitHub Workspace',
      collabFormTitle: 'Solicitar desarrollo conjunto de APK para “{title}”',
      collabPlaceholder:
        'Describe brevemente cómo quieres colaborar en el APK, código o workflow de GitHub Actions...',
      sendRequest: 'Enviar solicitud',
      cohortHeading: 'Cohortes de testers y seguimiento 14 días ({count} / {target})',
      autoAssign: 'Auto-asignar ({count} coincidencias)',
      sendKickoffGmail: 'Enviar inicio por Gmail',
      emailSubjectTemplate: 'Inicio de prueba: {title} ({pkg})',
      emailBodyTemplate:
        'Hola Beta Tester,\n\nLa prueba cerrada de 14 días para "{title}" comienza ahora.\nEnlace Opt-in: {url}\nFoco de prueba: {focus}\n\n¡Muchas gracias por tu feedback constructivo!',
      signInForCohorts:
        'Inicia sesión con Google para ver o unirte a las cohortes de testers registradas.',
      noTestersYet:
        'Aún no hay testers registrados. Usa la asignación automática o invita beta testers.',
      colTester: 'Tester',
      colGroup: 'Grupo',
      colStatus: 'Estado',
      colActiveDays: 'Días activos',
      colAction: 'Acción',
      defaultGroup: 'Estándar',
      approveTester: 'Aprobar',
      logDay: '+1 Día prueba',
      reviewsHeading: 'Reseñas de testers verificados ({count})',
      approvedPrompt: 'Eres tester aprobado — publica tu reseña constructiva',
      starsAria: '{count} estrellas',
      devicePlaceholder: 'Dispositivo y SO (ej. Pixel 8 · Android 15)',
      feedbackPlaceholder:
        'Comentarios constructivos sobre onboarding, UI, rendimiento y cumplimiento Play...',
      bugPlaceholder:
        'Opcional: Errores / pasos de reproducción (también se registra en el monitor)',
      liveQualityTitle: 'Puntuación de calidad en vivo (Objetivo Top Tester)',
      publishReview: 'Publicar reseña',
      onlyApprovedNote:
        'Solo los testers aprobados de esta app pueden publicar reseñas formales (protegido por reglas Firestore).',
      noReviewsYet: 'Aún no hay reseñas de testers.',
      bugReportPrefix: 'Reporte de error:',
      commentsHeading: 'Comentarios de la comunidad ({count})',
      commentPlaceholder: 'Escribe una pregunta o nota sobre la app...',
      msgRegistered:
        'Solicitud registrada vía OAuth 2.0. Tras la aprobación podrás escribir reseñas.',
      errJoinFailed: 'Error en el registro.',
      errNoCandidates: 'No se encontraron más testers compatibles en la base de datos.',
      msgAssigned: '{count} testers asignados automáticamente según intereses y dispositivo.',
      errAssignFailed: 'Error en la asignación.',
      msgApproved: '{name} fue aprobado.',
      errApproveFailed: 'Error al aprobar.',
      msgDayLogged: 'Día de prueba {days}/14 registrado.',
      errLogDayFailed: 'No se pudo registrar el día.',
      errReviewMin: 'Escribe al menos 10 caracteres de feedback constructivo.',
      msgReviewSaved:
        'Reseña guardada: +{qp} puntos de calidad y +{xp} XP para tu rango Top Tester.',
      errReviewFailed: 'No se pudo guardar la reseña.',
      errCollabMin: 'Introduce al menos 5 caracteres para tu solicitud de colaboración APK.',
      msgCollabSent:
        'Solicitud APK enviada a {owner}. Al aceptarla se desbloqueará el workspace GitHub compartido.',
      errCollabFailed: 'Error al enviar la solicitud.',
      errCommentFailed: 'Error al comentar.',
      gaugeTitle: 'Objetivo de 14 testers (Prueba cerrada)',
      gaugeTargetReached: 'Objetivo alcanzado: listo para seguimiento de 14 días',
      gaugeRemaining: 'Faltan {count} testers para el objetivo',
      gaugeActiveApproved: 'Activos y aprobados',
      gaugePending: 'Pendientes',
      gaugeRemainingSlots: 'Plazas libres',
      gaugeCompletedDays: '{count} testers completaron 14 días',
      gaugeOfTarget: '{percent}% del objetivo de {target} testers',
      gaugeAriaLabel: 'Medidor de progreso de testers: {current} de {target} testers ({percent}%)',
    },
    compliance: {
      tabCompliance: 'Reglas Play y Validador',
      tabDocs: 'Documentación y API',
      coverAlt: 'Directrices de envío de Google Play Store',
      heroTitle: 'Cumplimiento oficial de Google Play',
      heroSubtitle:
        'Requisitos verificados para la prueba cerrada de 14 días y la solicitud de acceso a producción en Google Play Console.',
      validatorTitle: 'Verificación previa interactiva de Play Console',
      criteriaMet: '{passed} / {total} criterios cumplidos · {status}',
      readyLabel: 'Listo para revisión',
      checkRequiredLabel: 'Revisar campos obligatorios',
      pkgLabel: 'Android Package Name',
      optInLabel: 'URL Opt-in de Play',
      privacyLabel: 'Política de privacidad (HTTPS)',
      privacyPlaceholder: 'https://tudominio.com/privacidad',
      deletionLabel: 'URL eliminación de cuenta (HTTPS)',
      deletionPlaceholder: 'https://tudominio.com/eliminar-cuenta',
      targetApiLabel: 'Target API Level',
      activeTestersLabel: 'Testers activos',
      consecutiveDaysLabel: 'Días consecutivos',
      dataSafetyCheck: 'Formulario Data Safety',
      targetAudienceCheck: 'Declaración de público objetivo y familias',
      iarcCheck: 'Clasificación de edad IARC',
      reviewerCheck: 'Acceso a la app para revisores de Google',
      demoVideoCheck: 'Vídeo de muestra disponible',
      policyButton: 'Política',
      policyButtonAria: 'Ver política Play para {label}',
      severityBlocker: 'Obligatorio',
      severityRecommended: 'Recomendado',
      guidelinesHeading: 'Requisitos confirmados de Google Play',
      ruleLabel: 'Regla:',
      docsHeading: 'Documentación de la plataforma y guía de uso',
      docsSubtitle:
        'Guía completa para desarrolladores, beta testers, administradores y consumidores de API.',
      restRefHeading: 'Referencia de endpoints REST API',
      colMethodPath: 'Método y Ruta',
      colAuth: 'Auth',
      colFunction: 'Función',
      authPublic: 'Público',
      authBearer: 'Bearer Key',
      authPassphrase: 'Frase clave',
      authAdmin: 'Admin/Sesión',
      fnHealth: 'Estado del sistema y verificación OpenSSL AES-256-GCM',
      fnAnalytics: 'Métricas analíticas externas y estadísticas de exportación',
      fnExport: 'Anonimización RGPD y exportación OpenSSL AES-256-GCM',
      fnDecrypt: 'Descifrado y verificación de un paquete AES-256-GCM',
      fnBackups: 'Listar y crear copias de seguridad AES-256-GCM automáticas',
    },
    profile: {
      createTitle: 'Crear perfil de desarrollador y tester',
      createSubtitle:
        'Vincula tu cuenta de Google para mostrar tu perfil de Play Developer, ganar insignias y ser encontrado como tester verificado.',
      topTesterBadge: 'Top Tester',
      rolePrefix: 'Rol:',
      metricXp: 'XP',
      metricQp: 'Pts Calidad',
      metricAvg: 'Media Feedback',
      metricTests: 'Pruebas',
      metricReviews: 'Reseñas',
      metricApps: 'Apps',
      labelDisplayName: 'Nombre visible',
      labelHandle: 'Usuario',
      labelAvatar: 'URL de avatar (opcional)',
      labelDevId: 'ID de desarrollador Google Play (opcional)',
      placeholderDevId: 'ej. Dev-ID 689123456',
      labelPlayUrl: 'Página de desarrollador Play Store (opcional)',
      labelDevice: 'Dispositivo de prueba',
      placeholderDevice: 'ej. Pixel 8',
      labelAndroid: 'Versión de Android',
      placeholderAndroid: 'ej. Android 15',
      labelBio: 'Presentación breve (bio y datos opcionales)',
      placeholderBio: '¿Qué apps desarrollas o qué revisas al probar?',
      labelInterests: 'Intereses de prueba para asignación automática (máx. 10)',
      saveProfile: 'Guardar perfil',
      saveSuccess: 'Perfil de desarrollador y tester actualizado.',
      saveFailed: 'Error al guardar.',
      rewardsEmblemAlt: 'Emblema Tester 14 días',
      rewardsTitle: 'Insignias, estado Top Tester y redes sociales',
      rewardsProgress: 'Top Tester: {qp}/150 pts de calidad · {reviews}/3 reseñas verificadas',
      shareAllAchievements: 'Compartir logros en X / LinkedIn',
      shareReadyTitle: 'Listo para compartir: {label}',
      profileAndBadgesLabel: 'Perfil de Tester e Insignias',
      postOnX: 'Publicar en X (Twitter)',
      shareOnLinkedIn: 'Compartir en LinkedIn',
      unlocked: 'Desbloqueada',
      shareBadge: 'Compartir insignia',
      directoryTitle: 'Directorio de testers para futuras betas ({count})',
      exportCsv: 'Exportar CSV RGPD',
      filterSearchPlaceholder: 'Nombre, usuario o dispositivo...',
      filterOsPlaceholder: 'Filtro SO (ej. Android 15)',
      filterMinXpPlaceholder: 'XP mín.',
      colMember: 'Miembro',
      colDeviceOs: 'Dispositivo / SO',
      colInterests: 'Intereses',
      colXp: 'XP',
      colContact: 'Contacto',
      noTestersFound: 'No se encontraron perfiles de testers.',
      chatButton: 'Chat',
    },
    github: {
      title: 'GitHub OAuth 2.0, Repositorios y Colaboración APK',
      subtitle:
        'Conecta tu cuenta GitHub, vincula repositorios y colabora tras la aceptación en APKs, releases y workflows de GitHub Actions.',
      checkStatus: 'Comprobar estado',
      disconnect: 'Desconectar GitHub',
      connectButton: 'Conectar con GitHub',
      connectedAs: 'Conectado como @{login}',
      reposLoaded: '{count} repositorios cargados · Perfil sincronizado automáticamente con tu cuenta',
      openProfile: 'Abrir perfil GitHub',
      setupTitle: 'Configuración de GitHub OAuth App requerida (GITHUB_CLIENT_ID & GITHUB_CLIENT_SECRET)',
      setupDesc:
        'Crea una OAuth App en GitHub Developer Settings, añade ambas variables en los secretos y registra exactamente una de estas Authorization Callback URLs:',
      activeCallback: 'Activa:',
      oauthReadyPrefix: 'GitHub OAuth 2.0 está listo. Pulsa en',
      oauthReadyButton: 'Conectar con GitHub',
      oauthReadySuffix: 'para vincular tus repositorios y workflows de GitHub Actions de forma segura.',
      signInTitle: 'Conecta tu cuenta Google para colaboraciones APK',
      signInSubtitle:
        'Inicia sesión para vincular repositorios a tus apps, solicitar colaboraciones APK y abrir workspaces compartidos.',
      linkFormTitle: 'Vincular repositorio GitHub a tu app',
      noAppsYet: 'Publica primero una app en el feed para asignarle un repositorio GitHub.',
      ownAppLabel: 'Tu app',
      selectFromReposLabel: 'Elegir de tus repositorios GitHub',
      selectRepoPlaceholder: '-- Elegir repositorio --',
      repoPrivate: '(Privado)',
      repoPublic: '(Público)',
      repoInputLabel: 'Repositorio (owner/repo)',
      repoPlaceholder: 'ej. mi-estudio/focusflow-android',
      collabOpenCheckbox: 'Abrir colaboraciones APK a otros desarrolladores',
      linkRepoButton: 'Vincular repositorio',
      requestFormTitle: 'Solicitar desarrollo conjunto de APK',
      noOtherApps:
        'En cuanto otros desarrolladores publiquen apps, podrás solicitar colaboración APK aquí.',
      targetAppLabel: 'Seleccionar app destino',
      proposalLabel: 'Propuesta para desarrollo conjunto de APK y CI/CD',
      proposalPlaceholder:
        '¿Cómo te gustaría colaborar en el APK (ej. Compose UI, workflow Gradle Release, corrección de bugs)?',
      sending: 'Enviando...',
      requestCollabButton: 'Solicitar colaboración APK',
      workspacesHeading: 'Solicitudes de colaboración y Workspaces APK activos ({count})',
      noWorkspaces:
        'Aún no hay colaboraciones APK. Envía una solicitud o acepta peticiones entrantes.',
      requestFrom: 'Solicitud de {name}',
      ownerLabel: 'Propietario: {name}',
      accept: 'Aceptar',
      decline: 'Rechazar',
      openWorkspace: 'Abrir workspace',
      sharedWorkspaceHeading: 'Workspace compartido GitHub y APK · {title}',
      openRepoOnGithub: 'Abrir repositorio en GitHub',
      ownerCanLinkRepo:
        'El propietario de la app puede vincular arriba un repositorio GitHub para integrar Actions y releases APK.',
      linkedRepoConnectPrompt:
        'Repositorio vinculado: {repo}. Conecta arriba tu GitHub para cargar workflows, runs y releases APK.',
      connectGithubShort: 'Conectar GitHub',
      loadingRepoDetails: 'Cargando repositorio, workflows y releases APK desde GitHub...',
      statBranch: 'Rama',
      statLanguage: 'Lenguaje',
      statOpenIssues: 'Issues abiertas',
      statLinkedWorkflows: 'Workflows vinculados',
      workflowsHeading: 'Vincular y ejecutar workflows de GitHub Actions',
      noWorkflows: 'No se encontraron archivos `.github/workflows/*.yml` en el repositorio.',
      workflowStatus: 'Estado:',
      workflowLinked: 'Vinculado al workspace',
      workflowLink: 'Vincular al workspace',
      triggerWorkflow: 'Ejecutar',
      releasesHeading: 'Releases APK / AAB y ejecuciones de GitHub Actions',
      releaseArtifactsTitle: 'Artefactos Release APK / AAB',
      noReleases: 'No hay releases publicados en GitHub.',
      recentRunsTitle: 'Últimas ejecuciones de GitHub Actions',
      noRuns: 'No hay ejecuciones de Actions.',
      sharedNotesLabel: 'Notas compartidas de arquitectura APK y releases',
      sharedNotesPlaceholder: 'Configuración de firma, flags Gradle, APKs de prueba, workflows...',
      saveNotes: 'Guardar notas',
      taskBoardHeading: 'Tablero compartido de desarrollo APK ({count})',
      taskTitlePlaceholder: 'Nueva tarea de desarrollo o build APK...',
      taskWorkflowPlaceholder: 'Opcional: Nombre workflow',
      addTaskButton: 'Tarea',
      statusTodo: 'Pendiente',
      statusInProgress: 'En progreso',
      statusDone: 'Completada',
      confirmDispatchTitle: '¿Ejecutar workflow de GitHub Actions?',
      confirmDispatchDesc:
        'El workflow seleccionado se lanzará directamente mediante tu cuenta GitHub conectada (workflow_dispatch).',
      confirmDispatchButton: 'Lanzar workflow',
      msgConnected: 'Cuenta GitHub @{login} conectada correctamente.',
      msgDisconnected: 'Sesión de GitHub cerrada.',
      msgRepoLinked: 'Repositorio {repo} vinculado a tu app.',
      msgCollabSent: 'Solicitud de colaboración APK enviada para "{title}".',
      msgAccepted: 'Colaboración aceptada para "{title}" — workspace compartido activo.',
      msgDeclined: 'Solicitud rechazada.',
      msgWorkflowRemoved: 'Workflow "{name}" quitado del workspace.',
      msgWorkflowAdded: 'Workflow "{name}" vinculado directamente al workspace.',
      msgNotesSaved: 'Notas compartidas del workspace guardadas.',
      msgWorkflowDispatched: 'Workflow "{name}" iniciado en la rama {ref}.',
      errCheckFailed: 'No se pudo verificar la conexión con GitHub.',
      errSyncFailed: 'Falló la sincronización con GitHub.',
      errOAuthCancelled: 'GitHub OAuth fue cancelado.',
      errRepoDetails: 'No se pudieron obtener detalles del repositorio GitHub.',
      errOAuthStart: 'No se pudo iniciar GitHub OAuth.',
      errDisconnect: 'Error al desconectar.',
      errRepoFormat: 'Indica el repositorio en formato owner/repository.',
      errLinkFailed: 'Error al vincular repositorio.',
      errSelectApp: 'Selecciona una app para la colaboración APK.',
      errMsgMin: 'Describe tu propuesta de colaboración APK (mínimo 5 caracteres).',
      errSendFailed: 'No se pudo enviar la solicitud.',
      errRespondFailed: 'Error al responder.',
      errWorkflowLink: 'Error al vincular workflow.',
      errNotesFailed: 'No se pudieron guardar las notas.',
      errTaskFailed: 'No se pudo crear la tarea.',
      errDispatchFailed: 'Error al ejecutar el workflow.',
      patTitle: 'Conectar con Token de GitHub / Personal Access Token (PAT)',
      patDesc:
        'Como alternativa al inicio con OAuth en GitHub.com, introduce directamente un Personal Access Token de GitHub (Classic o Fine-grained con acceso a repositorios).',
      patInputLabel: 'Token de GitHub / PAT',
      patInputPlaceholder: 'ghp_... o github_pat_...',
      patShow: 'Mostrar token',
      patHide: 'Ocultar token',
      patConnectBtn: 'Conectar con PAT',
      patConnecting: 'Verificando token...',
      patSecurityNote:
        'Aviso de seguridad: Tu token se envía por TLS al servidor, se mantiene solo en memoria tras una cookie HttpOnly y nunca se guarda en Firestore ni en el navegador.',
      authMethodOAuth: 'GitHub OAuth 2.0',
      authMethodPat: 'Token de acceso personal GitHub (PAT)',
      errPatEmpty: 'Introduce un Token / PAT válido de GitHub.',
      errPatConnectFailed: 'No se pudo verificar el PAT de GitHub.',
      msgPatConnected: 'Cuenta de GitHub @{login} conectada con Token de Acceso Personal.',
    },
    groups: {
      tabGroups: 'Grupos privados y públicos',
      tabDm: 'Mensajes directos (1:1)',
      createGroupButton: 'Crear grupo',
      newGroupTitle: 'Crear nuevo grupo de testers',
      groupNamePlaceholder: 'Nombre del grupo (ej. Círculo Beta Productividad)',
      groupDescPlaceholder: 'Descripción del público o criterios de prueba...',
      privateCheckbox: 'Grupo privado (solo miembros leen el chat)',
      saveGroupButton: 'Guardar grupo',
      availableGroups: 'Grupos disponibles ({count})',
      noGroups: 'Aún no hay grupos. Crea una cohorte privada o abierta.',
      membersCount: '{count} miembros',
      privateLabel: 'Privado',
      publicLabel: 'Público',
      openChat: 'Abrir chat',
      joinAndOpen: 'Unirse y abrir',
      groupChatTitle: 'Chat del grupo',
      selectGroupPrompt: 'Elige un grupo a la izquierda para leer los mensajes.',
      noGroupMessages: 'Todavía no hay mensajes en este grupo.',
      groupMsgPlaceholder: 'Mensaje al grupo...',
      activeChats: 'Chats activos',
      signInPrompt: 'Inicia sesión primero con Google.',
      noDmYet: 'Aún no hay mensajes directos.',
      communityMembers: 'Escribir a miembros de la comunidad',
      privateChatWith: 'Chat privado: {name}',
      privateChatArea: 'Área de chat privado',
      selectConvPrompt: 'Selecciona una conversación o miembro a la izquierda.',
      dmPlaceholder: 'Escribir mensaje directo...',
      errNameMin: 'El nombre del grupo debe tener al menos 2 caracteres.',
      errCreateFailed: 'No se pudo crear el grupo.',
      errJoinFailed: 'No se pudo unir al grupo.',
      errSendMsgFailed: 'No se pudo enviar el mensaje.',
      errOpenChatFailed: 'No se pudo abrir el chat.',
      errDmFailed: 'Error al enviar mensaje.',
    },
    workspace: {
      introTitle: 'Integración Google Workspace (OAuth 2.0)',
      introSubtitle:
        'Los permisos de Google solo se solicitan al usar el servicio correspondiente: Gmail, Drive, Tasks, Forms o Contactos.',
      signInAndConnect: 'Entrar con Google y conectar Workspace',
      hubTitle: 'Google Workspace Hub',
      connectedSummary:
        'Conectado como {name} (@{handle}) · Llamadas API reales con confirmación del usuario',
      gmailTitle: 'Gmail: Aviso automático de inicio de prueba',
      checkInbox: 'Comprobar bandeja',
      emailToPlaceholder: 'Correo del destinatario (ej. de contactos)',
      emailSubjectPlaceholder: 'Asunto: Inicio de prueba de tu app Play',
      emailBodyPlaceholder: 'Mensaje con enlace Opt-in de Play...',
      sendEmailConfirmBtn: 'Enviar correo (con confirmación)',
      noSubject: '(Sin asunto)',
      confirmEmailTitle: '¿Enviar mensaje por Gmail?',
      confirmEmailDesc:
        'Esta acción enviará un correo real desde tu cuenta Gmail conectada al tester indicado.',
      detailTo: 'Para:',
      detailSubject: 'Asunto:',
      gmailSentMsg: 'Correo enviado vía Gmail (ID: {id}).',
      gmailLoadedMsg: '{count} mensajes recientes de Gmail cargados.',
      driveTitle: 'Archivos en Google Drive',
      loadFiles: 'Cargar archivos',
      driveFileAria: 'Seleccionar archivo para Google Drive',
      uploadButton: 'Subir',
      confirmDriveTitle: '¿Subir archivo a Google Drive?',
      confirmDriveDesc:
        'El archivo seleccionado (vídeo, nota APK o copia) se subirá a tu Google Drive.',
      detailFile: 'Archivo:',
      detailSize: 'Tamaño:',
      driveLoadedMsg: '{count} archivos de Drive obtenidos.',
      driveUploadedMsg: 'Guardado en Google Drive: {name}',
      contactsTitle: 'Contactos de Google (Invitar testers)',
      fetchContacts: 'Cargar contactos',
      contactsEmpty:
        'Pulsa "Cargar contactos" para seleccionar beta testers conocidos para invitaciones Gmail.',
      useForEmail: 'Elegir para correo',
      contactsLoadedMsg: '{count} contactos con correo encontrados.',
      tasksTitle: 'Google Tasks: Lista de 14 días',
      loadTasks: 'Cargar tareas',
      defaultTaskTitle: 'Revisar cohorte Play Opt-in de 14 días',
      confirmTaskTitle: '¿Crear tarea en Google Tasks?',
      confirmTaskDesc: 'Crea una nueva tarea de prueba en tu lista predeterminada de Google Tasks.',
      detailTask: 'Tarea:',
      createTaskBtn: 'Crear',
      tasksLoadedMsg: '{count} tareas cargadas desde Google Tasks.',
      taskCreatedMsg: 'Tarea creada: {title}',
      taskNotes: 'Creado desde PlayCircle 14 Workspace Hub',
      formsTitle: 'Google Forms: Encuesta para testers',
      defaultAppOption: 'Tu app en la red',
      createFormBtn: 'Crear formulario',
      confirmFormTitle: '¿Crear formulario de feedback en Google Forms?',
      confirmFormDesc:
        'Crea un nuevo formulario de Google Forms con 3 preguntas estándar de beta testing en tu cuenta.',
      formCreatedMsg: 'Google Form creado (ID: {id}).',
      openForm: 'Abrir formulario',
      responsesReceived: 'Respuestas recibidas:',
      refreshResponses: 'Actualizar respuestas',
      errApiFailed: 'Falló la solicitud a Google Workspace.',
    },
    analytics: {
      title: 'Analítica, Monitor de errores, RBAC y Exportación RGPD',
      subtitle:
        'Métricas reales de la plataforma, cifrado OpenSSL AES-256-GCM y control de acceso por roles',
      activeLabel: 'Activo',
      inactiveLabel: 'Inactivo',
      kpiApps: 'Apps enviadas',
      kpiUsers: 'Usuarios registrados',
      kpiSlots: 'Plazas de prueba',
      kpiGoalReached: 'Meta 14 testers',
      chartTitle: 'Campañas por categoría de Play Store',
      chartEmpty: 'La distribución real por categorías aparecerá aquí al publicar apps.',
      dsgvoTitle: 'Anonimización RGPD y Exportación OpenSSL AES-256-GCM',
      exportFormatLabel: 'Formato de exportación',
      formatEncryptedJson: 'Cifrado AES-256-GCM (OpenSSL)',
      formatAnonymizedJson: 'JSON anonimizado (RGPD)',
      formatAnonymizedCsv: 'CSV anonimizado (RGPD)',
      passphraseLabel: 'Frase clave AES-256 (mín. 8 caracteres, scrypt + tag GCM)',
      passphrasePlaceholder: 'Introduce una frase clave segura...',
      generateReportBtn: 'Generar informe RGPD',
      downloadFileBtn: 'Descargar archivo',
      verifyDecryptBtn: 'Verificar descifrado',
      decryptedVerifiedLabel: 'Texto descifrado y verificado:',
      backupsTitle: 'Copias de seguridad (AES-256)',
      createSnapshotBtn: 'Guardar snapshot',
      noBackups: 'Aún no hay copias de seguridad.',
      downloadBackup: 'Descargar',
      rbacTitle: 'Control de acceso (RBAC)',
      rbacRoleAria: 'Seleccionar rol RBAC',
      saveRbacBtn: 'Guardar matriz en Firestore',
      adminOnlyRbac: 'Solo los administradores pueden modificar las reglas RBAC.',
      errorsTitle: 'Registro de errores y eventos ({count})',
      apiRequests: 'Peticiones API:',
      errSourcePlaceholder: 'Origen / Package',
      sevInfo: 'Info',
      sevWarning: 'Aviso',
      sevCritical: 'Crítico',
      errMsgPlaceholder: 'Registrar mensaje de error...',
      logErrorBtn: 'Registrar error',
      noOpenErrors: 'No hay errores abiertos registrados.',
      markResolvedBtn: 'Marcar resuelto',
      msgRbacSaved: 'Permisos RBAC guardados para "{role}".',
      errAdminOnlyRbac: 'Solo los administradores pueden guardar roles RBAC en Firestore.',
      errRbacSaveFailed: 'Error al guardar RBAC.',
      msgExportEncrypted: 'Exportación OpenSSL AES-256-GCM creada ({count} registros anonimizados).',
      msgExportCsv: 'Exportación CSV anonimizada creada ({count} registros).',
      msgExportJson: 'Exportación JSON anonimizada creada ({count} registros).',
      errExportFailed: 'Error en exportación RGPD.',
      errDecryptFailed: 'Error al descifrar.',
      msgBackupCreated: 'Copia cifrada creada: {filename} ({bytes} bytes)',
      errBackupFailed: 'Error al crear copia de seguridad.',
      msgErrorLogged: 'Error registrado en el monitor.',
      errErrorLogFailed: 'No se pudo guardar el informe de error.',
    },
  },
  fr: {
    common: {
      brand: 'PlayCircle 14',
      languageMenuLabel: 'Choisir la langue',
      selectLanguage: 'Langue du site',
      close: 'Fermer',
      cancel: 'Annuler',
      send: 'Envoyer',
      save: 'Enregistrer',
      saving: 'Enregistrement...',
      confirmAndRun: 'Confirmer et exécuter',
      closeDialog: 'Fermer la fenêtre',
      signInWithGoogle: 'Se connecter avec Google',
      signIn: 'Connexion',
      signOut: 'Déconnexion',
      loading: 'Chargement...',
      all: 'Tout',
      open: 'Ouvrir',
      loadErrorTitle: 'Erreur système interceptée',
      reloadPage: 'Recharger',
      unexpectedError: 'Une erreur applicative inattendue est survenue.',
    },
    app: {
      documentTitle: 'PlayCircle 14 — Réseau Indie de Tests Google Play & Circles',
      metaDescription:
        'PlayCircle 14 relie les développeurs Android indépendants à des bêta-testeurs vérifiés pour les 14 testeurs Google Play, avec flux Circles, votes ARE-UP/ARE-Down et espaces GitHub OAuth & PAT.',
      nav: {
        feed: 'Fil',
        groups: 'Groupes',
        messages: 'Messages',
        workspace: 'Workspace',
        github: 'GitHub & APK',
        compliance: 'Règles Play',
        analytics: 'Analytics & RGPD',
        docs: 'Documentation',
        profile: 'Profil',
        more: 'Plus',
      },
      mobileNavAria: 'Navigation mobile',
      mainNavAria: 'Navigation principale',
      profileLoadError: 'Impossible de charger le profil.',
      signInAbortedError: 'Connexion Google annulée ou bloquée.',
      workspaceSessionEndedError: 'La session Workspace est terminée. Reconnectez-vous pour continuer.',
      signOutError: 'La déconnexion a échoué.',
      shareMilestone: '{count}/{target} testeurs dans le test fermé Google Play !',
      shareReadyFor: 'Prêt à partager pour',
      postOnX: 'Publier sur X',
      shareOnLinkedIn: 'Partager sur LinkedIn',
      oauthCardTitle: 'Connecter un compte OAuth 2.0',
      oauthCardDesc:
        'Connectez-vous via Google pour soumettre des apps, rejoindre des tests, rédiger des avis et utiliser Google Workspace.',
      notifsTitle: 'Notifications en temps réel',
      notifsNewCount: '{count} nouvelles',
      notifsSignedOut:
        'Après connexion, les demandes de test, validations et événements s’afficheront ici en temps réel.',
      notifsEmpty: 'Aucune nouvelle notification.',
      markNotifReadAria: 'Marquer la notification {title} comme lue',
      campaignsTitle: 'Campagnes de test actives',
      campaignsEmpty: 'Aucune campagne active pour le moment.',
    },
    feed: {
      heroAlt: 'Réseau de test développeurs PlayCircle 14',
      heroTitle: 'De vrais testeurs Indie pour votre lancement Google Play',
      heroSubtitle:
        'Franchissez le cap des 14 testeurs grâce à des retours vérifiés, une attribution automatique de cohortes et la conformité Play.',
      welcomeTitle: 'Nouveau sur PlayCircle ?',
      welcomeText: 'Découvrez des apps indie dans le fil communautaire, partagez vos nouvelles ou présentez votre projet.',
      welcomeExplore: 'Découvrir les apps',
      welcomeSubmit: 'Proposer un projet à tester',
      welcomeDismissAria: 'Masquer le message de bienvenue',
      closeForm: 'Fermer le formulaire',
      submitApp: 'Soumettre une app',
      composerTitle: 'Présenter une nouvelle app pour le test fermé de 14 jours',
      targetTestersGoal: 'Objectif : 14 testeurs vérifiés',
      appNameLabel: 'Nom de l’app',
      appNamePlaceholder: 'ex. FocusFlow Timer',
      packageNameLabel: 'Android Package Name',
      packageNamePlaceholder: 'com.indie.focusflow',
      categoryLabel: 'Catégorie Google Play',
      optInLabel: 'URL Opt-in Play Console',
      optInPlaceholder: 'https://play.google.com/apps/testing/com.indie.focusflow',
      descLabel: 'Description et valeur pour les testeurs',
      descPlaceholder:
        'Que fait votre app et quels retours vous aideront avant la mise en production ?',
      focusLabel: 'Axes de test (optionnel)',
      focusPlaceholder: 'ex. Sync hors ligne, mode sombre, parcours d’inscription',
      videoLabel: 'Importer vidéo de démo (.mp4, .webm, .mov)',
      videoUploading: 'Import en cours...',
      videoReady: 'Vidéo prête',
      videoSelect: 'Choisir une vidéo',
      githubRepoLabel: 'Dépôt GitHub (optionnel, owner/repo)',
      githubRepoPlaceholder: 'ex. indie-studio/focusflow-android',
      apkCollabCheckbox: 'Ouverte au co-développement APK (Workspace GitHub)',
      publishing: 'Publication...',
      publishButton: 'Publier sur le réseau',
      allAppsTab: 'Toutes les apps',
      forYouTab: 'Pour vous (Intérêts)',
      searchPlaceholder: 'App, ID package ou catégorie...',
      searchAria: 'Rechercher des apps',
      emptyTitle: 'Aucune app trouvée pour cette sélection.',
      emptySubtitle:
        'Soumettez votre première app Android ou modifiez le filtre de catégorie Play Store.',
      resetFilter: 'Réinitialiser les filtres',
      errVideoUpload: 'Échec de l’import vidéo.',
      errTitleMin: 'Le titre doit contenir au moins 2 caractères.',
      errPackageInvalid: 'Nom de package invalide (ex. com.indie.myapp).',
      errOptInInvalid: 'Veuillez saisir un lien Opt-in Google Play valide.',
      errDescMin: 'La description doit contenir au moins 10 caractères.',
      errSubmitFailed: 'Impossible de publier l’app.',
    },
    circles: {
      sectionTitle: 'Circles — Flux communautaire',
      sectionSubtitle:
        'Partagez des messages avec #hashtags, image, lien ou app associée en option. Les 10 Circles les plus récents s’affichent en priorité.',
      composerTitle: 'Envoyer un nouveau Circle',
      bodyPlaceholder:
        'Partagez une actualité, un jalon ou une question de test (avec #hashtag optionnel)...',
      hashtagsLabel: 'Hashtags (optionnel)',
      hashtagsPlaceholder: '#indiedev #googleplay #android',
      linkLabel: 'Lien (optionnel, https://...)',
      linkPlaceholder: 'https://votre-app.fr/changelog',
      appSelectLabel: 'Associer l’une de vos apps (optionnel)',
      appSelectNone: 'Aucune app associée',
      imageLabel: 'Image ou Vidéo (optionnel, max 5Mo)',
      imageUploadBtn: 'Importer image/vidéo',
      imageUploading: 'Import du fichier...',
      imageReady: 'Fichier joint',
      imageUrlPlaceholder: 'Ou URL d’image/vidéo sécurisée (https://...)',
      removeImage: 'Retirer le fichier',
      trendingHashtags: 'Hashtags tendances (24h)',
      fileSizeError: 'La taille maximale du fichier est de 5Mo.',
      videoUploadBtn: 'Télécharger vidéo',
      videoUploading: 'Téléchargement...',
      videoReady: 'Vidéo jointe',
      removeVideo: 'Supprimer la vidéo',
      sendCircleBtn: 'Envoyer un nouveau Circle',
      sendingCircle: 'Envoi du Circle...',
      activeTagFilter: 'Filtre hashtag actif :',
      clearFilter: 'Réinitialiser',
      emptyTitle: 'Aucun Circle publié pour le moment.',
      emptySubtitle: 'Envoyez le premier Circle depuis le formulaire ci-dessus.',
      loadMoreBtn: 'Charger plus de messages',
      showingCount: '{shown} Circles les plus récents affichés',
      areUpLabel: 'ARE-UP',
      areDownLabel: 'ARE-Down',
      areUpAria: 'ARE-UP (positif) pour {author}',
      areDownAria: 'ARE-Down (négatif) pour {author}',
      commentsLabel: '{count} Commentaires',
      openDetailHint: 'Ouvrir le Circle',
      backToMainBtn: 'Retour à la page d’accueil',
      detailHeading: 'Détail du Circle',
      linkedAppLabel: 'App associée :',
      openAppTestBtn: 'Ouvrir le cockpit de test',
      openLinkBtn: 'Ouvrir le lien',
      commentsHeading: 'Commentaires ({count})',
      commentPlaceholder: 'Écrire un commentaire sur ce Circle...',
      commentSubmitBtn: 'Envoyer le commentaire',
      noCommentsYet: 'Aucun commentaire pour ce Circle pour le moment.',
      signInToPost: 'Connectez-vous avec Google pour envoyer un nouveau Circle.',
      signInToVote: 'Connectez-vous pour voter avec ARE-UP ou ARE-Down.',
      signInToComment: 'Connectez-vous avec Google pour commenter.',
      errBodyMin: 'Veuillez saisir un message pour votre Circle.',
      errInvalidImageUrl: 'Veuillez indiquer une URL d’image valide (https://... ou image importée).',
      errInvalidLinkUrl: 'Veuillez indiquer une URL valide (http:// ou https://).',
      errImageUpload: 'Échec de l’import de l’image.',
      errPostFailed: 'Impossible d’envoyer le Circle.',
      errVoteFailed: 'Impossible d’enregistrer le vote.',
      errCommentMin: 'Veuillez saisir un commentaire.',
      errCommentFailed: 'Impossible d’envoyer le commentaire.',
      msgCircleSent: 'Votre nouveau Circle a été publié.',
    },
    card: {
      statusRecruiting: 'Testeurs recherchés',
      statusActive14d: 'Test 14 jours actif',
      statusCompleted: '14 jours terminés',
      statusArchived: 'Archivée',
      testingFocus: 'Focus test :',
      apkCollabOpen: 'Collab APK ouverte',
      previewVideo: 'Vidéo de présentation',
      progressLabel: 'Progression 14 Testeurs Play',
      progressTesters: '{count} / {target} testeurs ({pct} %)',
      upvoteAria: 'Vote qualité pour {title}',
      commentsAria: 'Commentaires et avis pour {title}',
      discussionCount: '{count} Discussion',
      shareXAria: 'Partager {title} sur X',
      shareLinkedInAria: 'Partager {title} sur LinkedIn',
      joining: 'Inscription...',
      joinTest: 'Rejoindre le test',
      testCockpit: 'Cockpit de test',
    },
    detail: {
      backToFeed: 'Retour au fil',
      openPlayOptIn: 'Ouvrir Play Opt-in',
      developerPrefix: 'Développeur :',
      messageDeveloper: 'Contacter le dev',
      requestApkCollab: 'Demander collab APK',
      joinAsTester: 'Rejoindre comme testeur',
      githubRepoLabel: 'Dépôt GitHub :',
      openForApkCollab: '· Ouvert à la collaboration APK',
      openInGithubWorkspace: 'Ouvrir dans Workspace GitHub',
      collabFormTitle: 'Demander un co-développement APK pour « {title} »',
      collabPlaceholder:
        'Décrivez brièvement comment vous souhaitez contribuer à l’APK, au code ou au workflow GitHub Actions...',
      sendRequest: 'Envoyer la demande',
      cohortHeading: 'Cohortes de testeurs & suivi 14 jours ({count} / {target})',
      autoAssign: 'Attribution auto ({count} profils)',
      sendKickoffGmail: 'Envoyer lancement via Gmail',
      emailSubjectTemplate: 'Lancement du test : {title} ({pkg})',
      emailBodyTemplate:
        'Bonjour Bêta-Testeur,\n\nLe test fermé de 14 jours pour "{title}" démarre maintenant.\nLien Opt-in Play : {url}\nAxes de test : {focus}\n\nMerci beaucoup pour vos retours constructifs !',
      signInForCohorts:
        'Connectez-vous avec Google pour consulter ou rejoindre les cohortes de testeurs.',
      noTestersYet:
        'Aucun testeur inscrit pour le moment. Lancez l’attribution automatique ou invitez des testeurs.',
      colTester: 'Testeur',
      colGroup: 'Groupe',
      colStatus: 'Statut',
      colActiveDays: 'Jours actifs',
      colAction: 'Action',
      defaultGroup: 'Standard',
      approveTester: 'Approuver',
      logDay: '+1 Jour de test',
      reviewsHeading: 'Avis de testeurs vérifiés ({count})',
      approvedPrompt: 'Vous êtes testeur approuvé — publiez votre retour constructif',
      starsAria: '{count} étoiles',
      devicePlaceholder: 'Appareil & OS (ex. Pixel 8 · Android 15)',
      feedbackPlaceholder:
        'Retours constructifs sur l’accueil, l’UI, les performances et la conformité Play...',
      bugPlaceholder:
        'Optionnel : Anomalies / étapes de reproduction (journalisé dans le suivi)',
      liveQualityTitle: 'Score qualité en direct (Objectif Top Testeur)',
      publishReview: 'Publier l’avis',
      onlyApprovedNote:
        'Seuls les testeurs approuvés de cette app peuvent déposer un avis formel (protégé par les règles Firestore).',
      noReviewsYet: 'Aucun avis de testeur pour le moment.',
      bugReportPrefix: 'Signalement :',
      commentsHeading: 'Commentaires communautaires ({count})',
      commentPlaceholder: 'Poser une question ou laisser une note...',
      msgRegistered:
        'Demande enregistrée via OAuth 2.0. Après validation, vous pourrez rédiger des avis.',
      errJoinFailed: 'Échec de l’inscription.',
      errNoCandidates: 'Aucun autre testeur compatible trouvé dans la base.',
      msgAssigned: '{count} testeurs attribués automatiquement selon leurs intérêts et appareils.',
      errAssignFailed: 'Échec de l’attribution.',
      msgApproved: '{name} a été approuvé.',
      errApproveFailed: 'Échec de la validation.',
      msgDayLogged: 'Jour de test {days}/14 enregistré.',
      errLogDayFailed: 'Impossible d’enregistrer le jour.',
      errReviewMin: 'Veuillez saisir au moins 10 caractères de retour constructif.',
      msgReviewSaved:
        'Avis constructif enregistré : +{qp} pts qualité & +{xp} XP pour votre rang Top Testeur.',
      errReviewFailed: 'Impossible d’enregistrer l’avis.',
      errCollabMin: 'Veuillez saisir au moins 5 caractères pour votre demande APK.',
      msgCollabSent:
        'Demande de collaboration APK envoyée à {owner}. L’acceptation débloque l’espace GitHub partagé.',
      errCollabFailed: 'Échec de l’envoi.',
      errCommentFailed: 'Échec du commentaire.',
      gaugeTitle: 'Objectif 14 testeurs (Test fermé)',
      gaugeTargetReached: 'Objectif atteint — suivi de 14 jours prêt',
      gaugeRemaining: 'Encore {count} testeurs requis',
      gaugeActiveApproved: 'Actifs & approuvés',
      gaugePending: 'En attente',
      gaugeRemainingSlots: 'Places libres',
      gaugeCompletedDays: '{count} testeurs ont terminé les 14 jours',
      gaugeOfTarget: '{percent}% de l’objectif de {target} testeurs',
      gaugeAriaLabel: 'Jauge de progression des testeurs : {current} sur {target} testeurs ({percent}%)',
    },
    compliance: {
      tabCompliance: 'Règles Play & Validateur',
      tabDocs: 'Documentation & API',
      coverAlt: 'Règles de publication Google Play Store',
      heroTitle: 'Conformité officielle Google Play',
      heroSubtitle:
        'Prérequis vérifiés pour le test fermé de 14 jours et l’accès en production sur Google Play Console.',
      validatorTitle: 'Pré-contrôle interactif Play Console',
      criteriaMet: '{passed} / {total} critères validés · {status}',
      readyLabel: 'Prêt pour examen',
      checkRequiredLabel: 'Vérifier les champs requis',
      pkgLabel: 'Android Package Name',
      optInLabel: 'URL Opt-in Play',
      privacyLabel: 'Politique de confidentialité (HTTPS)',
      privacyPlaceholder: 'https://votredomaine.fr/confidentialite',
      deletionLabel: 'URL de suppression de compte (HTTPS)',
      deletionPlaceholder: 'https://votredomaine.fr/supprimer-compte',
      targetApiLabel: 'Target API Level',
      activeTestersLabel: 'Testeurs actifs',
      consecutiveDaysLabel: 'Jours consécutifs',
      dataSafetyCheck: 'Formulaire Data Safety',
      targetAudienceCheck: 'Déclaration Public cible & Familles',
      iarcCheck: 'Classification d’âge IARC',
      reviewerCheck: 'Accès app pour examinateurs Google',
      demoVideoCheck: 'Vidéo de démonstration disponible',
      policyButton: 'Règle',
      policyButtonAria: 'Afficher la règle Play pour {label}',
      severityBlocker: 'Requis',
      severityRecommended: 'Recommandé',
      guidelinesHeading: 'Exigences vérifiées Google Play',
      ruleLabel: 'Règle :',
      docsHeading: 'Documentation & Guide utilisateur',
      docsSubtitle:
        'Guide complet pour développeurs, bêta-testeurs, administrateurs et intégrations API.',
      restRefHeading: 'Référence des points d’accès REST API',
      colMethodPath: 'Méthode & Chemin',
      colAuth: 'Auth',
      colFunction: 'Fonction',
      authPublic: 'Public',
      authBearer: 'Bearer Key',
      authPassphrase: 'Mot de passe',
      authAdmin: 'Admin/Session',
      fnHealth: 'État du système & vérification OpenSSL AES-256-GCM',
      fnAnalytics: 'Métriques analytiques externes & statistiques d’export',
      fnExport: 'Anonymisation RGPD & export OpenSSL AES-256-GCM',
      fnDecrypt: 'Déchiffrement & vérification d’un paquet AES-256-GCM',
      fnBackups: 'Lister et générer des sauvegardes automatisées AES-256-GCM',
    },
    profile: {
      createTitle: 'Créer un profil développeur & testeur',
      createSubtitle:
        'Connectez votre compte Google pour présenter votre profil Play Developer, obtenir des distinctions et être trouvé comme testeur vérifié.',
      topTesterBadge: 'Top Testeur',
      rolePrefix: 'Rôle :',
      metricXp: 'XP',
      metricQp: 'Pts Qualité',
      metricAvg: 'Moy. Retours',
      metricTests: 'Tests',
      metricReviews: 'Avis',
      metricApps: 'Apps',
      labelDisplayName: 'Nom affiché',
      labelHandle: 'Identifiant',
      labelAvatar: 'URL de l’avatar (optionnel)',
      labelDevId: 'ID Développeur Google Play (optionnel)',
      placeholderDevId: 'ex. Dev-ID 689123456',
      labelPlayUrl: 'Page Développeur Play Store (optionnel)',
      labelDevice: 'Appareil de test',
      placeholderDevice: 'ex. Pixel 8',
      labelAndroid: 'Version Android',
      placeholderAndroid: 'ex. Android 15',
      labelBio: 'Présentation rapide (bio & infos facultatives)',
      placeholderBio: 'Quelles apps créez-vous ou sur quoi portez-vous attention en test ?',
      labelInterests: 'Centres d’intérêt pour l’attribution automatique (max. 10)',
      saveProfile: 'Enregistrer le profil',
      saveSuccess: 'Profil développeur et testeur mis à jour.',
      saveFailed: 'Échec de l’enregistrement.',
      rewardsEmblemAlt: 'Emblème Testeur 14 jours',
      rewardsTitle: 'Distinctions, statut Top Testeur & partage social',
      rewardsProgress: 'Top Testeur : {qp}/150 pts qualité · {reviews}/3 avis vérifiés',
      shareAllAchievements: 'Partager sur X / LinkedIn',
      shareReadyTitle: 'Prêt à partager : {label}',
      profileAndBadgesLabel: 'Profil Testeur & Distinctions',
      postOnX: 'Publier sur X (Twitter)',
      shareOnLinkedIn: 'Partager sur LinkedIn',
      unlocked: 'Débloqué',
      shareBadge: 'Partager le badge',
      directoryTitle: 'Annuaire des testeurs pour futurs programmes bêta ({count})',
      exportCsv: 'Exporter CSV RGPD',
      filterSearchPlaceholder: 'Nom, identifiant ou appareil...',
      filterOsPlaceholder: 'Filtre OS (ex. Android 15)',
      filterMinXpPlaceholder: 'XP min.',
      colMember: 'Membre',
      colDeviceOs: 'Appareil / OS',
      colInterests: 'Intérêts',
      colXp: 'XP',
      colContact: 'Contact',
      noTestersFound: 'Aucun profil de testeur correspondant.',
      chatButton: 'Chat',
    },
    github: {
      title: 'GitHub OAuth 2.0, Dépôts & Collaboration APK',
      subtitle:
        'Connectez votre compte GitHub, liez vos dépôts et collaborez après validation sur les APK, releases et workflows GitHub Actions.',
      checkStatus: 'Vérifier le statut',
      disconnect: 'Déconnecter GitHub',
      connectButton: 'Se connecter avec GitHub',
      connectedAs: 'Connecté en tant que @{login}',
      reposLoaded: '{count} dépôts chargés · Profil synchronisé automatiquement avec votre compte réseau',
      openProfile: 'Ouvrir le profil GitHub',
      setupTitle: 'Configuration GitHub OAuth App requise (GITHUB_CLIENT_ID & GITHUB_CLIENT_SECRET)',
      setupDesc:
        'Créez une OAuth App dans GitHub Developer Settings, enregistrez les deux clés secrètes et renseignez l’une de ces URLs de rappel :',
      activeCallback: 'Actif :',
      oauthReadyPrefix: 'GitHub OAuth 2.0 est prêt. Cliquez sur',
      oauthReadyButton: 'Se connecter avec GitHub',
      oauthReadySuffix: 'pour associer vos dépôts et workflows GitHub Actions en toute sécurité.',
      signInTitle: 'Connecter votre compte Google pour collaborer sur les APK',
      signInSubtitle:
        'Connectez-vous au réseau pour lier vos dépôts à vos apps, demander des collaborations APK et ouvrir des espaces partagés.',
      linkFormTitle: 'Lier un dépôt GitHub à votre app',
      noAppsYet: 'Soumettez d’abord une app dans le fil pour y associer un dépôt GitHub.',
      ownAppLabel: 'Votre app',
      selectFromReposLabel: 'Choisir parmi vos dépôts GitHub',
      selectRepoPlaceholder: '-- Sélectionner un dépôt --',
      repoPrivate: '(Privé)',
      repoPublic: '(Public)',
      repoInputLabel: 'Dépôt (owner/repo)',
      repoPlaceholder: 'ex. mon-studio/focusflow-android',
      collabOpenCheckbox: 'Ouvrir le co-développement APK aux autres utilisateurs',
      linkRepoButton: 'Lier le dépôt',
      requestFormTitle: 'Demander une collaboration APK',
      noOtherApps:
        'Dès que d’autres développeurs publient des apps, vous pourrez demander une collaboration APK ici.',
      targetAppLabel: 'Choisir l’app cible',
      proposalLabel: 'Proposition de co-développement APK & CI/CD',
      proposalPlaceholder:
        'Comment souhaitez-vous contribuer à l’APK (ex. Compose UI, workflow Gradle Release, correctifs) ?',
      sending: 'Envoi...',
      requestCollabButton: 'Demander collab APK',
      workspacesHeading: 'Demandes de collaboration & Espaces APK actifs ({count})',
      noWorkspaces:
        'Aucune collaboration APK pour le moment. Envoyez une demande ou acceptez celles reçues.',
      requestFrom: 'Demande de {name}',
      ownerLabel: 'Propriétaire : {name}',
      accept: 'Accepter',
      decline: 'Refuser',
      openWorkspace: 'Ouvrir l’espace',
      sharedWorkspaceHeading: 'Workspace partagé GitHub & APK · {title}',
      openRepoOnGithub: 'Ouvrir le dépôt sur GitHub',
      ownerCanLinkRepo:
        'Le propriétaire de l’app peut lier un dépôt GitHub ci-dessus pour intégrer Actions et releases APK.',
      linkedRepoConnectPrompt:
        'Dépôt lié : {repo}. Connectez GitHub ci-dessus pour charger workflows, exécutions et releases APK.',
      connectGithubShort: 'Connecter GitHub',
      loadingRepoDetails: 'Chargement du dépôt, des workflows et des releases APK depuis GitHub...',
      statBranch: 'Branche',
      statLanguage: 'Langage',
      statOpenIssues: 'Issues ouvertes',
      statLinkedWorkflows: 'Workflows liés',
      workflowsHeading: 'Lier & déclencher des workflows GitHub Actions',
      noWorkflows: 'Aucun fichier `.github/workflows/*.yml` trouvé dans le dépôt.',
      workflowStatus: 'Statut :',
      workflowLinked: 'Lié à l’espace',
      workflowLink: 'Lier à l’espace',
      triggerWorkflow: 'Lancer',
      releasesHeading: 'Releases APK / AAB & Exécutions GitHub Actions',
      releaseArtifactsTitle: 'Artefacts Release APK / AAB',
      noReleases: 'Aucune release GitHub publiée.',
      recentRunsTitle: 'Dernières exécutions GitHub Actions',
      noRuns: 'Aucune exécution Actions trouvée.',
      sharedNotesLabel: 'Notes partagées d’architecture APK & release',
      sharedNotesPlaceholder: 'Signature, options Gradle, APK de test, workflows liés...',
      saveNotes: 'Enregistrer les notes',
      taskBoardHeading: 'Tableau partagé de développement APK ({count})',
      taskTitlePlaceholder: 'Nouvelle tâche de dev ou build APK...',
      taskWorkflowPlaceholder: 'Optionnel : Nom workflow',
      addTaskButton: 'Tâche',
      statusTodo: 'À faire',
      statusInProgress: 'En cours',
      statusDone: 'Terminé',
      confirmDispatchTitle: 'Lancer le workflow GitHub Actions ?',
      confirmDispatchDesc:
        'Le workflow sélectionné sera déclenché directement via votre compte GitHub connecté (workflow_dispatch).',
      confirmDispatchButton: 'Déclencher le workflow',
      msgConnected: 'Compte GitHub @{login} connecté.',
      msgDisconnected: 'Session GitHub déconnectée.',
      msgRepoLinked: 'Dépôt {repo} lié à votre app.',
      msgCollabSent: 'Demande de collaboration APK envoyée pour « {title} ».',
      msgAccepted: 'Collaboration acceptée pour « {title} » — espace partagé actif.',
      msgDeclined: 'Demande refusée.',
      msgWorkflowRemoved: 'Workflow « {name} » retiré de l’espace.',
      msgWorkflowAdded: 'Workflow « {name} » lié directement à l’espace.',
      msgNotesSaved: 'Notes partagées enregistrées.',
      msgWorkflowDispatched: 'Workflow « {name} » démarré sur la branche {ref}.',
      errCheckFailed: 'Impossible de vérifier la connexion GitHub.',
      errSyncFailed: 'Échec de la synchronisation GitHub.',
      errOAuthCancelled: 'GitHub OAuth a été annulé.',
      errRepoDetails: 'Impossible de charger les détails du dépôt GitHub.',
      errOAuthStart: 'Échec du démarrage GitHub OAuth.',
      errDisconnect: 'Échec de la déconnexion.',
      errRepoFormat: 'Veuillez saisir le dépôt au format owner/repository.',
      errLinkFailed: 'Échec de l’association.',
      errSelectApp: 'Veuillez choisir une app pour la collaboration APK.',
      errMsgMin: 'Veuillez décrire votre proposition APK (au moins 5 caractères).',
      errSendFailed: 'Impossible d’envoyer la demande.',
      errRespondFailed: 'Échec de la réponse.',
      errWorkflowLink: 'Impossible de mettre à jour le lien du workflow.',
      errNotesFailed: 'Impossible d’enregistrer les notes.',
      errTaskFailed: 'Impossible de créer la tâche.',
      errDispatchFailed: 'Échec du lancement du workflow.',
      patTitle: 'Connexion via Token GitHub / Personal Access Token (PAT)',
      patDesc:
        'En alternative à la connexion OAuth GitHub.com, saisissez directement un Personal Access Token GitHub (Classic ou Fine-grained avec accès aux dépôts).',
      patInputLabel: 'Token GitHub / PAT',
      patInputPlaceholder: 'ghp_... ou github_pat_...',
      patShow: 'Afficher le token',
      patHide: 'Masquer le token',
      patConnectBtn: 'Connecter avec PAT',
      patConnecting: 'Vérification...',
      patSecurityNote:
        'Sécurité : votre token transite via TLS, reste uniquement en mémoire serveur derrière un cookie HttpOnly et n’est jamais enregistré dans Firestore ni dans le navigateur.',
      authMethodOAuth: 'GitHub OAuth 2.0',
      authMethodPat: 'Personal Access Token GitHub (PAT)',
      errPatEmpty: 'Veuillez saisir un Token / PAT GitHub valide.',
      errPatConnectFailed: 'Impossible de vérifier le PAT GitHub.',
      msgPatConnected: 'Compte GitHub @{login} connecté via Personal Access Token.',
    },
    groups: {
      tabGroups: 'Groupes privés & publics',
      tabDm: 'Messages directs (1:1)',
      createGroupButton: 'Créer un groupe',
      newGroupTitle: 'Créer un nouveau groupe de testeurs',
      groupNamePlaceholder: 'Nom du groupe (ex. Cercle Bêta Productivité)',
      groupDescPlaceholder: 'Description du public ou critères de test...',
      privateCheckbox: 'Groupe privé (seuls les membres lisent le chat)',
      saveGroupButton: 'Enregistrer le groupe',
      availableGroups: 'Groupes disponibles ({count})',
      noGroups: 'Aucun groupe créé. Lancez une cohorte privée ou ouverte.',
      membersCount: '{count} membres',
      privateLabel: 'Privé',
      publicLabel: 'Public',
      openChat: 'Ouvrir le chat',
      joinAndOpen: 'Rejoindre & Ouvrir',
      groupChatTitle: 'Chat de groupe',
      selectGroupPrompt: 'Sélectionnez un groupe à gauche pour lire les messages.',
      noGroupMessages: 'Aucun message dans ce groupe pour le moment.',
      groupMsgPlaceholder: 'Message au groupe...',
      activeChats: 'Chats actifs',
      signInPrompt: 'Veuillez d’abord vous connecter avec Google.',
      noDmYet: 'Aucun message direct pour le moment.',
      communityMembers: 'Écrire aux membres',
      privateChatWith: 'Chat privé : {name}',
      privateChatArea: 'Espace de chat privé',
      selectConvPrompt: 'Choisissez une conversation ou un membre à gauche.',
      dmPlaceholder: 'Écrire un message direct...',
      errNameMin: 'Le nom du groupe doit contenir au moins 2 caractères.',
      errCreateFailed: 'Impossible de créer le groupe.',
      errJoinFailed: 'Impossible de rejoindre le groupe.',
      errSendMsgFailed: 'Impossible d’envoyer le message.',
      errOpenChatFailed: 'Impossible d’ouvrir le chat.',
      errDmFailed: 'Échec de l’envoi du message.',
    },
    workspace: {
      introTitle: 'Intégration Google Workspace (OAuth 2.0)',
      introSubtitle:
        'Les autorisations Google sont demandées uniquement lorsque vous utilisez le service concerné : Gmail, Drive, Tasks, Forms ou Contacts.',
      signInAndConnect: 'Connexion Google & Workspace',
      hubTitle: 'Google Workspace Hub',
      connectedSummary:
        'Connecté en tant que {name} (@{handle}) · Appels API réels avec confirmation',
      gmailTitle: 'Gmail : Notification automatique de lancement',
      checkInbox: 'Vérifier la boîte',
      emailToPlaceholder: 'E-mail destinataire (ex. depuis Contacts)',
      emailSubjectPlaceholder: 'Objet : Lancement du test de votre app Play',
      emailBodyPlaceholder: 'Message avec lien Opt-in Play...',
      sendEmailConfirmBtn: 'Envoyer l’e-mail (avec confirmation)',
      noSubject: '(Sans objet)',
      confirmEmailTitle: 'Envoyer ce message via Gmail ?',
      confirmEmailDesc:
        'Cette action enverra un véritable e-mail via votre compte Gmail connecté au testeur indiqué.',
      detailTo: 'À :',
      detailSubject: 'Objet :',
      gmailSentMsg: 'E-mail envoyé via Gmail (ID : {id}).',
      gmailLoadedMsg: '{count} messages Gmail récents chargés.',
      driveTitle: 'Fichiers Google Drive',
      loadFiles: 'Charger les fichiers',
      driveFileAria: 'Sélectionner un fichier pour Google Drive',
      uploadButton: 'Importer',
      confirmDriveTitle: 'Importer le fichier dans Google Drive ?',
      confirmDriveDesc:
        'Le fichier sélectionné (vidéo, note APK ou sauvegarde) sera importé dans votre Google Drive.',
      detailFile: 'Fichier :',
      detailSize: 'Taille :',
      driveLoadedMsg: '{count} fichiers Drive récupérés.',
      driveUploadedMsg: 'Enregistré dans Google Drive : {name}',
      contactsTitle: 'Google Contacts (Inviter des testeurs)',
      fetchContacts: 'Charger les contacts',
      contactsEmpty:
        'Cliquez sur « Charger les contacts » pour sélectionner des bêta-testeurs pour vos invitations Gmail.',
      useForEmail: 'Utiliser pour e-mail',
      contactsLoadedMsg: '{count} contacts avec e-mail trouvés.',
      tasksTitle: 'Google Tasks : Liste 14 jours',
      loadTasks: 'Charger les tâches',
      defaultTaskTitle: 'Vérifier la cohorte Play Opt-in 14 jours',
      confirmTaskTitle: 'Créer la tâche dans Google Tasks ?',
      confirmTaskDesc: 'Ajoute une nouvelle tâche de test dans votre liste Google Tasks par défaut.',
      detailTask: 'Tâche :',
      createTaskBtn: 'Créer',
      tasksLoadedMsg: '{count} tâches chargées depuis Google Tasks.',
      taskCreatedMsg: 'Tâche créée : {title}',
      taskNotes: 'Créé via PlayCircle 14 Workspace Hub',
      formsTitle: 'Google Forms : Questionnaire testeurs',
      defaultAppOption: 'Votre app sur le réseau',
      createFormBtn: 'Créer le formulaire',
      confirmFormTitle: 'Créer le questionnaire dans Google Forms ?',
      confirmFormDesc:
        'Crée un nouveau Google Form avec 3 questions standard de bêta-test dans votre compte.',
      formCreatedMsg: 'Google Form créé (ID : {id}).',
      openForm: 'Ouvrir le formulaire',
      responsesReceived: 'Réponses reçues :',
      refreshResponses: 'Actualiser les réponses',
      errApiFailed: 'La requête Google Workspace a échoué.',
    },
    analytics: {
      title: 'Analytics, Suivi des erreurs, RBAC & Export RGPD',
      subtitle:
        'Métriques réelles de la plateforme, chiffrement OpenSSL AES-256-GCM et contrôle d’accès par rôles',
      activeLabel: 'Actif',
      inactiveLabel: 'Inactif',
      kpiApps: 'Apps soumises',
      kpiUsers: 'Utilisateurs inscrits',
      kpiSlots: 'Places de test actives',
      kpiGoalReached: 'Objectif 14 testeurs',
      chartTitle: 'Campagnes par catégorie Play Store',
      chartEmpty: 'La répartition réelle par catégorie apparaîtra après la soumission d’apps.',
      dsgvoTitle: 'Anonymisation RGPD & Export OpenSSL AES-256-GCM',
      exportFormatLabel: 'Format d’export',
      formatEncryptedJson: 'Chiffré AES-256-GCM (OpenSSL)',
      formatAnonymizedJson: 'JSON anonymisé (RGPD)',
      formatAnonymizedCsv: 'CSV anonymisé (RGPD)',
      passphraseLabel: 'Phrase secrète AES-256 (min. 8 car., scrypt + tag GCM)',
      passphrasePlaceholder: 'Saisir une phrase secrète robuste...',
      generateReportBtn: 'Générer le rapport RGPD',
      downloadFileBtn: 'Télécharger le fichier',
      verifyDecryptBtn: 'Vérifier le déchiffrement',
      decryptedVerifiedLabel: 'Texte clair vérifié et déchiffré :',
      backupsTitle: 'Sauvegardes système (AES-256)',
      createSnapshotBtn: 'Créer snapshot',
      noBackups: 'Aucune sauvegarde créée pour le moment.',
      downloadBackup: 'Télécharger',
      rbacTitle: 'Contrôle d’accès (RBAC)',
      rbacRoleAria: 'Choisir le rôle RBAC',
      saveRbacBtn: 'Enregistrer la matrice dans Firestore',
      adminOnlyRbac: 'L’accès en écriture aux règles RBAC est réservé aux administrateurs.',
      errorsTitle: 'Journal d’erreurs & événements ({count})',
      apiRequests: 'Requêtes API :',
      errSourcePlaceholder: 'Source / Package',
      sevInfo: 'Info',
      sevWarning: 'Alerte',
      sevCritical: 'Critique',
      errMsgPlaceholder: 'Décrire l’erreur...',
      logErrorBtn: 'Journaliser',
      noOpenErrors: 'Aucune erreur ouverte enregistrée.',
      markResolvedBtn: 'Marquer résolue',
      msgRbacSaved: 'Permissions RBAC enregistrées pour « {role} ».',
      errAdminOnlyRbac: 'Seuls les administrateurs peuvent enregistrer les rôles RBAC.',
      errRbacSaveFailed: 'Échec de l’enregistrement RBAC.',
      msgExportEncrypted: 'Export OpenSSL AES-256-GCM créé ({count} enregistrements anonymisés).',
      msgExportCsv: 'Export CSV anonymisé créé ({count} enregistrements).',
      msgExportJson: 'Export JSON anonymisé créé ({count} enregistrements).',
      errExportFailed: 'Échec de l’export RGPD.',
      errDecryptFailed: 'Échec du déchiffrement.',
      msgBackupCreated: 'Sauvegarde chiffrée créée : {filename} ({bytes} octets)',
      errBackupFailed: 'Échec de la sauvegarde.',
      msgErrorLogged: 'Erreur enregistrée dans le moniteur.',
      errErrorLogFailed: 'Impossible d’enregistrer le rapport d’erreur.',
    },
  },
};
