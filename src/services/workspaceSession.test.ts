import test from 'node:test';
import assert from 'node:assert/strict';
import { WorkspaceSession, WORKSPACE_SCOPES, normalizeWorkspaceScopes, WorkspaceSessionEndedError, WORKSPACE_TOKEN_TTL_MS } from './workspaceSession.ts';

const scopes = [WORKSPACE_SCOPES.gmailSend];

test('scope requests are non-empty, allowlisted, deduplicated and sorted', () => {
  assert.deepEqual(normalizeWorkspaceScopes([WORKSPACE_SCOPES.tasksRead, ...scopes, ...scopes]), [...scopes, WORKSPACE_SCOPES.tasksRead].sort());
  assert.throws(() => normalizeWorkspaceScopes([]));
  assert.throws(() => normalizeWorkspaceScopes(['https://mail.google.com/' as typeof scopes[number]]));
  assert.equal(WORKSPACE_SCOPES.tasksRead, 'https://www.googleapis.com/auth/tasks.readonly');
});

test('logout invalidates pending consent and clears cached credentials', async () => {
  const session = new WorkspaceSession();
  const generation = session.generation;
  session.store('alice', scopes, 'previous', generation);
  let finish!: (token: string) => void;
  const consent = new Promise<string>(resolve => { finish = resolve; });
  const pending = consent.then(token => session.store('alice', scopes, token, generation));
  session.invalidate();
  finish('late');
  await assert.rejects(pending, WorkspaceSessionEndedError);
  assert.equal(session.size, 0);
  assert.equal(session.get('alice', scopes), null);
});

test('retention timer removes idle credentials and reuse is isolated by user and scopes', t => {
  t.mock.timers.enable({ apis: ['Date', 'setTimeout'], now: 0 });
  const session = new WorkspaceSession();
  session.store('alice', scopes, 'token', session.generation);
  assert.equal(session.get('alice', scopes), 'token');
  assert.equal(session.get('bob', scopes), null);
  assert.equal(session.get('alice', [WORKSPACE_SCOPES.gmailRead]), null);
  t.mock.timers.tick(WORKSPACE_TOKEN_TTL_MS);
  assert.equal(session.size, 0);
  assert.equal(session.get('alice', scopes), null);
});

test('replacement cancels the old expiry and a late timer cannot delete the replacement', t => {
  t.mock.timers.enable({ apis: ['Date', 'setTimeout'], now: 0 });
  const session = new WorkspaceSession();
  session.store('alice', scopes, 'old', session.generation);
  t.mock.timers.tick(60_000);
  session.store('alice', scopes, 'new', session.generation);
  t.mock.timers.tick(WORKSPACE_TOKEN_TTL_MS - 60_000);
  assert.equal(session.get('alice', scopes), 'new');
  t.mock.timers.tick(60_000);
  assert.equal(session.size, 0);
});

test('expired credentials are never reused after a suspended or delayed timer', t => {
  t.mock.timers.enable({ apis: ['Date', 'setTimeout'], now: 0 });
  const session = new WorkspaceSession();
  session.store('alice', scopes, 'token', session.generation);
  t.mock.timers.setTime(WORKSPACE_TOKEN_TTL_MS);
  assert.equal(session.get('alice', scopes), null);
  assert.equal(session.size, 0);
});
