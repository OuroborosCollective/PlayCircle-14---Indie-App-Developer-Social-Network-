export const WORKSPACE_SCOPES = Object.freeze({
  gmailSend: 'https://www.googleapis.com/auth/gmail.send',
  gmailRead: 'https://www.googleapis.com/auth/gmail.readonly',
  driveFile: 'https://www.googleapis.com/auth/drive.file',
  driveRead: 'https://www.googleapis.com/auth/drive.readonly',
  tasksRead: 'https://www.googleapis.com/auth/tasks.readonly',
  tasksWrite: 'https://www.googleapis.com/auth/tasks',
  formsWrite: 'https://www.googleapis.com/auth/forms.body',
  formsRead: 'https://www.googleapis.com/auth/forms.responses.readonly',
  contactsRead: 'https://www.googleapis.com/auth/contacts.readonly',
} as const);

export type WorkspaceScope = (typeof WORKSPACE_SCOPES)[keyof typeof WORKSPACE_SCOPES];
export const WORKSPACE_TOKEN_TTL_MS = 45 * 60 * 1000;
const allowedScopes = new Set<string>(Object.values(WORKSPACE_SCOPES));

export function normalizeWorkspaceScopes(scopes: readonly WorkspaceScope[]): WorkspaceScope[] {
  if (!scopes.length || scopes.some(scope => !allowedScopes.has(scope))) {
    throw new Error('Invalid Workspace scope request.');
  }
  return Array.from(new Set(scopes)).sort();
}

export class WorkspaceSessionEndedError extends Error {
  constructor() {
    super('Workspace session ended.');
    this.name = 'WorkspaceSessionEndedError';
  }
}

type Entry = { token: string; expiresAt: number; timer: ReturnType<typeof setTimeout> };

// Owns the sole retained copy of each Workspace token. Never persist credentials.
export class WorkspaceSession {
  #generation = 0;
  #entries = new Map<string, Entry>();

  get generation() { return this.#generation; }
  get size() { return this.#entries.size; }

  isCurrent(generation: number) { return this.#generation === generation; }

  assertCurrent(generation: number) {
    if (!this.isCurrent(generation)) throw new WorkspaceSessionEndedError();
  }

  invalidate() {
    this.#generation += 1;
    for (const entry of this.#entries.values()) clearTimeout(entry.timer);
    this.#entries.clear();
  }

  #key(uid: string, scopes: readonly WorkspaceScope[]) {
    return JSON.stringify([uid, normalizeWorkspaceScopes(scopes)]);
  }

  #remove(key: string) {
    const entry = this.#entries.get(key);
    if (entry) clearTimeout(entry.timer);
    this.#entries.delete(key);
  }

  pruneExpired() {
    for (const [key, entry] of this.#entries) {
      if (entry.expiresAt <= Date.now()) this.#remove(key);
    }
  }

  get(uid: string, scopes: readonly WorkspaceScope[]): string | null {
    this.pruneExpired();
    const key = this.#key(uid, scopes);
    const entry = this.#entries.get(key);
    if (!entry) return null;
    if (entry.expiresAt <= Date.now() + 30_000) {
      this.#remove(key);
      return null;
    }
    return entry.token;
  }

  store(uid: string, scopes: readonly WorkspaceScope[], token: string, generation: number): string {
    this.assertCurrent(generation);
    if (!uid || !token) throw new Error('Missing Workspace credentials.');
    const key = this.#key(uid, scopes);
    this.#remove(key);
    const expiresAt = Date.now() + WORKSPACE_TOKEN_TTL_MS;
    const timer = setTimeout(() => {
      if (this.#entries.get(key)?.timer === timer) this.#remove(key);
    }, WORKSPACE_TOKEN_TTL_MS);
    this.#entries.set(key, { token, expiresAt, timer });
    return token;
  }
}
