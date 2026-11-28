import type {
  GitHubReleaseSummary,
  GitHubRepoSummary,
  GitHubUserInfo,
  GitHubWorkflowRunSummary,
  GitHubWorkflowSummary,
} from '../types/domain';

export type GitHubAuthMethod = 'oauth' | 'pat';

export interface GitHubStatusResponse {
  configured: boolean;
  callbackUrl: string;
  user: GitHubUserInfo | null;
  authMethod: GitHubAuthMethod | null;
}

export interface GitHubRepoDetailsResponse {
  repository: GitHubRepoSummary;
  workflows: GitHubWorkflowSummary[];
  runs: GitHubWorkflowRunSummary[];
  releases: GitHubReleaseSummary[];
}

export async function fetchGitHubStatus(): Promise<GitHubStatusResponse> {
  const res = await fetch('/api/github/status', {
    credentials: 'include',
  });
  if (!res.ok) {
    throw new Error('GitHub-Status konnte nicht abgerufen werden.');
  }
  return res.json();
}

export async function fetchGitHubAuthUrl(): Promise<{ url: string; redirectUri: string }> {
  const res = await fetch('/api/auth/github/url', {
    credentials: 'include',
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || 'GitHub OAuth URL konnte nicht erzeugt werden.');
  }
  return data;
}

export async function connectGitHubWithPat(
  token: string
): Promise<{ user: GitHubUserInfo; authMethod: GitHubAuthMethod }> {
  const res = await fetch('/api/github/pat', {
    method: 'POST',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      'X-Requested-With': 'PlayCircle14',
    },
    body: JSON.stringify({ token }),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || 'GitHub PAT-Verbindung fehlgeschlagen.');
  }
  return data;
}

export async function fetchGitHubMe(): Promise<{
  user: GitHubUserInfo | null;
  authMethod?: GitHubAuthMethod | null;
}> {
  const res = await fetch('/api/github/me', {
    credentials: 'include',
  });
  if (res.status === 401) return { user: null, authMethod: null };
  if (!res.ok) {
    throw new Error('GitHub-Profil konnte nicht geladen werden.');
  }
  return res.json();
}

export async function logoutGitHub(): Promise<void> {
  const res = await fetch('/api/github/logout', {
    method: 'POST',
    credentials: 'include',
    headers: {
      'X-Requested-With': 'PlayCircle14',
    },
  });
  if (!res.ok) {
    throw new Error('GitHub-Abmeldung fehlgeschlagen.');
  }
}

export async function fetchGitHubRepos(): Promise<GitHubRepoSummary[]> {
  const res = await fetch('/api/github/repos', {
    credentials: 'include',
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || 'Repositories konnten nicht geladen werden.');
  }
  return data.repos || [];
}

export async function fetchGitHubRepoDetails(
  owner: string,
  repo: string
): Promise<GitHubRepoDetailsResponse> {
  const params = new URLSearchParams({ owner, repo });
  const res = await fetch(`/api/github/repo-details?${params.toString()}`, {
    credentials: 'include',
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || 'Repository-Details konnten nicht geladen werden.');
  }
  return data;
}

export async function dispatchGitHubWorkflow(params: {
  owner: string;
  repo: string;
  workflowId: string | number;
  ref: string;
}): Promise<{ dispatched: boolean; workflowId: string; ref: string }> {
  const res = await fetch('/api/github/dispatch-workflow', {
    method: 'POST',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      'X-Requested-With': 'PlayCircle14',
    },
    body: JSON.stringify(params),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || 'GitHub Actions Workflow konnte nicht gestartet werden.');
  }
  return data;
}
