import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  reauthenticateWithPopup,
  signInWithPopup,
  type User,
} from 'firebase/auth';
import { doc, getDocFromServer, getFirestore } from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

export const WORKSPACE_SCOPES = {
  gmailSend: 'https://www.googleapis.com/auth/gmail.send',
  gmailRead: 'https://www.googleapis.com/auth/gmail.readonly',
  driveFile: 'https://www.googleapis.com/auth/drive.file',
  driveRead: 'https://www.googleapis.com/auth/drive.readonly',
  tasksRead: 'https://www.googleapis.com/auth/tasks.readonly',
  tasksWrite: 'https://www.googleapis.com/auth/tasks',
  formsWrite: 'https://www.googleapis.com/auth/forms.body',
  formsRead: 'https://www.googleapis.com/auth/forms.responses.readonly',
  contactsRead: 'https://www.googleapis.com/auth/contacts.readonly',
} as const;

export type WorkspaceScope = (typeof WORKSPACE_SCOPES)[keyof typeof WORKSPACE_SCOPES];

const typedConfig = firebaseConfig as typeof firebaseConfig & {
  firestoreDatabaseId?: string;
};

export const firebaseApp = initializeApp(firebaseConfig);
export const db = typedConfig.firestoreDatabaseId
  ? getFirestore(firebaseApp, typedConfig.firestoreDatabaseId)
  : getFirestore(firebaseApp);
export const auth = getAuth(firebaseApp);

const provider = new GoogleAuthProvider();
provider.setCustomParameters({ prompt: 'select_account' });

let isSigningIn = false;
let cachedAccessToken: string | null = null;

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

export function initAuth(
  onAuthChange: (user: User | null, token: string | null) => void
) {
  return onAuthStateChanged(auth, (user) => {
    if (user) {
      onAuthChange(user, cachedAccessToken);
    } else if (!isSigningIn) {
      cachedAccessToken = null;
      onAuthChange(null, null);
    }
  });
}

export async function googleSignIn(): Promise<{ user: User; accessToken: string | null }> {
  try {
    isSigningIn = true;
    const result = await signInWithPopup(auth, provider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    cachedAccessToken = credential?.accessToken ?? null;
    return { user: result.user, accessToken: cachedAccessToken };
  } finally {
    isSigningIn = false;
  }
}

export async function googleWorkspaceSignIn(
  scopes: readonly WorkspaceScope[]
): Promise<{ user: User; accessToken: string | null }> {
  const workspaceProvider = new GoogleAuthProvider();
  for (const scope of scopes) {
    workspaceProvider.addScope(scope);
  }
  // New scopes trigger Google's consent screen when needed; avoid forcing it on every reconnect.
  workspaceProvider.setCustomParameters({ prompt: 'select_account' });

  try {
    isSigningIn = true;
    const currentUser = auth.currentUser;
    const result = currentUser
      ? await reauthenticateWithPopup(currentUser, workspaceProvider)
      : await signInWithPopup(auth, workspaceProvider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    cachedAccessToken = credential?.accessToken ?? null;
    return { user: result.user, accessToken: cachedAccessToken };
  } finally {
    isSigningIn = false;
  }
}

export function getAccessToken(): string | null {
  return cachedAccessToken;
}

export async function logout(): Promise<void> {
  await auth.signOut();
  cachedAccessToken = null;
}
