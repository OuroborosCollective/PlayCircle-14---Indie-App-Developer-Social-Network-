import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  reauthenticateWithPopup,
  signInWithPopup,
  type User,
  type UserCredential,
} from 'firebase/auth';
import { doc, getDocFromServer, getFirestore } from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

import { WorkspaceSession, WorkspaceSessionEndedError, normalizeWorkspaceScopes, type WorkspaceScope } from './workspaceSession';
export { WORKSPACE_SCOPES, WorkspaceSessionEndedError, type WorkspaceScope } from './workspaceSession';

const typedConfig = firebaseConfig as typeof firebaseConfig & {
  firestoreDatabaseId?: string;
};

export const firebaseApp = initializeApp(firebaseConfig);
export const db = typedConfig.firestoreDatabaseId
  ? getFirestore(firebaseApp, typedConfig.firestoreDatabaseId)
  : getFirestore(firebaseApp);
export const auth = getAuth(firebaseApp);

const workspaceSession = new WorkspaceSession();
let activePopupGeneration: number | null = null;
let logoutPending: Promise<void> | null = null;

// Keep one popup in flight, including after logout invalidates it.
async function runGooglePopup(open: () => Promise<UserCredential>): Promise<UserCredential> {
  if (activePopupGeneration !== null || logoutPending) {
    throw new Error('Google authentication is already in progress.');
  }
  const generation = workspaceSession.generation;
  activePopupGeneration = generation;
  try {
    const result = await open();
    if (!workspaceSession.isCurrent(generation)) {
      // A late Firebase sign-in must not recreate the signed-out session.
      if (auth.currentUser?.uid === result.user.uid) await auth.signOut();
      throw new WorkspaceSessionEndedError();
    }
    return result;
  } finally {
    activePopupGeneration = null;
  }
}

export function getWorkspaceSessionGeneration(): number {
  return workspaceSession.generation;
}

export function assertWorkspaceSession(generation: number, uid: string): void {
  workspaceSession.assertCurrent(generation);
  if (logoutPending || auth.currentUser?.uid !== uid) throw new WorkspaceSessionEndedError();
}

export function pruneWorkspaceTokens(): void {
  workspaceSession.pruneExpired();
}

export async function testConnection(): Promise<{ ok: boolean; error?: string }> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    return { ok: true };
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    if (message.includes('the client is offline')) {
      console.error('Firestore connection check failed: client is offline.');
    }
    return { ok: false, error: message };
  }
}

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((p) => ({
          providerId: p.providerId,
          email: p.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error:', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export function initAuth(onAuthChange: (user: User | null) => void) {
  let lastUid = auth.currentUser?.uid ?? null;
  return onAuthStateChanged(auth, (user) => {
    const uid = user?.uid ?? null;
    if (lastUid !== null && lastUid !== uid) workspaceSession.invalidate();
    lastUid = uid;
    // Ignore a sign-in event from a popup invalidated by logout.
    if (user && (logoutPending || (activePopupGeneration !== null && !workspaceSession.isCurrent(activePopupGeneration)))) return;
    onAuthChange(user);
  });
}

export async function googleSignIn(): Promise<{ user: User }> {
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  const result = await runGooglePopup(() => signInWithPopup(auth, provider));
  return { user: result.user };
}

export async function googleWorkspaceSignIn(
  scopes: readonly WorkspaceScope[]
): Promise<{ user: User; accessToken: string }> {
  const user = auth.currentUser;
  if (!user || logoutPending) throw new WorkspaceSessionEndedError();
  const requestedScopes = normalizeWorkspaceScopes(scopes);
  const generation = workspaceSession.generation;
  const cached = workspaceSession.get(user.uid, requestedScopes);
  if (cached) return { user, accessToken: cached };

  const workspaceProvider = new GoogleAuthProvider();
  for (const scope of requestedScopes) workspaceProvider.addScope(scope);
  // Ask for feature-specific scopes only, and keep the current Firebase account.
  if (user.email) workspaceProvider.setCustomParameters({ login_hint: user.email });
  const result = await runGooglePopup(() => reauthenticateWithPopup(user, workspaceProvider));
  assertWorkspaceSession(generation, user.uid);
  if (result.user.uid !== user.uid) throw new WorkspaceSessionEndedError();
  const token = GoogleAuthProvider.credentialFromResult(result)?.accessToken;
  if (!token) throw new Error('Google did not return a Workspace access token.');
  return { user: result.user, accessToken: workspaceSession.store(user.uid, requestedScopes, token, generation) };
}

export async function logout(): Promise<void> {
  workspaceSession.invalidate();
  if (logoutPending) return logoutPending;
  logoutPending = auth.signOut();
  try {
    await logoutPending;
  } finally {
    logoutPending = null;
  }
}
