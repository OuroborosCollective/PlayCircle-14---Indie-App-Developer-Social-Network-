import {
  collection,
  doc,
  getDoc,
  getDocs,
  increment,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  type Timestamp,
  type Unsubscribe,
} from 'firebase/firestore';
import type { User } from 'firebase/auth';
import {
  VALIDATION_LIMITS,
  type AppComment,
  type AppNotification,
  type AppReview,
  type AppTester,
  type CircleComment,
  type CirclePost,
  type CircleVoteType,
  type CollabTask,
  type CollabWorkspace,
  type Conversation,
  type DirectMessage,
  type ErrorLogEntry,
  type ErrorSeverity,
  type GroupMessage,
  type IndieApp,
  type NotificationType,
  type RbacRoleConfig,
  type TesterGroup,
  type UserPrivateInfo,
  type UserPublicProfile,
  type UserRole,
} from '../types/domain';
import { auth, db, handleFirestoreError, OperationType } from './firebase';
import { evaluateFeedbackQuality, type FeedbackQualityResult } from '../utils/rewardsEngine';

function tsToIso(val: unknown): string | undefined {
  if (!val) return undefined;
  if (typeof val === 'string') return val;
  if (typeof (val as Timestamp).toDate === 'function') {
    return (val as Timestamp).toDate().toISOString();
  }
  return undefined;
}

function sanitizeHandle(raw: string): string {
  const cleaned = raw
    .toLowerCase()
    .replace(/[^a-z0-9_.]/g, '')
    .slice(0, VALIDATION_LIMITS.HANDLE_MAX);
  return cleaned.length >= 2 ? cleaned : 'indie.dev';
}

export async function ensureUserProfile(user: User): Promise<UserPublicProfile> {
  const publicPath = `usersPublic/${user.uid}`;
  const privatePath = `usersPrivate/${user.uid}`;
  const publicRef = doc(db, 'usersPublic', user.uid);
  const privateRef = doc(db, 'usersPrivate', user.uid);

  let snap;
  try {
    snap = await getDoc(publicRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, publicPath);
  }

  const rawEmail = (user.email || '').trim().slice(0, 254);
  const email = rawEmail.length >= 3 ? rawEmail : 'user@example.com';

  let privSnap;
  try {
    privSnap = await getDoc(privateRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, privatePath);
  }

  if (!privSnap.exists()) {
    try {
      await setDoc(privateRef, {
        uid: user.uid,
        email,
        emailNotifications: true,
        dsgvoConsentAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, privatePath);
    }
  } else if (privSnap.data()?.email !== email) {
    try {
      await updateDoc(privateRef, {
        email,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, privatePath);
    }
  }

  if (snap.exists()) {
    const d = snap.data();
    return {
      uid: d.uid,
      displayName: d.displayName,
      handle: d.handle,
      photoURL: d.photoURL,
      bio: d.bio,
      developerConsoleId: d.developerConsoleId,
      playDeveloperUrl: d.playDeveloperUrl,
      deviceModel: d.deviceModel,
      androidVersion: d.androidVersion,
      interests: d.interests || [],
      role: d.role,
      xp: d.xp || 0,
      qualityPoints: d.qualityPoints || 0,
      feedbackQualityAvg: d.feedbackQualityAvg || 0,
      githubLogin: d.githubLogin,
      githubProfileUrl: d.githubProfileUrl,
      testsCompleted: d.testsCompleted || 0,
      reviewsWritten: d.reviewsWritten || 0,
      appsSubmitted: d.appsSubmitted || 0,
      createdAt: tsToIso(d.createdAt),
      updatedAt: tsToIso(d.updatedAt),
    };
  }

  const rawDisplayName = (user.displayName || email.split('@')[0] || 'Indie Dev')
    .trim()
    .slice(0, VALIDATION_LIMITS.DISPLAY_NAME_MAX);
  const displayName = rawDisplayName.length >= 2 ? rawDisplayName : 'Indie Dev';
  const handle = sanitizeHandle(email.split('@')[0] || displayName);
  const payload = {
    uid: user.uid,
    displayName,
    handle,
    ...(user.photoURL?.trim() ? { photoURL: user.photoURL.trim().slice(0, 500) } : {}),
    bio: '',
    interests: ['Produktivität', 'Tools'],
    role: 'developer' as UserRole,
    xp: 0,
    qualityPoints: 0,
    feedbackQualityAvg: 0,
    testsCompleted: 0,
    reviewsWritten: 0,
    appsSubmitted: 0,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(publicRef, payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, publicPath);
  }

  return {
    ...payload,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
}

export async function updateUserProfile(
  uid: string,
  patch: Partial<
    Pick<
      UserPublicProfile,
      | 'displayName'
      | 'handle'
      | 'photoURL'
      | 'bio'
      | 'developerConsoleId'
      | 'playDeveloperUrl'
      | 'deviceModel'
      | 'androidVersion'
      | 'interests'
      | 'githubLogin'
      | 'githubProfileUrl'
    >
  >
): Promise<void> {
  const path = `usersPublic/${uid}`;
  try {
    const clean: Record<string, unknown> = { updatedAt: serverTimestamp() };
    if (patch.displayName !== undefined) {
      clean.displayName = patch.displayName.trim().slice(0, VALIDATION_LIMITS.DISPLAY_NAME_MAX);
    }
    if (patch.handle !== undefined) {
      clean.handle = sanitizeHandle(patch.handle);
    }
    if (patch.photoURL !== undefined) {
      clean.photoURL = patch.photoURL.trim().slice(0, 500);
    }
    if (patch.bio !== undefined) {
      clean.bio = patch.bio.trim().slice(0, VALIDATION_LIMITS.BIO_MAX);
    }
    if (patch.developerConsoleId !== undefined) {
      clean.developerConsoleId = patch.developerConsoleId
        .trim()
        .slice(0, VALIDATION_LIMITS.DEV_CONSOLE_ID_MAX);
    }
    if (patch.playDeveloperUrl !== undefined) {
      clean.playDeveloperUrl = patch.playDeveloperUrl.trim().slice(0, VALIDATION_LIMITS.DEV_URL_MAX);
    }
    if (patch.deviceModel !== undefined) {
      clean.deviceModel = patch.deviceModel.trim().slice(0, VALIDATION_LIMITS.DEVICE_MODEL_MAX);
    }
    if (patch.androidVersion !== undefined) {
      clean.androidVersion = patch.androidVersion
        .trim()
        .slice(0, VALIDATION_LIMITS.ANDROID_VERSION_MAX);
    }
    if (patch.interests !== undefined) {
      clean.interests = patch.interests.slice(0, VALIDATION_LIMITS.INTERESTS_MAX);
    }
    if (patch.githubLogin !== undefined) {
      clean.githubLogin = patch.githubLogin.trim().slice(0, VALIDATION_LIMITS.GITHUB_LOGIN_MAX);
    }
    if (patch.githubProfileUrl !== undefined) {
      clean.githubProfileUrl = patch.githubProfileUrl.trim().slice(0, 200);
    }
    await updateDoc(doc(db, 'usersPublic', uid), clean);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function getUserPrivateInfo(uid: string): Promise<UserPrivateInfo | null> {
  const path = `usersPrivate/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'usersPrivate', uid));
    if (!snap.exists()) return null;
    const d = snap.data();
    return {
      uid: d.uid,
      email: d.email,
      emailNotifications: Boolean(d.emailNotifications),
      dsgvoConsentAt: tsToIso(d.dsgvoConsentAt),
      updatedAt: tsToIso(d.updatedAt),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export function subscribePublicProfiles(
  onData: (profiles: UserPublicProfile[]) => void
): Unsubscribe {
  const q = query(
    collection(db, 'usersPublic'),
    where('role', 'in', ['tester', 'developer', 'moderator', 'admin'])
  );
  return onSnapshot(
    q,
    (snap) => {
      const items = snap.docs.map((docSnap) => {
        const d = docSnap.data();
        return {
          uid: d.uid,
          displayName: d.displayName,
          handle: d.handle,
          photoURL: d.photoURL,
          bio: d.bio,
          developerConsoleId: d.developerConsoleId,
          playDeveloperUrl: d.playDeveloperUrl,
          deviceModel: d.deviceModel,
          androidVersion: d.androidVersion,
          interests: d.interests || [],
          role: d.role,
          xp: d.xp || 0,
          qualityPoints: d.qualityPoints || 0,
          feedbackQualityAvg: d.feedbackQualityAvg || 0,
          githubLogin: d.githubLogin,
          githubProfileUrl: d.githubProfileUrl,
          testsCompleted: d.testsCompleted || 0,
          reviewsWritten: d.reviewsWritten || 0,
          appsSubmitted: d.appsSubmitted || 0,
          createdAt: tsToIso(d.createdAt),
          updatedAt: tsToIso(d.updatedAt),
        } as UserPublicProfile;
      });
      onData(items);
    },
    (error) => handleFirestoreError(error, OperationType.LIST, 'usersPublic')
  );
}

export function subscribeApps(onData: (apps: IndieApp[]) => void): Unsubscribe {
  const q = query(
    collection(db, 'apps'),
    where('status', 'in', ['recruiting', 'active_14d', 'completed']),
    orderBy('createdAt', 'desc')
  );
  return onSnapshot(
    q,
    (snap) => {
      const items = snap.docs.map((docSnap) => {
        const d = docSnap.data();
        return {
          id: docSnap.id,
          ownerId: d.ownerId,
          ownerName: d.ownerName,
          ownerHandle: d.ownerHandle,
          title: d.title,
          packageName: d.packageName,
          category: d.category,
          playOptInUrl: d.playOptInUrl,
          description: d.description,
          testingFocus: d.testingFocus,
          videoUrl: d.videoUrl,
          githubRepoFullName: d.githubRepoFullName,
          githubRepoUrl: d.githubRepoUrl,
          apkCollabOpen: Boolean(d.apkCollabOpen),
          status: d.status,
          targetTesters: d.targetTesters ?? 14,
          testersCount: d.testersCount ?? 0,
          qualityScore: d.qualityScore ?? 0,
          commentsCount: d.commentsCount ?? 0,
          createdAt: tsToIso(d.createdAt),
          updatedAt: tsToIso(d.updatedAt),
        } as IndieApp;
      });
      onData(items);
    },
    (error) => handleFirestoreError(error, OperationType.LIST, 'apps')
  );
}

export async function createIndieApp(params: {
  owner: UserPublicProfile;
  title: string;
  packageName: string;
  category: string;
  playOptInUrl: string;
  description: string;
  testingFocus?: string;
  videoUrl?: string;
  githubRepoFullName?: string;
  githubRepoUrl?: string;
  apkCollabOpen?: boolean;
  targetTesters?: number;
}): Promise<string> {
  const ref = doc(collection(db, 'apps'));
  const path = `apps/${ref.id}`;
  try {
    const batch = writeBatch(db);
    batch.set(ref, {
      ownerId: params.owner.uid,
      ownerName: params.owner.displayName.slice(0, VALIDATION_LIMITS.DISPLAY_NAME_MAX),
      ownerHandle: params.owner.handle.slice(0, VALIDATION_LIMITS.HANDLE_MAX),
      title: params.title.trim().slice(0, VALIDATION_LIMITS.APP_TITLE_MAX),
      packageName: params.packageName.trim().slice(0, VALIDATION_LIMITS.PACKAGE_NAME_MAX),
      category: params.category.trim().slice(0, 60),
      playOptInUrl: params.playOptInUrl.trim().slice(0, VALIDATION_LIMITS.PLAY_OPT_IN_MAX),
      description: params.description.trim().slice(0, VALIDATION_LIMITS.APP_DESC_MAX),
      ...(params.testingFocus?.trim()
        ? { testingFocus: params.testingFocus.trim().slice(0, VALIDATION_LIMITS.TESTING_FOCUS_MAX) }
        : {}),
      ...(params.videoUrl?.trim()
        ? { videoUrl: params.videoUrl.trim().slice(0, VALIDATION_LIMITS.VIDEO_URL_MAX) }
        : {}),
      ...(params.githubRepoFullName?.trim()
        ? { githubRepoFullName: params.githubRepoFullName.trim().slice(0, VALIDATION_LIMITS.GITHUB_REPO_MAX) }
        : {}),
      ...(params.githubRepoUrl?.trim()
        ? { githubRepoUrl: params.githubRepoUrl.trim().slice(0, VALIDATION_LIMITS.DEV_URL_MAX) }
        : {}),
      apkCollabOpen: Boolean(params.apkCollabOpen),
      status: 'recruiting',
      targetTesters: params.targetTesters ?? 14,
      testersCount: 0,
      qualityScore: 0,
      commentsCount: 0,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    batch.update(doc(db, 'usersPublic', params.owner.uid), {
      appsSubmitted: increment(1),
      xp: increment(40),
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
    return ref.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function linkGithubRepoToApp(params: {
  appId: string;
  githubRepoFullName: string;
  githubRepoUrl: string;
  apkCollabOpen: boolean;
}): Promise<void> {
  const path = `apps/${params.appId}`;
  try {
    await updateDoc(doc(db, 'apps', params.appId), {
      githubRepoFullName: params.githubRepoFullName.trim().slice(0, VALIDATION_LIMITS.GITHUB_REPO_MAX),
      githubRepoUrl: params.githubRepoUrl.trim().slice(0, VALIDATION_LIMITS.DEV_URL_MAX),
      apkCollabOpen: params.apkCollabOpen,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export function subscribeAppTesters(
  appId: string,
  onData: (testers: AppTester[]) => void
): Unsubscribe {
  const q = query(collection(db, 'apps', appId, 'testers'), where('appId', '==', appId));
  return onSnapshot(
    q,
    (snap) => {
      const items = snap.docs.map((docSnap) => {
        const d = docSnap.data();
        return {
          id: docSnap.id,
          userId: d.userId,
          appId: d.appId,
          appOwnerId: d.appOwnerId,
          displayName: d.displayName,
          handle: d.handle,
          groupName: d.groupName,
          status: d.status,
          daysCompleted: d.daysCompleted ?? 0,
          joinedAt: tsToIso(d.joinedAt),
          updatedAt: tsToIso(d.updatedAt),
        } as AppTester;
      });
      onData(items);
    },
    (error) => handleFirestoreError(error, OperationType.LIST, `apps/${appId}/testers`)
  );
}

export async function joinAppAsTester(params: {
  app: IndieApp;
  tester: UserPublicProfile;
}): Promise<void> {
  const path = `apps/${params.app.id}/testers/${params.tester.uid}`;
  try {
    const testerRef = doc(db, 'apps', params.app.id, 'testers', params.tester.uid);
    const existing = await getDoc(testerRef);
    if (existing.exists()) return;

    const batch = writeBatch(db);
    batch.set(testerRef, {
      userId: params.tester.uid,
      appId: params.app.id,
      appOwnerId: params.app.ownerId,
      displayName: params.tester.displayName,
      handle: params.tester.handle,
      groupName: 'Direkte OAuth-Anmeldung',
      status: 'pending',
      daysCompleted: 0,
      joinedAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    batch.update(doc(db, 'apps', params.app.id), {
      testersCount: increment(1),
      updatedAt: serverTimestamp(),
    });
    const notifRef = doc(collection(db, 'notifications'));
    batch.set(notifRef, {
      recipientId: params.app.ownerId,
      type: 'test_request' as NotificationType,
      title: 'Neue Tester-Anfrage',
      message: `${params.tester.displayName} (@${params.tester.handle}) möchte "${params.app.title}" testen.`,
      read: false,
      createdAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function approveAndGroupTester(params: {
  appId: string;
  testerId: string;
  appTitle: string;
  groupName: string;
}): Promise<void> {
  const path = `apps/${params.appId}/testers/${params.testerId}`;
  try {
    const batch = writeBatch(db);
    batch.update(doc(db, 'apps', params.appId, 'testers', params.testerId), {
      status: 'approved',
      groupName: params.groupName.slice(0, 80),
      updatedAt: serverTimestamp(),
    });
    batch.set(doc(collection(db, 'notifications')), {
      recipientId: params.testerId,
      type: 'tester_approved' as NotificationType,
      title: 'Als Tester zugelassen',
      message: `Du wurdest für "${params.appTitle}" (${params.groupName}) freigeschaltet und kannst jetzt Reviews verfassen.`,
      read: false,
      createdAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function assignMatchedTesterCohort(params: {
  app: IndieApp;
  assignments: { profile: UserPublicProfile; cohortName: string }[];
}): Promise<number> {
  const path = `apps/${params.app.id}/testers`;
  try {
    let added = 0;
    for (const item of params.assignments) {
      const ref = doc(db, 'apps', params.app.id, 'testers', item.profile.uid);
      const snap = await getDoc(ref);
      if (snap.exists()) continue;

      const batch = writeBatch(db);
      batch.set(ref, {
        userId: item.profile.uid,
        appId: params.app.id,
        appOwnerId: params.app.ownerId,
        displayName: item.profile.displayName,
        handle: item.profile.handle,
        groupName: item.cohortName.slice(0, 80),
        status: 'approved',
        daysCompleted: 0,
        joinedAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      batch.update(doc(db, 'apps', params.app.id), {
        testersCount: increment(1),
        updatedAt: serverTimestamp(),
      });
      batch.set(doc(collection(db, 'notifications')), {
        recipientId: item.profile.uid,
        type: 'tester_approved' as NotificationType,
        title: 'Automatische Test-Zuweisung',
        message: `Du wurdest automatisch der Kohorte "${item.cohortName}" für "${params.app.title}" zugewiesen.`,
        read: false,
        createdAt: serverTimestamp(),
      });
      await batch.commit();
      added += 1;
    }
    return added;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function logTesterActiveDay(params: {
  appId: string;
  testerId: string;
  currentDays: number;
}): Promise<void> {
  const path = `apps/${params.appId}/testers/${params.testerId}`;
  try {
    const nextDays = Math.min(365, params.currentDays + 1);
    const nextStatus = nextDays >= 14 ? 'completed' : 'active';
    const batch = writeBatch(db);
    batch.update(doc(db, 'apps', params.appId, 'testers', params.testerId), {
      daysCompleted: nextDays,
      status: nextStatus,
      updatedAt: serverTimestamp(),
    });
    if (nextDays === 14 && auth.currentUser?.uid === params.testerId) {
      batch.update(doc(db, 'usersPublic', params.testerId), {
        testsCompleted: increment(1),
        xp: increment(25),
        updatedAt: serverTimestamp(),
      });
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export function subscribeAppReviews(
  appId: string,
  onData: (reviews: AppReview[]) => void
): Unsubscribe {
  const q = query(
    collection(db, 'apps', appId, 'reviews'),
    where('appId', '==', appId),
    orderBy('createdAt', 'desc')
  );
  return onSnapshot(
    q,
    (snap) => {
      onData(
        snap.docs.map((docSnap) => {
          const d = docSnap.data();
          return {
            id: docSnap.id,
            reviewerId: d.reviewerId,
            reviewerName: d.reviewerName,
            appId: d.appId,
            rating: d.rating,
            deviceInfo: d.deviceInfo,
            feedback: d.feedback,
            bugReport: d.bugReport,
            qualityPoints: d.qualityPoints,
            createdAt: tsToIso(d.createdAt),
          } as AppReview;
        })
      );
    },
    (error) => handleFirestoreError(error, OperationType.LIST, `apps/${appId}/reviews`)
  );
}

export async function submitAppReview(params: {
  app: IndieApp;
  reviewer: UserPublicProfile;
  rating: number;
  deviceInfo?: string;
  feedback: string;
  bugReport?: string;
}): Promise<FeedbackQualityResult> {
  const ref = doc(collection(db, 'apps', params.app.id, 'reviews'));
  const path = `apps/${params.app.id}/reviews/${ref.id}`;
  try {
    const clampedRating = Math.max(1, Math.min(5, Math.round(params.rating)));
    const qualityResult = evaluateFeedbackQuality({
      feedback: params.feedback,
      bugReport: params.bugReport,
      deviceInfo: params.deviceInfo,
      rating: clampedRating,
    });
    const prevCount = Math.max(0, params.reviewer.reviewsWritten || 0);
    const prevAvg = Math.max(0, Math.min(100, params.reviewer.feedbackQualityAvg || 0));
    const nextAvg = Math.min(
      100,
      Math.max(0, Math.round((prevAvg * prevCount + qualityResult.qualityScore) / (prevCount + 1)))
    );

    const batch = writeBatch(db);
    batch.set(ref, {
      reviewerId: params.reviewer.uid,
      reviewerName: params.reviewer.displayName,
      appId: params.app.id,
      rating: clampedRating,
      ...(params.deviceInfo?.trim() ? { deviceInfo: params.deviceInfo.trim().slice(0, 100) } : {}),
      feedback: params.feedback.trim().slice(0, VALIDATION_LIMITS.REVIEW_FEEDBACK_MAX),
      ...(params.bugReport?.trim()
        ? { bugReport: params.bugReport.trim().slice(0, VALIDATION_LIMITS.BUG_REPORT_MAX) }
        : {}),
      qualityPoints: qualityResult.qualityPointsAwarded,
      createdAt: serverTimestamp(),
    });
    batch.update(doc(db, 'usersPublic', params.reviewer.uid), {
      reviewsWritten: increment(1),
      xp: increment(qualityResult.bonusXp),
      qualityPoints: increment(qualityResult.qualityPointsAwarded),
      feedbackQualityAvg: nextAvg,
      updatedAt: serverTimestamp(),
    });
    batch.set(doc(collection(db, 'notifications')), {
      recipientId: params.app.ownerId,
      type: 'review_added' as NotificationType,
      title: 'Neues Tester-Review',
      message: `${params.reviewer.displayName} hat "${params.app.title}" mit ${clampedRating}/5 bewertet (+${qualityResult.qualityPointsAwarded} Qualitätspunkte).`,
      read: false,
      createdAt: serverTimestamp(),
    });
    await batch.commit();
    return qualityResult;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export function subscribeAppComments(
  appId: string,
  onData: (comments: AppComment[]) => void
): Unsubscribe {
  const q = query(collection(db, 'apps', appId, 'comments'), orderBy('createdAt', 'desc'));
  return onSnapshot(
    q,
    (snap) => {
      onData(
        snap.docs.map((docSnap) => {
          const d = docSnap.data();
          return {
            id: docSnap.id,
            authorId: d.authorId,
            authorName: d.authorName,
            authorHandle: d.authorHandle,
            body: d.body,
            createdAt: tsToIso(d.createdAt),
          } as AppComment;
        })
      );
    },
    (error) => handleFirestoreError(error, OperationType.LIST, `apps/${appId}/comments`)
  );
}

export async function addAppComment(params: {
  appId: string;
  author: UserPublicProfile;
  body: string;
}): Promise<void> {
  const ref = doc(collection(db, 'apps', params.appId, 'comments'));
  const path = `apps/${params.appId}/comments/${ref.id}`;
  try {
    const batch = writeBatch(db);
    batch.set(ref, {
      authorId: params.author.uid,
      authorName: params.author.displayName,
      authorHandle: params.author.handle,
      body: params.body.trim().slice(0, VALIDATION_LIMITS.COMMENT_MAX),
      createdAt: serverTimestamp(),
    });
    batch.update(doc(db, 'apps', params.appId), {
      commentsCount: increment(1),
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function toggleAppUpvote(appId: string, uid: string): Promise<boolean> {
  const path = `apps/${appId}/upvotes/${uid}`;
  try {
    const ref = doc(db, 'apps', appId, 'upvotes', uid);
    const snap = await getDoc(ref);
    const batch = writeBatch(db);
    if (snap.exists()) {
      batch.delete(ref);
      batch.update(doc(db, 'apps', appId), {
        qualityScore: increment(-1),
        updatedAt: serverTimestamp(),
      });
      await batch.commit();
      return false;
    }
    batch.set(ref, {
      userId: uid,
      createdAt: serverTimestamp(),
    });
    batch.update(doc(db, 'apps', appId), {
      qualityScore: increment(1),
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
    return true;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export function subscribeGroups(uid: string | null, onData: (groups: TesterGroup[]) => void): Unsubscribe {
  const q = uid
    ? query(collection(db, 'groups'), where('isPrivate', '==', false))
    : query(collection(db, 'groups'), where('isPrivate', '==', false));

  return onSnapshot(
    q,
    async (snap) => {
      const publicGroups = snap.docs.map((docSnap) => {
        const d = docSnap.data();
        return {
          id: docSnap.id,
          ownerId: d.ownerId,
          name: d.name,
          description: d.description,
          category: d.category,
          isPrivate: Boolean(d.isPrivate),
          membersCount: d.membersCount ?? 1,
          createdAt: tsToIso(d.createdAt),
          updatedAt: tsToIso(d.updatedAt),
        } as TesterGroup;
      });
      if (!uid) {
        onData(publicGroups);
        return;
      }
      try {
        const ownedQ = query(collection(db, 'groups'), where('ownerId', '==', uid));
        const ownedSnap = await getDocs(ownedQ);
        const mergedMap = new Map<string, TesterGroup>();
        for (const g of publicGroups) mergedMap.set(g.id, g);
        for (const docSnap of ownedSnap.docs) {
          const d = docSnap.data();
          mergedMap.set(docSnap.id, {
            id: docSnap.id,
            ownerId: d.ownerId,
            name: d.name,
            description: d.description,
            category: d.category,
            isPrivate: Boolean(d.isPrivate),
            membersCount: d.membersCount ?? 1,
            createdAt: tsToIso(d.createdAt),
            updatedAt: tsToIso(d.updatedAt),
          });
        }
        onData(Array.from(mergedMap.values()));
      } catch {
        onData(publicGroups);
      }
    },
    (error) => handleFirestoreError(error, OperationType.LIST, 'groups')
  );
}

export async function createTesterGroup(params: {
  owner: UserPublicProfile;
  name: string;
  description?: string;
  category: string;
  isPrivate: boolean;
}): Promise<string> {
  const groupRef = doc(collection(db, 'groups'));
  const path = `groups/${groupRef.id}`;
  try {
    const batch = writeBatch(db);
    batch.set(groupRef, {
      ownerId: params.owner.uid,
      name: params.name.trim().slice(0, VALIDATION_LIMITS.GROUP_NAME_MAX),
      ...(params.description?.trim()
        ? { description: params.description.trim().slice(0, VALIDATION_LIMITS.GROUP_DESC_MAX) }
        : {}),
      category: params.category.trim().slice(0, 60),
      isPrivate: params.isPrivate,
      membersCount: 1,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    batch.set(doc(db, 'groups', groupRef.id, 'members', params.owner.uid), {
      userId: params.owner.uid,
      displayName: params.owner.displayName,
      role: 'owner',
      joinedAt: serverTimestamp(),
    });
    await batch.commit();
    return groupRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function joinPublicGroup(groupId: string, user: UserPublicProfile): Promise<void> {
  const path = `groups/${groupId}/members/${user.uid}`;
  try {
    const memberRef = doc(db, 'groups', groupId, 'members', user.uid);
    const snap = await getDoc(memberRef);
    if (snap.exists()) return;
    const batch = writeBatch(db);
    batch.set(memberRef, {
      userId: user.uid,
      displayName: user.displayName,
      role: 'member',
      joinedAt: serverTimestamp(),
    });
    batch.update(doc(db, 'groups', groupId), {
      membersCount: increment(1),
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export function subscribeGroupMessages(
  groupId: string,
  onData: (messages: GroupMessage[]) => void
): Unsubscribe {
  const q = query(collection(db, 'groups', groupId, 'messages'), orderBy('createdAt', 'asc'));
  return onSnapshot(
    q,
    (snap) => {
      onData(
        snap.docs.map((docSnap) => {
          const d = docSnap.data();
          return {
            id: docSnap.id,
            senderId: d.senderId,
            senderName: d.senderName,
            body: d.body,
            createdAt: tsToIso(d.createdAt),
          } as GroupMessage;
        })
      );
    },
    (error) => handleFirestoreError(error, OperationType.LIST, `groups/${groupId}/messages`)
  );
}

export async function sendGroupMessage(params: {
  groupId: string;
  sender: UserPublicProfile;
  body: string;
}): Promise<void> {
  const ref = doc(collection(db, 'groups', params.groupId, 'messages'));
  const path = `groups/${params.groupId}/messages/${ref.id}`;
  try {
    await setDoc(ref, {
      senderId: params.sender.uid,
      senderName: params.sender.displayName,
      body: params.body.trim().slice(0, 1000),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export function subscribeConversations(
  uid: string,
  onData: (convs: Conversation[]) => void
): Unsubscribe {
  const qA = query(collection(db, 'conversations'), where('participantA', '==', uid));
  const qB = query(collection(db, 'conversations'), where('participantB', '==', uid));
  let listA: Conversation[] = [];
  let listB: Conversation[] = [];

  const emit = () => {
    const merged = new Map<string, Conversation>();
    for (const c of [...listA, ...listB]) merged.set(c.id, c);
    onData(
      Array.from(merged.values()).sort((a, b) =>
        (b.updatedAt || '').localeCompare(a.updatedAt || '')
      )
    );
  };

  const unsubA = onSnapshot(
    qA,
    (snap) => {
      listA = snap.docs.map((docSnap) => {
        const d = docSnap.data();
        return {
          id: docSnap.id,
          participantA: d.participantA,
          participantB: d.participantB,
          participantAName: d.participantAName,
          participantBName: d.participantBName,
          lastMessage: d.lastMessage,
          createdAt: tsToIso(d.createdAt),
          updatedAt: tsToIso(d.updatedAt),
        };
      });
      emit();
    },
    (error) => handleFirestoreError(error, OperationType.LIST, 'conversations')
  );

  const unsubB = onSnapshot(
    qB,
    (snap) => {
      listB = snap.docs.map((docSnap) => {
        const d = docSnap.data();
        return {
          id: docSnap.id,
          participantA: d.participantA,
          participantB: d.participantB,
          participantAName: d.participantAName,
          participantBName: d.participantBName,
          lastMessage: d.lastMessage,
          createdAt: tsToIso(d.createdAt),
          updatedAt: tsToIso(d.updatedAt),
        };
      });
      emit();
    },
    (error) => handleFirestoreError(error, OperationType.LIST, 'conversations')
  );

  return () => {
    unsubA();
    unsubB();
  };
}

export async function startOrOpenConversation(
  me: UserPublicProfile,
  other: UserPublicProfile
): Promise<string> {
  const [a, b] = [me.uid, other.uid].sort();
  const [aName, bName] =
    a === me.uid ? [me.displayName, other.displayName] : [other.displayName, me.displayName];
  const convId = `${a}__${b}`.slice(0, 128);
  const path = `conversations/${convId}`;
  try {
    const ref = doc(db, 'conversations', convId);
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      await setDoc(ref, {
        participantA: a,
        participantB: b,
        participantAName: aName.slice(0, 80),
        participantBName: bName.slice(0, 80),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    return convId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export function subscribeDirectMessages(
  convId: string,
  uid: string,
  onData: (messages: DirectMessage[]) => void
): Unsubscribe {
  const qA = query(
    collection(db, 'conversations', convId, 'messages'),
    where('participantA', '==', uid)
  );
  const qB = query(
    collection(db, 'conversations', convId, 'messages'),
    where('participantB', '==', uid)
  );
  let mA: DirectMessage[] = [];
  let mB: DirectMessage[] = [];
  const emit = () => {
    const merged = new Map<string, DirectMessage>();
    for (const m of [...mA, ...mB]) merged.set(m.id, m);
    onData(
      Array.from(merged.values()).sort((x, y) =>
        (x.createdAt || '').localeCompare(y.createdAt || '')
      )
    );
  };
  const uA = onSnapshot(
    qA,
    (snap) => {
      mA = snap.docs.map((docSnap) => {
        const d = docSnap.data();
        return {
          id: docSnap.id,
          senderId: d.senderId,
          participantA: d.participantA,
          participantB: d.participantB,
          body: d.body,
          createdAt: tsToIso(d.createdAt),
        };
      });
      emit();
    },
    (error) => handleFirestoreError(error, OperationType.LIST, `conversations/${convId}/messages`)
  );
  const uB = onSnapshot(
    qB,
    (snap) => {
      mB = snap.docs.map((docSnap) => {
        const d = docSnap.data();
        return {
          id: docSnap.id,
          senderId: d.senderId,
          participantA: d.participantA,
          participantB: d.participantB,
          body: d.body,
          createdAt: tsToIso(d.createdAt),
        };
      });
      emit();
    },
    (error) => handleFirestoreError(error, OperationType.LIST, `conversations/${convId}/messages`)
  );
  return () => {
    uA();
    uB();
  };
}

export async function sendDirectMessage(params: {
  conv: Conversation;
  senderId: string;
  body: string;
}): Promise<void> {
  const ref = doc(collection(db, 'conversations', params.conv.id, 'messages'));
  const path = `conversations/${params.conv.id}/messages/${ref.id}`;
  try {
    const trimmed = params.body.trim().slice(0, VALIDATION_LIMITS.DM_MAX);
    const batch = writeBatch(db);
    batch.set(ref, {
      senderId: params.senderId,
      participantA: params.conv.participantA,
      participantB: params.conv.participantB,
      body: trimmed,
      createdAt: serverTimestamp(),
    });
    batch.update(doc(db, 'conversations', params.conv.id), {
      lastMessage: trimmed.slice(0, 300),
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export function subscribeNotifications(
  uid: string,
  onData: (items: AppNotification[]) => void
): Unsubscribe {
  const q = query(
    collection(db, 'notifications'),
    where('recipientId', '==', uid),
    orderBy('createdAt', 'desc')
  );
  return onSnapshot(
    q,
    (snap) => {
      onData(
        snap.docs.map((docSnap) => {
          const d = docSnap.data();
          return {
            id: docSnap.id,
            recipientId: d.recipientId,
            type: d.type,
            title: d.title,
            message: d.message,
            read: Boolean(d.read),
            createdAt: tsToIso(d.createdAt),
          } as AppNotification;
        })
      );
    },
    (error) => handleFirestoreError(error, OperationType.LIST, 'notifications')
  );
}

export async function markNotificationRead(notifId: string): Promise<void> {
  const path = `notifications/${notifId}`;
  try {
    await updateDoc(doc(db, 'notifications', notifId), { read: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export function subscribeErrorLogs(
  uid: string,
  isAdminUser: boolean,
  onData: (logs: ErrorLogEntry[]) => void
): Unsubscribe {
  const q = isAdminUser
    ? query(collection(db, 'errorLogs'), orderBy('createdAt', 'desc'))
    : query(collection(db, 'errorLogs'), where('reporterId', '==', uid));
  return onSnapshot(
    q,
    (snap) => {
      onData(
        snap.docs.map((docSnap) => {
          const d = docSnap.data();
          return {
            id: docSnap.id,
            reporterId: d.reporterId,
            appId: d.appId,
            severity: d.severity,
            source: d.source,
            message: d.message,
            status: d.status,
            createdAt: tsToIso(d.createdAt),
            updatedAt: tsToIso(d.updatedAt),
          } as ErrorLogEntry;
        })
      );
    },
    (error) => handleFirestoreError(error, OperationType.LIST, 'errorLogs')
  );
}

export async function reportErrorLog(params: {
  reporterId: string;
  appId?: string;
  severity: ErrorSeverity;
  source: string;
  message: string;
}): Promise<void> {
  const ref = doc(collection(db, 'errorLogs'));
  const path = `errorLogs/${ref.id}`;
  try {
    await setDoc(ref, {
      reporterId: params.reporterId,
      ...(params.appId ? { appId: params.appId } : {}),
      severity: params.severity,
      source: params.source.trim().slice(0, 100),
      message: params.message.trim().slice(0, 1000),
      status: 'open',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function resolveErrorLog(logId: string): Promise<void> {
  const path = `errorLogs/${logId}`;
  try {
    await updateDoc(doc(db, 'errorLogs', logId), {
      status: 'resolved',
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function saveRbacRoleConfig(config: RbacRoleConfig): Promise<void> {
  const path = `rbacRoles/${config.roleId}`;
  try {
    await setDoc(doc(db, 'rbacRoles', config.roleId), {
      roleId: config.roleId,
      label: config.label.slice(0, 60),
      permissions: config.permissions.slice(0, 30),
      updatedBy: config.updatedBy,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

function mapCollabDoc(id: string, d: Record<string, unknown>): CollabWorkspace {
  return {
    id,
    appId: String(d.appId || ''),
    appTitle: String(d.appTitle || ''),
    ownerId: String(d.ownerId || ''),
    ownerName: String(d.ownerName || ''),
    ownerGithubLogin: typeof d.ownerGithubLogin === 'string' ? d.ownerGithubLogin : undefined,
    requesterId: String(d.requesterId || ''),
    requesterName: String(d.requesterName || ''),
    requesterGithubLogin:
      typeof d.requesterGithubLogin === 'string' ? d.requesterGithubLogin : undefined,
    repoFullName: typeof d.repoFullName === 'string' ? d.repoFullName : undefined,
    repoUrl: typeof d.repoUrl === 'string' ? d.repoUrl : undefined,
    message: String(d.message || ''),
    linkedWorkflows: Array.isArray(d.linkedWorkflows)
      ? d.linkedWorkflows.filter((w): w is string => typeof w === 'string')
      : [],
    sharedWorkspaceNotes:
      typeof d.sharedWorkspaceNotes === 'string' ? d.sharedWorkspaceNotes : undefined,
    status: (d.status as CollabWorkspace['status']) || 'pending',
    createdAt: tsToIso(d.createdAt),
    updatedAt: tsToIso(d.updatedAt),
  };
}

export function subscribeCollabWorkspaces(
  uid: string,
  onData: (items: CollabWorkspace[]) => void
): Unsubscribe {
  const qOwned = query(collection(db, 'collabWorkspaces'), where('ownerId', '==', uid));
  const qReq = query(collection(db, 'collabWorkspaces'), where('requesterId', '==', uid));
  let owned: CollabWorkspace[] = [];
  let requested: CollabWorkspace[] = [];

  const emit = () => {
    const merged = new Map<string, CollabWorkspace>();
    for (const w of [...owned, ...requested]) merged.set(w.id, w);
    onData(
      Array.from(merged.values()).sort((a, b) =>
        (b.updatedAt || '').localeCompare(a.updatedAt || '')
      )
    );
  };

  const u1 = onSnapshot(
    qOwned,
    (snap) => {
      owned = snap.docs.map((docSnap) => mapCollabDoc(docSnap.id, docSnap.data()));
      emit();
    },
    (error) => handleFirestoreError(error, OperationType.LIST, 'collabWorkspaces')
  );
  const u2 = onSnapshot(
    qReq,
    (snap) => {
      requested = snap.docs.map((docSnap) => mapCollabDoc(docSnap.id, docSnap.data()));
      emit();
    },
    (error) => handleFirestoreError(error, OperationType.LIST, 'collabWorkspaces')
  );

  return () => {
    u1();
    u2();
  };
}

export async function createCollabRequest(params: {
  app: IndieApp;
  requester: UserPublicProfile;
  message: string;
}): Promise<string> {
  const ref = doc(collection(db, 'collabWorkspaces'));
  const path = `collabWorkspaces/${ref.id}`;
  try {
    const batch = writeBatch(db);
    batch.set(ref, {
      appId: params.app.id,
      appTitle: params.app.title.slice(0, VALIDATION_LIMITS.APP_TITLE_MAX),
      ownerId: params.app.ownerId,
      ownerName: params.app.ownerName.slice(0, VALIDATION_LIMITS.DISPLAY_NAME_MAX),
      requesterId: params.requester.uid,
      requesterName: params.requester.displayName.slice(0, VALIDATION_LIMITS.DISPLAY_NAME_MAX),
      ...(params.requester.githubLogin
        ? { requesterGithubLogin: params.requester.githubLogin.slice(0, VALIDATION_LIMITS.GITHUB_LOGIN_MAX) }
        : {}),
      ...(params.app.githubRepoFullName
        ? { repoFullName: params.app.githubRepoFullName.slice(0, VALIDATION_LIMITS.GITHUB_REPO_MAX) }
        : {}),
      ...(params.app.githubRepoUrl
        ? { repoUrl: params.app.githubRepoUrl.slice(0, VALIDATION_LIMITS.DEV_URL_MAX) }
        : {}),
      message: params.message.trim().slice(0, VALIDATION_LIMITS.COLLAB_MSG_MAX),
      status: 'pending',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    batch.set(doc(collection(db, 'notifications')), {
      recipientId: params.app.ownerId,
      type: 'collab_request' as NotificationType,
      title: 'Neue APK-Mitarbeitsanfrage',
      message: `${params.requester.displayName} möchte gemeinsam an "${params.app.title}" (APK / GitHub) arbeiten.`,
      read: false,
      createdAt: serverTimestamp(),
    });
    await batch.commit();
    return ref.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function respondCollabRequest(params: {
  workspace: CollabWorkspace;
  decision: 'accepted' | 'declined';
  ownerGithubLogin?: string;
  repoFullName?: string;
  repoUrl?: string;
}): Promise<void> {
  const path = `collabWorkspaces/${params.workspace.id}`;
  try {
    const batch = writeBatch(db);
    const updatePayload: Record<string, unknown> = {
      status: params.decision,
      updatedAt: serverTimestamp(),
    };
    if (params.ownerGithubLogin?.trim()) {
      updatePayload.ownerGithubLogin = params.ownerGithubLogin
        .trim()
        .slice(0, VALIDATION_LIMITS.GITHUB_LOGIN_MAX);
    }
    if (params.repoFullName?.trim()) {
      updatePayload.repoFullName = params.repoFullName
        .trim()
        .slice(0, VALIDATION_LIMITS.GITHUB_REPO_MAX);
    }
    if (params.repoUrl?.trim()) {
      updatePayload.repoUrl = params.repoUrl.trim().slice(0, VALIDATION_LIMITS.DEV_URL_MAX);
    }
    batch.update(doc(db, 'collabWorkspaces', params.workspace.id), updatePayload);
    if (params.decision === 'accepted') {
      batch.set(doc(collection(db, 'notifications')), {
        recipientId: params.workspace.requesterId,
        type: 'collab_accepted' as NotificationType,
        title: 'APK-Kollaboration angenommen',
        message: `${params.workspace.ownerName} hat deine Mitarbeit an "${params.workspace.appTitle}" freigeschaltet. Der gemeinsame GitHub-Workspace ist aktiv.`,
        read: false,
        createdAt: serverTimestamp(),
      });
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateCollabWorkspaceLinks(params: {
  workspaceId: string;
  isOwner: boolean;
  linkedWorkflows?: string[];
  sharedWorkspaceNotes?: string;
  ownerGithubLogin?: string;
  requesterGithubLogin?: string;
  repoFullName?: string;
  repoUrl?: string;
}): Promise<void> {
  const path = `collabWorkspaces/${params.workspaceId}`;
  try {
    const payload: Record<string, unknown> = {
      updatedAt: serverTimestamp(),
    };
    if (params.linkedWorkflows !== undefined) {
      payload.linkedWorkflows = params.linkedWorkflows
        .map((w) => w.trim().slice(0, 120))
        .filter(Boolean)
        .slice(0, 10);
    }
    if (params.sharedWorkspaceNotes !== undefined) {
      payload.sharedWorkspaceNotes = params.sharedWorkspaceNotes
        .trim()
        .slice(0, VALIDATION_LIMITS.COLLAB_NOTES_MAX);
    }
    if (params.isOwner) {
      if (params.ownerGithubLogin?.trim()) {
        payload.ownerGithubLogin = params.ownerGithubLogin
          .trim()
          .slice(0, VALIDATION_LIMITS.GITHUB_LOGIN_MAX);
      }
      if (params.repoFullName?.trim()) {
        payload.repoFullName = params.repoFullName
          .trim()
          .slice(0, VALIDATION_LIMITS.GITHUB_REPO_MAX);
      }
      if (params.repoUrl?.trim()) {
        payload.repoUrl = params.repoUrl.trim().slice(0, VALIDATION_LIMITS.DEV_URL_MAX);
      }
    } else if (params.requesterGithubLogin?.trim()) {
      payload.requesterGithubLogin = params.requesterGithubLogin
        .trim()
        .slice(0, VALIDATION_LIMITS.GITHUB_LOGIN_MAX);
    }
    await updateDoc(doc(db, 'collabWorkspaces', params.workspaceId), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export function subscribeCollabTasks(
  collabId: string,
  uid: string,
  isOwner: boolean,
  onData: (tasks: CollabTask[]) => void
): Unsubscribe {
  const q = query(
    collection(db, 'collabWorkspaces', collabId, 'tasks'),
    where(isOwner ? 'ownerId' : 'requesterId', '==', uid)
  );
  return onSnapshot(
    q,
    (snap) => {
      const items = snap.docs.map((docSnap) => {
        const d = docSnap.data();
        return {
          id: docSnap.id,
          ownerId: d.ownerId,
          requesterId: d.requesterId,
          authorId: d.authorId,
          authorName: d.authorName,
          title: d.title,
          workflowName: d.workflowName,
          status: d.status,
          createdAt: tsToIso(d.createdAt),
          updatedAt: tsToIso(d.updatedAt),
        } as CollabTask;
      });
      onData(items.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || '')));
    },
    (error) => handleFirestoreError(error, OperationType.LIST, `collabWorkspaces/${collabId}/tasks`)
  );
}

export async function createCollabTask(params: {
  workspace: CollabWorkspace;
  author: UserPublicProfile;
  title: string;
  workflowName?: string;
}): Promise<void> {
  const ref = doc(collection(db, 'collabWorkspaces', params.workspace.id, 'tasks'));
  const path = `collabWorkspaces/${params.workspace.id}/tasks/${ref.id}`;
  try {
    await setDoc(ref, {
      ownerId: params.workspace.ownerId,
      requesterId: params.workspace.requesterId,
      authorId: params.author.uid,
      authorName: params.author.displayName.slice(0, VALIDATION_LIMITS.DISPLAY_NAME_MAX),
      title: params.title.trim().slice(0, VALIDATION_LIMITS.TASK_TITLE_MAX),
      ...(params.workflowName?.trim()
        ? { workflowName: params.workflowName.trim().slice(0, 120) }
        : {}),
      status: 'todo',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateCollabTaskStatus(params: {
  collabId: string;
  taskId: string;
  status: CollabTask['status'];
}): Promise<void> {
  const path = `collabWorkspaces/${params.collabId}/tasks/${params.taskId}`;
  try {
    await updateDoc(doc(db, 'collabWorkspaces', params.collabId, 'tasks', params.taskId), {
      status: params.status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

function mapCircleDoc(id: string, d: Record<string, unknown>): CirclePost {
  return {
    id,
    authorId: String(d.authorId || ''),
    authorName: String(d.authorName || ''),
    authorHandle: String(d.authorHandle || ''),
    authorPhotoURL: typeof d.authorPhotoURL === 'string' ? d.authorPhotoURL : undefined,
    body: String(d.body || ''),
    hashtags: Array.isArray(d.hashtags)
      ? d.hashtags.filter((h): h is string => typeof h === 'string')
      : [],
    imageUrl: typeof d.imageUrl === 'string' ? d.imageUrl : undefined,
    videoUrl: typeof d.videoUrl === 'string' ? d.videoUrl : undefined,
    linkUrl: typeof d.linkUrl === 'string' ? d.linkUrl : undefined,
    linkedAppId: typeof d.linkedAppId === 'string' ? d.linkedAppId : undefined,
    linkedAppTitle: typeof d.linkedAppTitle === 'string' ? d.linkedAppTitle : undefined,
    linkedAppPackage: typeof d.linkedAppPackage === 'string' ? d.linkedAppPackage : undefined,
    status: (d.status as CirclePost['status']) || 'published',
    areUpCount: Number(d.areUpCount ?? 0),
    areDownCount: Number(d.areDownCount ?? 0),
    commentsCount: Number(d.commentsCount ?? 0),
    createdAt: tsToIso(d.createdAt),
    updatedAt: tsToIso(d.updatedAt),
  };
}

export function subscribeCircles(
  limitCount: number,
  onData: (circles: CirclePost[], hasMore: boolean) => void
): Unsubscribe {
  const safeLimit = Math.max(10, limitCount);
  const q = query(
    collection(db, 'circles'),
    where('status', '==', 'published'),
    orderBy('createdAt', 'desc'),
    limit(safeLimit + 1)
  );
  return onSnapshot(
    q,
    (snap) => {
      const hasMore = snap.docs.length > safeLimit;
      const items = snap.docs
        .slice(0, safeLimit)
        .map((docSnap) => mapCircleDoc(docSnap.id, docSnap.data()));
      onData(items, hasMore);
    },
    (error) => handleFirestoreError(error, OperationType.LIST, 'circles')
  );
}

export async function getCircleById(circleId: string): Promise<CirclePost | null> {
  const path = `circles/${circleId}`;
  try {
    const snap = await getDoc(doc(db, 'circles', circleId));
    if (!snap.exists()) return null;
    return mapCircleDoc(snap.id, snap.data());
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function createCirclePost(params: {
  author: UserPublicProfile;
  body: string;
  hashtags: string[];
  imageUrl?: string;
  videoUrl?: string;
  linkUrl?: string;
  linkedApp?: Pick<IndieApp, 'id' | 'title' | 'packageName'> | null;
}): Promise<string> {
  const ref = doc(collection(db, 'circles'));
  const path = `circles/${ref.id}`;
  try {
    const cleanBody = params.body.trim().slice(0, VALIDATION_LIMITS.CIRCLE_BODY_MAX);
    const cleanTags = params.hashtags
      .map((t) => t.trim().slice(0, VALIDATION_LIMITS.CIRCLE_HASHTAG_LEN_MAX))
      .filter(Boolean)
      .slice(0, VALIDATION_LIMITS.CIRCLE_HASHTAGS_MAX);
    await setDoc(ref, {
      authorId: params.author.uid,
      authorName: params.author.displayName.slice(0, VALIDATION_LIMITS.DISPLAY_NAME_MAX),
      authorHandle: params.author.handle.slice(0, VALIDATION_LIMITS.HANDLE_MAX),
      ...(params.author.photoURL?.trim()
        ? { authorPhotoURL: params.author.photoURL.trim().slice(0, 500) }
        : {}),
      body: cleanBody,
      hashtags: cleanTags,
      ...(params.imageUrl?.trim()
        ? { imageUrl: params.imageUrl.trim().slice(0, VALIDATION_LIMITS.CIRCLE_IMAGE_URL_MAX) }
        : {}),
      ...(params.videoUrl?.trim()
        ? { videoUrl: params.videoUrl.trim().slice(0, VALIDATION_LIMITS.CIRCLE_IMAGE_URL_MAX) }
        : {}),
      ...(params.linkUrl?.trim()
        ? { linkUrl: params.linkUrl.trim().slice(0, VALIDATION_LIMITS.CIRCLE_LINK_URL_MAX) }
        : {}),
      ...(params.linkedApp
        ? {
            linkedAppId: params.linkedApp.id.slice(0, 128),
            linkedAppTitle: params.linkedApp.title.slice(0, VALIDATION_LIMITS.APP_TITLE_MAX),
            linkedAppPackage: params.linkedApp.packageName.slice(
              0,
              VALIDATION_LIMITS.PACKAGE_NAME_MAX
            ),
          }
        : {}),
      status: 'published',
      areUpCount: 0,
      areDownCount: 0,
      commentsCount: 0,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return ref.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function getUserCircleVotesMap(
  uid: string,
  circleIds: string[]
): Promise<Record<string, CircleVoteType>> {
  if (!uid || circleIds.length === 0) return {};
  const entries = await Promise.all(
    circleIds.map(async (circleId) => {
      try {
        const snap = await getDoc(doc(db, 'circles', circleId, 'votes', uid));
        if (!snap.exists()) return null;
        const vote = snap.data().vote;
        if (vote === 'up' || vote === 'down') {
          return [circleId, vote] as const;
        }
        return null;
      } catch {
        return null;
      }
    })
  );
  const map: Record<string, CircleVoteType> = {};
  for (const item of entries) {
    if (item) map[item[0]] = item[1];
  }
  return map;
}

export async function voteOnCircle(
  circleId: string,
  uid: string,
  nextVote: CircleVoteType
): Promise<CircleVoteType | null> {
  const votePath = `circles/${circleId}/votes/${uid}`;
  try {
    const voteRef = doc(db, 'circles', circleId, 'votes', uid);
    const circleRef = doc(db, 'circles', circleId);
    const snap = await getDoc(voteRef);
    const batch = writeBatch(db);

    if (snap.exists()) {
      const prevVote = snap.data().vote as CircleVoteType;
      if (prevVote === nextVote) {
        // Toggle off existing vote
        batch.delete(voteRef);
        batch.update(circleRef, {
          ...(prevVote === 'up'
            ? { areUpCount: increment(-1) }
            : { areDownCount: increment(-1) }),
          updatedAt: serverTimestamp(),
        });
        await batch.commit();
        return null;
      }
      // Switch between ARE-UP and ARE-Down
      batch.update(voteRef, {
        vote: nextVote,
        updatedAt: serverTimestamp(),
      });
      batch.update(circleRef, {
        areUpCount: increment(nextVote === 'up' ? 1 : -1),
        areDownCount: increment(nextVote === 'down' ? 1 : -1),
        updatedAt: serverTimestamp(),
      });
      await batch.commit();
      return nextVote;
    }

    batch.set(voteRef, {
      userId: uid,
      vote: nextVote,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    batch.update(circleRef, {
      ...(nextVote === 'up' ? { areUpCount: increment(1) } : { areDownCount: increment(1) }),
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
    return nextVote;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, votePath);
  }
}

export function subscribeCircleComments(
  circleId: string,
  onData: (comments: CircleComment[]) => void
): Unsubscribe {
  const q = query(
    collection(db, 'circles', circleId, 'comments'),
    where('circleId', '==', circleId),
    orderBy('createdAt', 'asc')
  );
  return onSnapshot(
    q,
    (snap) => {
      onData(
        snap.docs.map((docSnap) => {
          const d = docSnap.data();
          return {
            id: docSnap.id,
            circleId: d.circleId,
            authorId: d.authorId,
            authorName: d.authorName,
            authorHandle: d.authorHandle,
            body: d.body,
            createdAt: tsToIso(d.createdAt),
          } as CircleComment;
        })
      );
    },
    (error) => handleFirestoreError(error, OperationType.LIST, `circles/${circleId}/comments`)
  );
}

export async function addCircleComment(params: {
  circleId: string;
  author: UserPublicProfile;
  body: string;
}): Promise<void> {
  const ref = doc(collection(db, 'circles', params.circleId, 'comments'));
  const path = `circles/${params.circleId}/comments/${ref.id}`;
  try {
    const batch = writeBatch(db);
    batch.set(ref, {
      circleId: params.circleId,
      authorId: params.author.uid,
      authorName: params.author.displayName.slice(0, VALIDATION_LIMITS.DISPLAY_NAME_MAX),
      authorHandle: params.author.handle.slice(0, VALIDATION_LIMITS.HANDLE_MAX),
      body: params.body.trim().slice(0, VALIDATION_LIMITS.CIRCLE_COMMENT_MAX),
      createdAt: serverTimestamp(),
    });
    batch.update(doc(db, 'circles', params.circleId), {
      commentsCount: increment(1),
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}
