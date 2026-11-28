import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  ExternalLink,
  Eye,
  EyeOff,
  FolderGit2,
  GitBranch,
  Handshake,
  KeyRound,
  Link2,
  PackageCheck,
  Play,
  Plus,
  RefreshCw,
  Unlink,
  Workflow,
  XCircle,
} from 'lucide-react';
import {
  VALIDATION_LIMITS,
  type CollabTask,
  type CollabWorkspace,
  type GitHubRepoSummary,
  type GitHubUserInfo,
  type IndieApp,
  type UserPublicProfile,
} from '../types/domain';
import {
  createCollabRequest,
  createCollabTask,
  linkGithubRepoToApp,
  respondCollabRequest,
  subscribeCollabTasks,
  subscribeCollabWorkspaces,
  updateCollabTaskStatus,
  updateCollabWorkspaceLinks,
  updateUserProfile,
} from '../services/firestoreData';
import {
  connectGitHubWithPat,
  dispatchGitHubWorkflow,
  fetchGitHubAuthUrl,
  fetchGitHubMe,
  fetchGitHubRepoDetails,
  fetchGitHubRepos,
  fetchGitHubStatus,
  logoutGitHub,
  type GitHubAuthMethod,
  type GitHubRepoDetailsResponse,
} from '../services/githubApi';
import { ConfirmModal } from './ConfirmModal';
import { GoogleSignInButton } from './GoogleSignInButton';
import { useI18n } from '../i18n/I18nContext';
import { interpolate } from '../i18n/types';

interface GitHubCollabViewProps {
  currentUser: UserPublicProfile | null;
  apps: IndieApp[];
  onSignIn: () => void;
  initialAppId?: string | null;
}

const PROD_CALLBACK_URL =
  'https://ais-pre-dauemsvfrh7v3halo6elgu-13003495091.europe-west2.run.app/auth/github/callback';
const DEV_CALLBACK_URL =
  'https://ais-dev-dauemsvfrh7v3halo6elgu-13003495091.europe-west2.run.app/auth/github/callback';

export function GitHubCollabView({
  currentUser,
  apps,
  onSignIn,
  initialAppId = null,
}: GitHubCollabViewProps) {
  const { messages } = useI18n();
  const gh = messages.github;
  const [ghConfigured, setGhConfigured] = useState(false);
  const [ghCallbackUrl, setGhCallbackUrl] = useState(DEV_CALLBACK_URL);
  const [ghUser, setGhUser] = useState<GitHubUserInfo | null>(null);
  const [ghAuthMethod, setGhAuthMethod] = useState<GitHubAuthMethod | null>(null);
  const [ghRepos, setGhRepos] = useState<GitHubRepoSummary[]>([]);
  const [loadingGh, setLoadingGh] = useState(true);
  const [ghError, setGhError] = useState<string | null>(null);
  const [ghNotice, setGhNotice] = useState<string | null>(null);
  const [patToken, setPatToken] = useState('');
  const [showPat, setShowPat] = useState(false);
  const [connectingPat, setConnectingPat] = useState(false);

  const [workspaces, setWorkspaces] = useState<CollabWorkspace[]>([]);
  const [selectedWorkspaceId, setSelectedWorkspaceId] = useState<string | null>(null);
  const [tasks, setTasks] = useState<CollabTask[]>([]);

  // App Repo Linking state
  const myOwnedApps = useMemo(
    () => (currentUser ? apps.filter((a) => a.ownerId === currentUser.uid) : []),
    [apps, currentUser]
  );
  const [linkAppId, setLinkAppId] = useState<string>('');
  const [linkRepoFullName, setLinkRepoFullName] = useState<string>('');
  const [linkCollabOpen, setLinkCollabOpen] = useState<boolean>(true);
  const [savingRepoLink, setSavingRepoLink] = useState(false);

  // Collab Request Composer
  const otherApps = useMemo(
    () => (currentUser ? apps.filter((a) => a.ownerId !== currentUser.uid) : apps),
    [apps, currentUser]
  );
  const [reqAppId, setReqAppId] = useState<string>(initialAppId || '');
  const [reqMessage, setReqMessage] = useState<string>('');
  const [submittingReq, setSubmittingReq] = useState(false);

  // Accepted Workspace detail state
  const [repoDetails, setRepoDetails] = useState<GitHubRepoDetailsResponse | null>(null);
  const [loadingRepoDetails, setLoadingRepoDetails] = useState(false);
  const [workspaceNotes, setWorkspaceNotes] = useState('');
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskWorkflow, setNewTaskWorkflow] = useState('');
  const [confirmDispatch, setConfirmDispatch] = useState<{
    owner: string;
    repo: string;
    workflowId: number;
    workflowName: string;
    ref: string;
  } | null>(null);

  useEffect(() => {
    if (initialAppId) {
      setReqAppId(initialAppId);
    } else if (!reqAppId && otherApps.length > 0) {
      setReqAppId(otherApps[0].id);
    }
  }, [initialAppId, otherApps, reqAppId]);

  useEffect(() => {
    if (!linkAppId && myOwnedApps.length > 0) {
      setLinkAppId(myOwnedApps[0].id);
      setLinkRepoFullName(myOwnedApps[0].githubRepoFullName || '');
      setLinkCollabOpen(Boolean(myOwnedApps[0].apkCollabOpen ?? true));
    }
  }, [myOwnedApps, linkAppId]);

  const loadGitHubSession = useCallback(async () => {
    setLoadingGh(true);
    setGhError(null);
    try {
      const status = await fetchGitHubStatus();
      setGhConfigured(status.configured);
      setGhCallbackUrl(status.callbackUrl || DEV_CALLBACK_URL);
      setGhUser(status.user);
      setGhAuthMethod(status.authMethod || null);
      if (status.user) {
        const repos = await fetchGitHubRepos();
        setGhRepos(repos);
        if (currentUser && currentUser.githubLogin !== status.user.login) {
          await updateUserProfile(currentUser.uid, {
            githubLogin: status.user.login,
            githubProfileUrl: status.user.htmlUrl,
          });
        }
      } else {
        setGhRepos([]);
      }
    } catch (err) {
      setGhError(err instanceof Error ? err.message : gh.errCheckFailed);
    } finally {
      setLoadingGh(false);
    }
  }, [currentUser, gh.errCheckFailed]);

  useEffect(() => {
    loadGitHubSession();
  }, [loadGitHubSession]);

  // Listen for GitHub OAuth 2.0 popup message
  useEffect(() => {
    const onMessage = async (event: MessageEvent) => {
      const origin = event.origin || '';
      const isTrusted =
        origin === window.location.origin ||
        origin.endsWith('.run.app') ||
        origin.startsWith('http://localhost') ||
        origin.startsWith('http://127.0.0.1');
      if (!isTrusted) return;

      if (event.data?.type === 'GITHUB_OAUTH_SUCCESS') {
        try {
          const { user, authMethod } = await fetchGitHubMe();
          setGhUser(user);
          setGhAuthMethod(authMethod || 'oauth');
          if (user) {
            setGhNotice(interpolate(gh.msgConnected, { login: user.login }));
            const repos = await fetchGitHubRepos();
            setGhRepos(repos);
            if (currentUser) {
              await updateUserProfile(currentUser.uid, {
                githubLogin: user.login,
                githubProfileUrl: user.htmlUrl,
              });
            }
          }
        } catch (err) {
          setGhError(err instanceof Error ? err.message : gh.errSyncFailed);
        }
      } else if (event.data?.type === 'GITHUB_OAUTH_ERROR') {
        setGhError(event.data?.error || gh.errOAuthCancelled);
      }
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [currentUser, gh.errOAuthCancelled, gh.errSyncFailed, gh.msgConnected]);

  useEffect(() => {
    if (!currentUser) {
      setWorkspaces([]);
      return;
    }
    return subscribeCollabWorkspaces(currentUser.uid, (items) => {
      setWorkspaces(items);
      if (!selectedWorkspaceId && items.length > 0) {
        const firstAccepted = items.find((w) => w.status === 'accepted') || items[0];
        setSelectedWorkspaceId(firstAccepted.id);
      }
    });
  }, [currentUser, selectedWorkspaceId]);

  const activeWorkspace = useMemo(
    () => workspaces.find((w) => w.id === selectedWorkspaceId) || null,
    [workspaces, selectedWorkspaceId]
  );

  useEffect(() => {
    if (!activeWorkspace) {
      setWorkspaceNotes('');
      setRepoDetails(null);
      return;
    }
    setWorkspaceNotes(activeWorkspace.sharedWorkspaceNotes || '');
  }, [activeWorkspace]);

  useEffect(() => {
    if (!currentUser || !activeWorkspace || activeWorkspace.status !== 'accepted') {
      setTasks([]);
      return;
    }
    const isOwner = activeWorkspace.ownerId === currentUser.uid;
    return subscribeCollabTasks(activeWorkspace.id, currentUser.uid, isOwner, setTasks);
  }, [currentUser, activeWorkspace]);

  const loadWorkspaceRepoDetails = useCallback(async () => {
    if (!ghUser || !activeWorkspace || activeWorkspace.status !== 'accepted' || !activeWorkspace.repoFullName) {
      setRepoDetails(null);
      return;
    }
    const [owner, repo] = activeWorkspace.repoFullName.split('/');
    if (!owner || !repo) return;
    setLoadingRepoDetails(true);
    setGhError(null);
    try {
      const details = await fetchGitHubRepoDetails(owner, repo);
      setRepoDetails(details);
    } catch (err) {
      setGhError(err instanceof Error ? err.message : gh.errRepoDetails);
    } finally {
      setLoadingRepoDetails(false);
    }
  }, [ghUser, activeWorkspace, gh.errRepoDetails]);

  useEffect(() => {
    loadWorkspaceRepoDetails();
  }, [loadWorkspaceRepoDetails]);

  const handleGitHubConnect = async () => {
    setGhError(null);
    setGhNotice(null);
    try {
      const { url } = await fetchGitHubAuthUrl();
      window.open(url, 'github_oauth_popup', 'width=640,height=740');
    } catch (err) {
      setGhError(err instanceof Error ? err.message : gh.errOAuthStart);
    }
  };

  const handleGitHubDisconnect = async () => {
    setGhError(null);
    try {
      await logoutGitHub();
      setGhUser(null);
      setGhAuthMethod(null);
      setGhRepos([]);
      setRepoDetails(null);
      setGhNotice(gh.msgDisconnected);
    } catch (err) {
      setGhError(err instanceof Error ? err.message : gh.errDisconnect);
    }
  };

  const handlePatConnect = async (e: React.FormEvent) => {
    e.preventDefault();
    setGhError(null);
    setGhNotice(null);
    const trimmed = patToken.trim();
    if (trimmed.length < 10) {
      setGhError(gh.errPatEmpty);
      return;
    }
    setConnectingPat(true);
    try {
      const result = await connectGitHubWithPat(trimmed);
      setPatToken('');
      setShowPat(false);
      setGhUser(result.user);
      setGhAuthMethod(result.authMethod || 'pat');
      const repos = await fetchGitHubRepos();
      setGhRepos(repos);
      if (currentUser) {
        await updateUserProfile(currentUser.uid, {
          githubLogin: result.user.login,
          githubProfileUrl: result.user.htmlUrl,
        });
      }
      setGhNotice(interpolate(gh.msgPatConnected, { login: result.user.login }));
    } catch (err) {
      setGhError(err instanceof Error ? err.message : gh.errPatConnectFailed);
    } finally {
      setConnectingPat(false);
    }
  };

  const handleSaveRepoLink = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!linkAppId || !linkRepoFullName.trim()) return;
    const cleanFull = linkRepoFullName.trim().replace(/^https?:\/\/github\.com\//i, '').replace(/\/+$/, '');
    if (!cleanFull.includes('/')) {
      setGhError(gh.errRepoFormat);
      return;
    }
    setSavingRepoLink(true);
    setGhError(null);
    try {
      await linkGithubRepoToApp({
        appId: linkAppId,
        githubRepoFullName: cleanFull,
        githubRepoUrl: `https://github.com/${cleanFull}`,
        apkCollabOpen: linkCollabOpen,
      });
      setGhNotice(interpolate(gh.msgRepoLinked, { repo: cleanFull }));
    } catch (err) {
      setGhError(err instanceof Error ? err.message : gh.errLinkFailed);
    } finally {
      setSavingRepoLink(false);
    }
  };

  const handleSendCollabRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) {
      onSignIn();
      return;
    }
    const targetApp = apps.find((a) => a.id === reqAppId);
    if (!targetApp) {
      setGhError(gh.errSelectApp);
      return;
    }
    if (reqMessage.trim().length < VALIDATION_LIMITS.COLLAB_MSG_MIN) {
      setGhError(gh.errMsgMin);
      return;
    }
    setSubmittingReq(true);
    setGhError(null);
    try {
      const id = await createCollabRequest({
        app: targetApp,
        requester: currentUser,
        message: reqMessage,
      });
      setReqMessage('');
      setSelectedWorkspaceId(id);
      setGhNotice(interpolate(gh.msgCollabSent, { title: targetApp.title }));
    } catch (err) {
      setGhError(err instanceof Error ? err.message : gh.errSendFailed);
    } finally {
      setSubmittingReq(false);
    }
  };

  const handleRespondRequest = async (workspace: CollabWorkspace, decision: 'accepted' | 'declined') => {
    if (!currentUser) return;
    setGhError(null);
    const linkedApp = apps.find((a) => a.id === workspace.appId);
    try {
      await respondCollabRequest({
        workspace,
        decision,
        ownerGithubLogin: ghUser?.login || currentUser.githubLogin,
        repoFullName: workspace.repoFullName || linkedApp?.githubRepoFullName,
        repoUrl: workspace.repoUrl || linkedApp?.githubRepoUrl,
      });
      if (decision === 'accepted') {
        setSelectedWorkspaceId(workspace.id);
        setGhNotice(interpolate(gh.msgAccepted, { title: workspace.appTitle }));
      } else {
        setGhNotice(gh.msgDeclined);
      }
    } catch (err) {
      setGhError(err instanceof Error ? err.message : gh.errRespondFailed);
    }
  };

  const handleToggleLinkedWorkflow = async (workflowLabel: string) => {
    if (!currentUser || !activeWorkspace) return;
    const currentList = activeWorkspace.linkedWorkflows || [];
    const nextList = currentList.includes(workflowLabel)
      ? currentList.filter((w) => w !== workflowLabel)
      : [...currentList, workflowLabel].slice(0, 10);
    try {
      await updateCollabWorkspaceLinks({
        workspaceId: activeWorkspace.id,
        isOwner: activeWorkspace.ownerId === currentUser.uid,
        linkedWorkflows: nextList,
      });
      setGhNotice(
        currentList.includes(workflowLabel)
          ? interpolate(gh.msgWorkflowRemoved, { name: workflowLabel })
          : interpolate(gh.msgWorkflowAdded, { name: workflowLabel })
      );
    } catch (err) {
      setGhError(err instanceof Error ? err.message : gh.errWorkflowLink);
    }
  };

  const handleSaveWorkspaceNotes = async () => {
    if (!currentUser || !activeWorkspace) return;
    try {
      await updateCollabWorkspaceLinks({
        workspaceId: activeWorkspace.id,
        isOwner: activeWorkspace.ownerId === currentUser.uid,
        sharedWorkspaceNotes: workspaceNotes,
        ownerGithubLogin: activeWorkspace.ownerId === currentUser.uid ? ghUser?.login : undefined,
        requesterGithubLogin: activeWorkspace.requesterId === currentUser.uid ? ghUser?.login : undefined,
      });
      setGhNotice(gh.msgNotesSaved);
    } catch (err) {
      setGhError(err instanceof Error ? err.message : gh.errNotesFailed);
    }
  };

  const handleAddTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser || !activeWorkspace || newTaskTitle.trim().length < 2) return;
    try {
      await createCollabTask({
        workspace: activeWorkspace,
        author: currentUser,
        title: newTaskTitle,
        workflowName: newTaskWorkflow || undefined,
      });
      setNewTaskTitle('');
      setNewTaskWorkflow('');
    } catch (err) {
      setGhError(err instanceof Error ? err.message : gh.errTaskFailed);
    }
  };

  const handleExecuteDispatch = async () => {
    if (!confirmDispatch) return;
    const payload = confirmDispatch;
    setConfirmDispatch(null);
    try {
      await dispatchGitHubWorkflow(payload);
      setGhNotice(
        interpolate(gh.msgWorkflowDispatched, {
          name: payload.workflowName,
          ref: payload.ref,
        })
      );
      await loadWorkspaceRepoDetails();
    } catch (err) {
      setGhError(err instanceof Error ? err.message : gh.errDispatchFailed);
    }
  };

  return (
    <div className="p-5 space-y-6">
      {/* Header & GitHub OAuth 2.0 Connection */}
      <section className="bg-[#11161D] border border-[#242D3A] rounded-xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-[#E6EDF3] flex items-center gap-2">
              <FolderGit2 className="w-5 h-5 text-emerald-400" />
              <span>{gh.title}</span>
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              {gh.subtitle}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={loadGitHubSession}
              disabled={loadingGh}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-[#0B0F14] border border-[#242D3A] text-slate-300 rounded-lg hover:border-emerald-400 whitespace-nowrap"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loadingGh ? 'animate-spin' : ''}`} />
              <span>{gh.checkStatus}</span>
            </button>
            {ghUser ? (
              <button
                type="button"
                onClick={handleGitHubDisconnect}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-[#0B0F14] border border-rose-500/40 text-rose-300 rounded-lg hover:bg-rose-500/10 whitespace-nowrap"
              >
                <Unlink className="w-3.5 h-3.5" />
                <span>{gh.disconnect}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={handleGitHubConnect}
                disabled={!ghConfigured}
                className="inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold bg-emerald-400 text-slate-950 rounded-lg hover:bg-emerald-300 disabled:opacity-50 whitespace-nowrap"
              >
                <GitBranch className="w-3.5 h-3.5" />
                <span>{gh.connectButton}</span>
              </button>
            )}
          </div>
        </div>

        {ghUser ? (
          <div className="p-3.5 rounded-lg bg-[#0B0F14] border border-emerald-500/30 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-3">
              {ghUser.avatarUrl && (
                <img
                  src={ghUser.avatarUrl}
                  alt={ghUser.login}
                  referrerPolicy="no-referrer"
                  className="w-9 h-9 rounded-full border border-[#242D3A]"
                />
              )}
              <div>
                <div className="font-semibold text-[#E6EDF3] flex flex-wrap items-center gap-2">
                  <span>{interpolate(gh.connectedAs, { login: ghUser.login })}</span>
                  {ghUser.name && <span className="text-slate-400 font-normal">· {ghUser.name}</span>}
                  <span className="px-2 py-0.5 text-[11px] font-medium rounded bg-emerald-500/15 border border-emerald-500/30 text-emerald-300">
                    {ghAuthMethod === 'pat' ? gh.authMethodPat : gh.authMethodOAuth}
                  </span>
                </div>
                <div className="text-slate-400">
                  {interpolate(gh.reposLoaded, { count: ghRepos.length })}
                </div>
              </div>
            </div>
            <a
              href={ghUser.htmlUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-emerald-400 hover:underline"
            >
              <span>{gh.openProfile}</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        ) : (
          <div className="space-y-3">
            {!ghConfigured ? (
              <div className="p-4 rounded-lg bg-[#0B0F14] border border-amber-500/30 text-xs text-slate-300 space-y-2">
                <div className="font-semibold text-amber-300">
                  {gh.setupTitle}
                </div>
                <p>
                  {gh.setupDesc}
                </p>
                <div className="space-y-1 font-mono text-[11px] text-emerald-300 bg-[#11161D] p-2.5 rounded border border-[#242D3A] overflow-x-auto">
                  <div>{gh.activeCallback} {ghCallbackUrl}</div>
                  <div>Dev: {DEV_CALLBACK_URL}</div>
                  <div>Prod: {PROD_CALLBACK_URL}</div>
                </div>
              </div>
            ) : (
              <div className="p-3.5 rounded-lg bg-[#0B0F14] border border-[#242D3A] text-xs text-slate-300">
                {gh.oauthReadyPrefix} <strong>{gh.oauthReadyButton}</strong>{gh.oauthReadySuffix}
              </div>
            )}

            {/* Direct GitHub Token / Personal Access Token (PAT) Login Method */}
            <form
              onSubmit={handlePatConnect}
              className="p-4 rounded-lg bg-[#0B0F14] border border-emerald-500/30 text-xs space-y-3"
            >
              <div>
                <h3 className="text-sm font-semibold text-[#E6EDF3] flex items-center gap-2">
                  <KeyRound className="w-4 h-4 text-emerald-400" />
                  <span>{gh.patTitle}</span>
                </h3>
                <p className="text-slate-400 mt-1">{gh.patDesc}</p>
              </div>

              <div className="flex flex-wrap items-end gap-2">
                <div className="flex-1 min-w-[240px]">
                  <label htmlFor="github-pat-input" className="block text-slate-300 mb-1">
                    {gh.patInputLabel}
                  </label>
                  <div className="relative flex items-center">
                    <input
                      id="github-pat-input"
                      type={showPat ? 'text' : 'password'}
                      value={patToken}
                      onChange={(e) => setPatToken(e.target.value)}
                      placeholder={gh.patInputPlaceholder}
                      autoComplete="off"
                      className="w-full pl-3 pr-10 py-2 font-mono text-xs bg-[#11161D] border border-[#242D3A] rounded-lg text-[#E6EDF3] focus:outline-none focus:border-emerald-400"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPat((prev) => !prev)}
                      aria-label={showPat ? gh.patHide : gh.patShow}
                      className="absolute right-2.5 text-slate-400 hover:text-slate-200"
                    >
                      {showPat ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={connectingPat}
                  className="inline-flex items-center gap-1.5 px-4 py-2 font-semibold bg-emerald-400 text-slate-950 rounded-lg hover:bg-emerald-300 disabled:opacity-50 whitespace-nowrap"
                >
                  <KeyRound className="w-3.5 h-3.5" />
                  <span>{connectingPat ? gh.patConnecting : gh.patConnectBtn}</span>
                </button>
              </div>

              <p className="text-[11px] text-slate-400">{gh.patSecurityNote}</p>
            </form>
          </div>
        )}

        {ghError && (
          <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-xs text-rose-300">
            {ghError}
          </div>
        )}
        {ghNotice && (
          <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-xs text-emerald-300">
            {ghNotice}
          </div>
        )}
      </section>

      {!currentUser ? (
        <section className="bg-[#11161D] border border-[#242D3A] rounded-xl p-6 text-center space-y-3">
          <h3 className="text-base font-semibold text-[#E6EDF3]">
            {gh.signInTitle}
          </h3>
          <p className="text-xs text-slate-400 max-w-md mx-auto">
            {gh.signInSubtitle}
          </p>
          <div className="flex justify-center">
            <GoogleSignInButton onClick={onSignIn} />
          </div>
        </section>
      ) : (
        <>
          {/* Link GitHub Repository to Owner App + Request Collaboration */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <form
              onSubmit={handleSaveRepoLink}
              className="bg-[#11161D] border border-[#242D3A] rounded-xl p-5 space-y-3 text-xs"
            >
              <h3 className="text-sm font-semibold text-[#E6EDF3] flex items-center gap-2">
                <Link2 className="w-4 h-4 text-emerald-400" />
                <span>{gh.linkFormTitle}</span>
              </h3>
              {myOwnedApps.length === 0 ? (
                <p className="text-slate-400">
                  {gh.noAppsYet}
                </p>
              ) : (
                <>
                  <div>
                    <label className="block text-slate-400 mb-1">{gh.ownAppLabel}</label>
                    <select
                      value={linkAppId}
                      onChange={(e) => {
                        const chosen = myOwnedApps.find((a) => a.id === e.target.value);
                        setLinkAppId(e.target.value);
                        setLinkRepoFullName(chosen?.githubRepoFullName || '');
                        setLinkCollabOpen(Boolean(chosen?.apkCollabOpen ?? true));
                      }}
                      className="w-full px-3 py-2 bg-[#0B0F14] border border-[#242D3A] rounded-lg text-[#E6EDF3]"
                    >
                      {myOwnedApps.map((a) => (
                        <option key={a.id} value={a.id}>
                          {a.title} ({a.packageName})
                        </option>
                      ))}
                    </select>
                  </div>

                  {ghRepos.length > 0 && (
                    <div>
                      <label className="block text-slate-400 mb-1">{gh.selectFromReposLabel}</label>
                      <select
                        value=""
                        onChange={(e) => {
                          if (e.target.value) setLinkRepoFullName(e.target.value);
                        }}
                        className="w-full px-3 py-2 bg-[#0B0F14] border border-[#242D3A] rounded-lg text-[#E6EDF3]"
                      >
                        <option value="">{gh.selectRepoPlaceholder}</option>
                        {ghRepos.map((r) => (
                          <option key={r.id} value={r.fullName}>
                            {r.fullName} {r.private ? gh.repoPrivate : gh.repoPublic}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  <div>
                    <label className="block text-slate-400 mb-1">{gh.repoInputLabel}</label>
                    <input
                      type="text"
                      value={linkRepoFullName}
                      onChange={(e) => setLinkRepoFullName(e.target.value)}
                      placeholder={gh.repoPlaceholder}
                      maxLength={VALIDATION_LIMITS.GITHUB_REPO_MAX}
                      className="w-full px-3 py-2 font-mono bg-[#0B0F14] border border-[#242D3A] rounded-lg text-[#E6EDF3]"
                    />
                  </div>

                  <label className="inline-flex items-center gap-2 text-slate-300">
                    <input
                      type="checkbox"
                      checked={linkCollabOpen}
                      onChange={(e) => setLinkCollabOpen(e.target.checked)}
                    />
                    <span>{gh.collabOpenCheckbox}</span>
                  </label>

                  <div>
                    <button
                      type="submit"
                      disabled={savingRepoLink || !linkRepoFullName.trim()}
                      className="px-4 py-2 font-semibold bg-emerald-400 text-slate-950 rounded-lg hover:bg-emerald-300 disabled:opacity-50"
                    >
                      {savingRepoLink ? messages.common.saving : gh.linkRepoButton}
                    </button>
                  </div>
                </>
              )}
            </form>

            {/* Request Collaboration on another developer's APK */}
            <form
              onSubmit={handleSendCollabRequest}
              className="bg-[#11161D] border border-[#242D3A] rounded-xl p-5 space-y-3 text-xs"
            >
              <h3 className="text-sm font-semibold text-[#E6EDF3] flex items-center gap-2">
                <Handshake className="w-4 h-4 text-emerald-400" />
                <span>{gh.requestFormTitle}</span>
              </h3>
              {otherApps.length === 0 ? (
                <p className="text-slate-400">
                  {gh.noOtherApps}
                </p>
              ) : (
                <>
                  <div>
                    <label className="block text-slate-400 mb-1">{gh.targetAppLabel}</label>
                    <select
                      value={reqAppId}
                      onChange={(e) => setReqAppId(e.target.value)}
                      className="w-full px-3 py-2 bg-[#0B0F14] border border-[#242D3A] rounded-lg text-[#E6EDF3]"
                    >
                      {otherApps.map((a) => (
                        <option key={a.id} value={a.id}>
                          {a.title} · @{a.ownerHandle}
                          {a.githubRepoFullName ? ` (${a.githubRepoFullName})` : ''}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-slate-400 mb-1">
                      {gh.proposalLabel}
                    </label>
                    <textarea
                      value={reqMessage}
                      onChange={(e) => setReqMessage(e.target.value)}
                      rows={3}
                      maxLength={VALIDATION_LIMITS.COLLAB_MSG_MAX}
                      placeholder={gh.proposalPlaceholder}
                      className="w-full px-3 py-2 bg-[#0B0F14] border border-[#242D3A] rounded-lg text-[#E6EDF3]"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={submittingReq}
                    className="px-4 py-2 font-semibold bg-emerald-400 text-slate-950 rounded-lg hover:bg-emerald-300 disabled:opacity-50"
                  >
                    {submittingReq ? gh.sending : gh.requestCollabButton}
                  </button>
                </>
              )}
            </form>
          </div>

          {/* Collaboration Requests & Shared Workspaces List */}
          <section className="bg-[#11161D] border border-[#242D3A] rounded-xl p-5 space-y-4">
            <h3 className="text-sm font-semibold text-[#E6EDF3]">
              {interpolate(gh.workspacesHeading, { count: workspaces.length })}
            </h3>

            {workspaces.length === 0 ? (
              <p className="text-xs text-slate-400">
                {gh.noWorkspaces}
              </p>
            ) : (
              <div className="space-y-2.5">
                {workspaces.map((ws) => {
                  const isOwner = ws.ownerId === currentUser.uid;
                  const isSelected = ws.id === selectedWorkspaceId;
                  return (
                    <div
                      key={ws.id}
                      className={`p-3.5 rounded-lg border text-xs flex flex-wrap items-center justify-between gap-3 ${
                        isSelected
                          ? 'bg-[#161C24] border-emerald-500/50'
                          : 'bg-[#0B0F14] border-[#242D3A]'
                      }`}
                    >
                      <div className="space-y-1 min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-semibold text-[#E6EDF3]">{ws.appTitle}</span>
                          <span className="text-slate-400">
                            {isOwner
                              ? interpolate(gh.requestFrom, { name: ws.requesterName })
                              : interpolate(gh.ownerLabel, { name: ws.ownerName })}
                          </span>
                          <span
                            className={`font-mono ${
                              ws.status === 'accepted'
                                ? 'text-emerald-400'
                                : ws.status === 'declined'
                                  ? 'text-rose-400'
                                  : 'text-amber-300'
                            }`}
                          >
                            [{ws.status}]
                          </span>
                        </div>
                        <p className="text-slate-300">{ws.message}</p>
                        {ws.repoFullName && (
                          <div className="font-mono text-[11px] text-slate-400">
                            Repo: {ws.repoFullName}
                          </div>
                        )}
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        {isOwner && ws.status === 'pending' && (
                          <>
                            <button
                              type="button"
                              onClick={() => handleRespondRequest(ws, 'accepted')}
                              className="inline-flex items-center gap-1 px-3 py-1.5 font-semibold bg-emerald-400 text-slate-950 rounded-lg hover:bg-emerald-300"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>{gh.accept}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleRespondRequest(ws, 'declined')}
                              className="inline-flex items-center gap-1 px-3 py-1.5 font-medium bg-[#161C24] border border-rose-500/40 text-rose-300 rounded-lg hover:bg-rose-500/10"
                            >
                              <XCircle className="w-3.5 h-3.5" />
                              <span>{gh.decline}</span>
                            </button>
                          </>
                        )}
                        {ws.status === 'accepted' && (
                          <button
                            type="button"
                            onClick={() => setSelectedWorkspaceId(ws.id)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 font-medium bg-[#0B0F14] border border-emerald-500/40 text-emerald-300 rounded-lg hover:bg-emerald-500/10"
                          >
                            <Workflow className="w-3.5 h-3.5" />
                            <span>{gh.openWorkspace}</span>
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* Accepted Shared Workspace: Repo, APK Releases, Linked Workflows & Tasks */}
          {activeWorkspace && activeWorkspace.status === 'accepted' && (
            <section className="bg-[#11161D] border border-emerald-500/40 rounded-xl p-5 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#242D3A] pb-3">
                <div>
                  <h3 className="text-base font-bold text-[#E6EDF3]">
                    {interpolate(gh.sharedWorkspaceHeading, { title: activeWorkspace.appTitle })}
                  </h3>
                  <div className="text-xs text-slate-400 mt-0.5">
                    {activeWorkspace.ownerName}
                    {activeWorkspace.ownerGithubLogin ? ` (@${activeWorkspace.ownerGithubLogin})` : ''} ↔{' '}
                    {activeWorkspace.requesterName}
                    {activeWorkspace.requesterGithubLogin ? ` (@${activeWorkspace.requesterGithubLogin})` : ''}
                    {activeWorkspace.repoFullName && ` · ${activeWorkspace.repoFullName}`}
                  </div>
                </div>
                {activeWorkspace.repoUrl && (
                  <a
                    href={activeWorkspace.repoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-[#0B0F14] border border-[#242D3A] text-emerald-300 rounded-lg hover:border-emerald-400"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>{gh.openRepoOnGithub}</span>
                  </a>
                )}
              </div>

              {/* Repository, Workflows & APK Releases via GitHub API */}
              {!activeWorkspace.repoFullName ? (
                <div className="p-3 rounded-lg bg-[#0B0F14] border border-[#242D3A] text-xs text-slate-400">
                  {gh.ownerCanLinkRepo}
                </div>
              ) : !ghUser ? (
                <div className="p-3 rounded-lg bg-[#0B0F14] border border-[#242D3A] text-xs text-slate-300 flex flex-wrap items-center justify-between gap-2">
                  <span>
                    {interpolate(gh.linkedRepoConnectPrompt, { repo: activeWorkspace.repoFullName })}
                  </span>
                  {ghConfigured && (
                    <button
                      type="button"
                      onClick={handleGitHubConnect}
                      className="px-3 py-1.5 text-xs font-semibold bg-emerald-400 text-slate-950 rounded-lg"
                    >
                      {gh.connectGithubShort}
                    </button>
                  )}
                </div>
              ) : loadingRepoDetails ? (
                <div className="text-xs text-slate-400">{gh.loadingRepoDetails}</div>
              ) : repoDetails ? (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                    <div className="p-3 rounded-lg bg-[#0B0F14] border border-[#242D3A]">
                      <div className="text-slate-400">{gh.statBranch}</div>
                      <div className="font-mono font-semibold text-[#E6EDF3] mt-0.5">
                        {repoDetails.repository.defaultBranch}
                      </div>
                    </div>
                    <div className="p-3 rounded-lg bg-[#0B0F14] border border-[#242D3A]">
                      <div className="text-slate-400">{gh.statLanguage}</div>
                      <div className="font-semibold text-[#E6EDF3] mt-0.5">
                        {repoDetails.repository.language || 'Android'}
                      </div>
                    </div>
                    <div className="p-3 rounded-lg bg-[#0B0F14] border border-[#242D3A]">
                      <div className="text-slate-400">{gh.statOpenIssues}</div>
                      <div className="font-mono font-semibold text-emerald-400 mt-0.5">
                        {repoDetails.repository.openIssuesCount}
                      </div>
                    </div>
                    <div className="p-3 rounded-lg bg-[#0B0F14] border border-[#242D3A]">
                      <div className="text-slate-400">{gh.statLinkedWorkflows}</div>
                      <div className="font-mono font-semibold text-emerald-400 mt-0.5">
                        {(activeWorkspace.linkedWorkflows || []).length}
                      </div>
                    </div>
                  </div>

                  {/* GitHub Actions Workflows */}
                  <div className="space-y-2">
                    <h4 className="text-xs font-semibold text-[#E6EDF3] uppercase tracking-wider">
                      {gh.workflowsHeading}
                    </h4>
                    {repoDetails.workflows.length === 0 ? (
                      <p className="text-xs text-slate-400">
                        {gh.noWorkflows}
                      </p>
                    ) : (
                      <div className="space-y-2">
                        {repoDetails.workflows.map((wf) => {
                          const linked = (activeWorkspace.linkedWorkflows || []).includes(wf.name);
                          const [owner, repo] = repoDetails.repository.fullName.split('/');
                          return (
                            <div
                              key={wf.id}
                              className="p-3 rounded-lg bg-[#0B0F14] border border-[#242D3A] flex flex-wrap items-center justify-between gap-2 text-xs"
                            >
                              <div>
                                <div className="font-semibold text-[#E6EDF3]">{wf.name}</div>
                                <div className="font-mono text-[11px] text-slate-400">
                                  {wf.path} · {gh.workflowStatus} {wf.state}
                                </div>
                              </div>
                              <div className="flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => handleToggleLinkedWorkflow(wf.name)}
                                  className={`px-2.5 py-1.5 rounded-lg border text-xs font-medium ${
                                    linked
                                      ? 'bg-emerald-500/15 border-emerald-500/50 text-emerald-300'
                                      : 'bg-[#161C24] border-[#242D3A] text-slate-300 hover:border-emerald-400'
                                  }`}
                                >
                                  {linked ? gh.workflowLinked : gh.workflowLink}
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    setConfirmDispatch({
                                      owner,
                                      repo,
                                      workflowId: wf.id,
                                      workflowName: wf.name,
                                      ref: repoDetails.repository.defaultBranch,
                                    })
                                  }
                                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-400 text-slate-950 font-semibold hover:bg-emerald-300"
                                >
                                  <Play className="w-3 h-3" />
                                  <span>{gh.triggerWorkflow}</span>
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* APK / AAB Releases */}
                  <div className="space-y-2">
                    <h4 className="text-xs font-semibold text-[#E6EDF3] uppercase tracking-wider flex items-center gap-1.5">
                      <PackageCheck className="w-4 h-4 text-emerald-400" />
                      <span>{gh.releasesHeading}</span>
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                      <div className="p-3 rounded-lg bg-[#0B0F14] border border-[#242D3A] space-y-2">
                        <div className="font-semibold text-slate-200">{gh.releaseArtifactsTitle}</div>
                        {repoDetails.releases.length === 0 ? (
                          <p className="text-slate-400">{gh.noReleases}</p>
                        ) : (
                          repoDetails.releases.map((rel) => (
                            <div key={rel.id} className="border-t border-[#242D3A] pt-2 first:border-0 first:pt-0">
                              <a
                                href={rel.htmlUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="font-medium text-emerald-400 hover:underline"
                              >
                                {rel.name} ({rel.tagName})
                              </a>
                              {rel.apkAssets.length > 0 && (
                                <div className="mt-1 space-y-1">
                                  {rel.apkAssets.map((asset) => (
                                    <a
                                      key={asset.name}
                                      href={asset.downloadUrl}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="block font-mono text-[11px] text-sky-400 hover:underline"
                                    >
                                      {asset.name} ({Math.round(asset.size / 1024)} KB)
                                    </a>
                                  ))}
                                </div>
                              )}
                            </div>
                          ))
                        )}
                      </div>

                      <div className="p-3 rounded-lg bg-[#0B0F14] border border-[#242D3A] space-y-2">
                        <div className="font-semibold text-slate-200">{gh.recentRunsTitle}</div>
                        {repoDetails.runs.length === 0 ? (
                          <p className="text-slate-400">{gh.noRuns}</p>
                        ) : (
                          repoDetails.runs.slice(0, 5).map((run) => (
                            <div key={run.id} className="flex items-center justify-between gap-2 border-t border-[#242D3A] pt-2 first:border-0 first:pt-0">
                              <a
                                href={run.htmlUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-slate-200 hover:text-emerald-400 truncate"
                              >
                                {run.name} ({run.headBranch})
                              </a>
                              <span className="font-mono text-[11px] text-emerald-400 shrink-0">
                                {run.conclusion || run.status}
                              </span>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ) : null}

              {/* Shared Workspace Notes */}
              <div className="space-y-2 pt-3 border-t border-[#242D3A] text-xs">
                <label className="block font-semibold text-[#E6EDF3]">
                  {gh.sharedNotesLabel}
                </label>
                <textarea
                  value={workspaceNotes}
                  onChange={(e) => setWorkspaceNotes(e.target.value)}
                  rows={2}
                  maxLength={VALIDATION_LIMITS.COLLAB_NOTES_MAX}
                  placeholder={gh.sharedNotesPlaceholder}
                  className="w-full px-3 py-2 bg-[#0B0F14] border border-[#242D3A] rounded-lg text-[#E6EDF3]"
                />
                <button
                  type="button"
                  onClick={handleSaveWorkspaceNotes}
                  className="px-3 py-1.5 font-medium bg-[#161C24] border border-[#242D3A] text-emerald-300 rounded-lg hover:border-emerald-400"
                >
                  {gh.saveNotes}
                </button>
              </div>

              {/* Collaborative APK Task Board */}
              <div className="space-y-3 pt-3 border-t border-[#242D3A] text-xs">
                <h4 className="font-semibold text-[#E6EDF3]">
                  {interpolate(gh.taskBoardHeading, { count: tasks.length })}
                </h4>
                <form onSubmit={handleAddTask} className="flex flex-wrap gap-2">
                  <input
                    type="text"
                    value={newTaskTitle}
                    onChange={(e) => setNewTaskTitle(e.target.value)}
                    placeholder={gh.taskTitlePlaceholder}
                    maxLength={VALIDATION_LIMITS.TASK_TITLE_MAX}
                    className="flex-1 min-w-[200px] px-3 py-2 bg-[#0B0F14] border border-[#242D3A] rounded-lg text-[#E6EDF3]"
                  />
                  <input
                    type="text"
                    value={newTaskWorkflow}
                    onChange={(e) => setNewTaskWorkflow(e.target.value)}
                    placeholder={gh.taskWorkflowPlaceholder}
                    maxLength={120}
                    className="w-48 px-3 py-2 bg-[#0B0F14] border border-[#242D3A] rounded-lg text-[#E6EDF3]"
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1 px-3 py-2 font-semibold bg-emerald-400 text-slate-950 rounded-lg hover:bg-emerald-300"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>{gh.addTaskButton}</span>
                  </button>
                </form>

                {tasks.length > 0 && (
                  <div className="space-y-2">
                    {tasks.map((task) => (
                      <div
                        key={task.id}
                        className="p-2.5 rounded-lg bg-[#0B0F14] border border-[#242D3A] flex flex-wrap items-center justify-between gap-2"
                      >
                        <div>
                          <div className="font-medium text-[#E6EDF3]">{task.title}</div>
                          <div className="text-[11px] text-slate-400">
                            {task.authorName}
                            {task.workflowName && ` · Workflow: ${task.workflowName}`}
                          </div>
                        </div>
                        <select
                          value={task.status}
                          onChange={(e) =>
                            updateCollabTaskStatus({
                              collabId: activeWorkspace.id,
                              taskId: task.id,
                              status: e.target.value as CollabTask['status'],
                            })
                          }
                          aria-label={`Status: ${task.title}`}
                          className="px-2.5 py-1 bg-[#11161D] border border-[#242D3A] rounded text-[#E6EDF3]"
                        >
                          <option value="todo">{gh.statusTodo}</option>
                          <option value="in_progress">{gh.statusInProgress}</option>
                          <option value="done">{gh.statusDone}</option>
                        </select>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </section>
          )}
        </>
      )}

      <ConfirmModal
        open={Boolean(confirmDispatch)}
        title={gh.confirmDispatchTitle}
        description={gh.confirmDispatchDesc}
        details={
          confirmDispatch
            ? [
                `Repository: ${confirmDispatch.owner}/${confirmDispatch.repo}`,
                `Workflow: ${confirmDispatch.workflowName}`,
                `Branch: ${confirmDispatch.ref}`,
              ]
            : []
        }
        confirmLabel={gh.confirmDispatchButton}
        onCancel={() => setConfirmDispatch(null)}
        onConfirm={handleExecuteDispatch}
      />
    </div>
  );
}
