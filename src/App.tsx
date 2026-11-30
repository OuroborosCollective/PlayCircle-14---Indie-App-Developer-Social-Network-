import React, { lazy, Suspense, useEffect, useRef, useState } from 'react';
import {
  BarChart3,
  Bell,
  BookOpen,
  Check,
  FolderGit2,
  Home,
  LogOut,
  MessageSquare,
  MoreHorizontal,
  ShieldCheck,
  User,
  Users,
  Workflow,
} from 'lucide-react';
import type {
  AppNotification,
  CirclePost,
  CircleVoteType,
  ErrorLogEntry,
  IndieApp,
  TesterGroup,
  UserPrivateInfo,
  UserPublicProfile,
} from './types/domain';
import {
  googleSignIn,
  googleWorkspaceSignIn,
  assertWorkspaceSession,
  getWorkspaceSessionGeneration,
  pruneWorkspaceTokens,
  WorkspaceSessionEndedError,
  initAuth,
  logout,
  testConnection,
  type WorkspaceScope,
} from './services/firebase';
import {
  createCirclePost,
  createIndieApp,
  ensureUserProfile,
  getCircleById,
  getUserCircleVotesMap,
  getUserPrivateInfo,
  joinAppAsTester,
  markNotificationRead,
  startOrOpenConversation,
  subscribeApps,
  subscribeCircles,
  subscribeErrorLogs,
  subscribeGroups,
  subscribeNotifications,
  subscribePublicProfiles,
  toggleAppUpvote,
  voteOnCircle,
} from './services/firestoreData';
import { ErrorBoundary } from './components/ErrorBoundary';
import { GoogleSignInButton } from './components/GoogleSignInButton';
import { FeedView } from './components/FeedView';
import { PlayCircleLogoMenu } from './components/PlayCircleLogoMenu';
import { I18nProvider, useI18n } from './i18n/I18nContext';
import { translateCategory } from './i18n/catalogI18n';

const AppDetailView = lazy(() =>
  import('./components/AppDetailView').then((module) => ({ default: module.AppDetailView }))
);
const CircleDetailView = lazy(() =>
  import('./components/CircleDetailView').then((module) => ({ default: module.CircleDetailView }))
);
const WorkspaceHubView = lazy(() =>
  import('./components/WorkspaceHubView').then((module) => ({ default: module.WorkspaceHubView }))
);
const ComplianceAndDocsView = lazy(() =>
  import('./components/ComplianceAndDocsView').then((module) => ({ default: module.ComplianceAndDocsView }))
);
const AnalyticsAdminView = lazy(() =>
  import('./components/AnalyticsAdminView').then((module) => ({ default: module.AnalyticsAdminView }))
);
const ProfileView = lazy(() =>
  import('./components/ProfileView').then((module) => ({ default: module.ProfileView }))
);
const GitHubCollabView = lazy(() =>
  import('./components/GitHubCollabView').then((module) => ({ default: module.GitHubCollabView }))
);
const GroupsAndChatView = lazy(() =>
  import('./components/GroupsAndChatView').then((module) => ({ default: module.GroupsAndChatView }))
);

type NavSection =
  | 'feed'
  | 'groups'
  | 'messages'
  | 'workspace'
  | 'github'
  | 'compliance'
  | 'analytics'
  | 'docs'
  | 'profile';

const ADMIN_EMAIL = 'projectouroboroscollective@gmail.com';

function PlayCircleApp() {
  const { lang, messages, format } = useI18n();
  const [activeNav, setActiveNav] = useState<NavSection>('feed');
  const [selectedAppId, setSelectedAppId] = useState<string | null>(null);
  const [selectedCircleId, setSelectedCircleId] = useState<string | null>(() => {
    if (typeof window === 'undefined') return null;
    const params = new URLSearchParams(window.location.search);
    return params.get('circle');
  });
  const [directCircle, setDirectCircle] = useState<CirclePost | null>(null);
  const [collabAppId, setCollabAppId] = useState<string | null>(null);
  const [activeConvId, setActiveConvId] = useState<string | null>(null);
  const [prefillEmail, setPrefillEmail] = useState<{ subject: string; body: string } | null>(null);
  const [mobileMoreOpen, setMobileMoreOpen] = useState(false);

  const [currentUser, setCurrentUser] = useState<UserPublicProfile | null>(null);
  const [privateInfo, setPrivateInfo] = useState<UserPrivateInfo | null>(null);
  const [authEmail, setAuthEmail] = useState<string | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);
  const [signingIn, setSigningIn] = useState(false);
  const signingOutRef = useRef(false);

  const [apps, setApps] = useState<IndieApp[]>([]);
  const [circles, setCircles] = useState<CirclePost[]>([]);
  const [circleLimit, setCircleLimit] = useState<number>(10);
  const [hasMoreCircles, setHasMoreCircles] = useState<boolean>(false);
  const [userCircleVotes, setUserCircleVotes] = useState<Record<string, CircleVoteType>>({});
  const [hashtagFilter, setHashtagFilter] = useState<string>('');
  const [profiles, setProfiles] = useState<UserPublicProfile[]>([]);
  const [groups, setGroups] = useState<TesterGroup[]>([]);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [errorLogs, setErrorLogs] = useState<ErrorLogEntry[]>([]);
  const [shareLinks, setShareLinks] = useState<{
    appTitle: string;
    twitterUrl: string;
    linkedInUrl: string;
  } | null>(null);

  const isAdminUser =
    currentUser?.role === 'admin' ||
    (authEmail !== null && authEmail.toLowerCase() === ADMIN_EMAIL);

  useEffect(() => {
    testConnection();
    const unsubApps = subscribeApps(setApps);
    const unsubProfiles = subscribePublicProfiles(setProfiles);
    return () => {
      unsubApps();
      unsubProfiles();
    };
  }, []);

  useEffect(() => {
    return subscribeCircles(circleLimit, (items, hasMore) => {
      setCircles(items);
      setHasMoreCircles(hasMore);
    });
  }, [circleLimit]);

  useEffect(() => {
    const onPopState = () => {
      const params = new URLSearchParams(window.location.search);
      setSelectedCircleId(params.get('circle'));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    let cancelled = false;
    if (!currentUser || circles.length === 0) {
      setUserCircleVotes({});
      return;
    }
    const ids = Array.from(
      new Set([
        ...circles.map((c) => c.id),
        ...(selectedCircleId ? [selectedCircleId] : []),
      ])
    );
    getUserCircleVotesMap(currentUser.uid, ids).then((map) => {
      if (!cancelled) setUserCircleVotes(map);
    });
    return () => {
      cancelled = true;
    };
  }, [currentUser, circles, selectedCircleId]);

  useEffect(() => {
    let cancelled = false;
    if (!selectedCircleId) {
      setDirectCircle(null);
      return;
    }
    const inList = circles.find((c) => c.id === selectedCircleId);
    if (inList) {
      setDirectCircle(inList);
      return;
    }
    getCircleById(selectedCircleId)
      .then((fetched) => {
        if (!cancelled) setDirectCircle(fetched);
      })
      .catch(() => {
        if (!cancelled) setDirectCircle(null);
      });
    return () => {
      cancelled = true;
    };
  }, [selectedCircleId, circles]);

  useEffect(() => {
    let cancelled = false;
    let update = 0;
    const unsub = initAuth(async (firebaseUser) => {
      const currentUpdate = ++update;
      if (!firebaseUser) {
        setCurrentUser(null);
        setPrivateInfo(null);
        setAuthEmail(null);
        return;
      }
      const generation = getWorkspaceSessionGeneration();
      const stillCurrent = () => {
        if (cancelled || update !== currentUpdate || signingOutRef.current) return false;
        try {
          assertWorkspaceSession(generation, firebaseUser.uid);
          return true;
        } catch {
          return false;
        }
      };
      if (!stillCurrent()) return;
      setAuthEmail(firebaseUser.email);
      try {
        const profile = await ensureUserProfile(firebaseUser);
        if (!stillCurrent()) return;
        const priv = await getUserPrivateInfo(firebaseUser.uid);
        if (!stillCurrent()) return;
        setCurrentUser(profile);
        setPrivateInfo(priv);
      } catch (err) {
        if (stillCurrent()) setAuthError(err instanceof Error ? err.message : messages.app.profileLoadError);
      }
    });
    return () => {
      cancelled = true;
      unsub();
    };
  }, [messages.app.profileLoadError]);

  useEffect(() => {
    document.addEventListener('visibilitychange', pruneWorkspaceTokens);
    window.addEventListener('focus', pruneWorkspaceTokens);
    return () => {
      document.removeEventListener('visibilitychange', pruneWorkspaceTokens);
      window.removeEventListener('focus', pruneWorkspaceTokens);
    };
  }, []);

  useEffect(() => {
    const unsubGroups = subscribeGroups(currentUser?.uid || null, setGroups);
    let unsubNotifs: (() => void) | undefined;
    let unsubErrors: (() => void) | undefined;
    if (currentUser) {
      unsubNotifs = subscribeNotifications(currentUser.uid, setNotifications);
      unsubErrors = subscribeErrorLogs(currentUser.uid, isAdminUser, setErrorLogs);
    } else {
      setNotifications([]);
      setErrorLogs([]);
    }
    return () => {
      unsubGroups();
      if (unsubNotifs) unsubNotifs();
      if (unsubErrors) unsubErrors();
    };
  }, [currentUser, isAdminUser]);

  const handleSignIn = async () => {
    if (signingOutRef.current) return;
    setSigningIn(true);
    setAuthError(null);
    try {
      await googleSignIn();
      // The auth observer owns profile loading; avoid stale duplicate writes.
    } catch (err) {
      if (!(err instanceof WorkspaceSessionEndedError)) {
        setAuthError(err instanceof Error ? err.message : messages.app.signInAbortedError);
      }
    } finally {
      setSigningIn(false);
    }
  };

  const handleWorkspaceConnect = async (scopes: readonly WorkspaceScope[]): Promise<string> => {
    const uid = currentUser?.uid;
    const generation = getWorkspaceSessionGeneration();
    if (!uid || signingOutRef.current) throw new Error(messages.app.workspaceSessionEndedError);
    setSigningIn(true);
    setAuthError(null);
    try {
      assertWorkspaceSession(generation, uid);
      const result = await googleWorkspaceSignIn(scopes);
      assertWorkspaceSession(generation, uid);
      if (signingOutRef.current || result.user.uid !== uid) throw new WorkspaceSessionEndedError();
      return result.accessToken;
    } catch (err) {
      const message = err instanceof WorkspaceSessionEndedError
        ? messages.app.workspaceSessionEndedError
        : err instanceof Error ? err.message : messages.app.signInAbortedError;
      if (!signingOutRef.current && generation === getWorkspaceSessionGeneration()) setAuthError(message);
      throw new Error(message);
    } finally {
      setSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    if (signingOutRef.current) return;
    signingOutRef.current = true;
    setAuthError(null);
    try {
      await logout();
      setCurrentUser(null);
      setPrivateInfo(null);
      setAuthEmail(null);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : messages.app.signOutError);
    } finally {
      signingOutRef.current = false;
    }
  };

  const handleSocialShare = async (app: IndieApp, network: 'twitter' | 'linkedin') => {
    const res = await fetch('/api/v1/share-card', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: app.title,
        milestoneText: format(messages.app.shareMilestone, {
          count: app.testersCount,
          target: app.targetTesters || 14,
        }),
        appUrl: app.playOptInUrl,
      }),
    });
    const data = await res.json();
    setShareLinks({
      appTitle: `${app.title} (${network === 'twitter' ? 'X' : 'LinkedIn'})`,
      twitterUrl: data.twitterUrl,
      linkedInUrl: data.linkedInUrl,
    });
  };

  const syncCircleUrl = (circleId: string | null) => {
    if (typeof window === 'undefined') return;
    try {
      const url = new URL(window.location.href);
      if (circleId) {
        url.searchParams.set('circle', circleId);
      } else {
        url.searchParams.delete('circle');
      }
      window.history.pushState({}, '', `${url.pathname}${url.search}`);
    } catch {
      // Ignore history push failures in restricted sandboxes
    }
  };

  const handleOpenCircleDetail = (circle: CirclePost) => {
    setSelectedAppId(null);
    setSelectedCircleId(circle.id);
    setActiveNav('feed');
    syncCircleUrl(circle.id);
    if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCloseCircleDetail = () => {
    setSelectedCircleId(null);
    setDirectCircle(null);
    setActiveNav('feed');
    syncCircleUrl(null);
  };

  const handleNavSelect = (section: NavSection) => {
    setSelectedAppId(null);
    setSelectedCircleId(null);
    syncCircleUrl(null);
    setActiveNav(section);
    setMobileMoreOpen(false);
  };

  const handleVoteCircle = async (circleId: string, vote: CircleVoteType) => {
    if (!currentUser) {
      handleSignIn();
      return;
    }
    const nextVote = await voteOnCircle(circleId, currentUser.uid, vote);
    setUserCircleVotes((prev) => {
      const copy = { ...prev };
      if (nextVote) {
        copy[circleId] = nextVote;
      } else {
        delete copy[circleId];
      }
      return copy;
    });
  };

  const handleStartDirectChat = async (target: UserPublicProfile) => {
    if (!currentUser) {
      handleSignIn();
      return;
    }
    const convId = await startOrOpenConversation(currentUser, target);
    setActiveConvId(convId);
    setSelectedAppId(null);
    setSelectedCircleId(null);
    syncCircleUrl(null);
    setActiveNav('messages');
  };

  const selectedApp = apps.find((a) => a.id === selectedAppId) || null;
  const selectedCircle =
    circles.find((c) => c.id === selectedCircleId) ||
    (selectedCircleId && directCircle?.id === selectedCircleId ? directCircle : null);
  const unreadNotifs = notifications.filter((n) => !n.read).length;

  const navItems: { id: NavSection; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'feed', label: messages.app.nav.feed, icon: Home },
    { id: 'groups', label: messages.app.nav.groups, icon: Users },
    { id: 'messages', label: messages.app.nav.messages, icon: MessageSquare },
    { id: 'workspace', label: messages.app.nav.workspace, icon: Workflow },
    { id: 'github', label: messages.app.nav.github, icon: FolderGit2 },
    { id: 'compliance', label: messages.app.nav.compliance, icon: ShieldCheck },
    { id: 'analytics', label: messages.app.nav.analytics, icon: BarChart3 },
    { id: 'docs', label: messages.app.nav.docs, icon: BookOpen },
    { id: 'profile', label: messages.app.nav.profile, icon: User },
  ];
  const primaryNavItems = navItems.filter((item) =>
    ['feed', 'groups', 'messages'].includes(item.id)
  );
  const moreNavItems = navItems.filter((item) =>
    ['workspace', 'github', 'compliance', 'analytics', 'docs', 'profile'].includes(item.id)
  );
  const moreIsActive = moreNavItems.some((item) => item.id === activeNav) && !selectedApp && !selectedCircle;

  return (
    <div className="min-h-screen bg-[#0B0F14] text-[#E6EDF3]">
      {/* Mobile Top Bar (compact <= 15% viewport height) */}
      <header className="lg:hidden sticky top-0 z-30 bg-[#0B0F14]/95 backdrop-blur-sm border-b border-[#242D3A] px-3 py-2 flex flex-col gap-1.5">
        <div className="flex items-center justify-between gap-3">
          <PlayCircleLogoMenu size="sm" align="left" />
          {!currentUser && (
            <button
              type="button"
              onClick={handleSignIn}
              disabled={signingIn}
              className="min-h-11 px-3 py-2 text-xs font-semibold bg-emerald-400 text-slate-950 rounded-lg whitespace-nowrap shrink-0 transition-colors hover:bg-emerald-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0B0F14] disabled:opacity-60"
            >
              {messages.common.signIn}
            </button>
          )}
        </div>
        <div className="relative">
          <nav aria-label={messages.app.mobileNavAria} className="grid grid-cols-4 gap-1">
            {primaryNavItems.map((item) => {
              const Icon = item.icon;
              const active = activeNav === item.id && !selectedApp && !selectedCircle;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavSelect(item.id)}
                  aria-current={active ? 'page' : undefined}
                  className={`flex min-h-12 min-w-0 flex-col items-center justify-center gap-0.5 rounded-lg px-1 text-[10px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 ${
                    active ? 'bg-[#1C2430] text-emerald-300' : 'text-slate-400'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span className="max-w-full truncate">{item.label}</span>
                </button>
              );
            })}
            <button
              id="mobile-more-toggle"
              type="button"
              aria-controls="mobile-more-menu"
              aria-expanded={mobileMoreOpen}
              aria-current={moreIsActive ? 'page' : undefined}
              onClick={() => setMobileMoreOpen((open) => !open)}
              className={`flex min-h-12 min-w-0 flex-col items-center justify-center gap-0.5 rounded-lg px-1 text-[10px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 ${
                moreIsActive || mobileMoreOpen ? 'bg-[#1C2430] text-emerald-300' : 'text-slate-400'
              }`}
            >
              <MoreHorizontal className="h-4 w-4 shrink-0" />
              <span>{messages.app.nav.more}</span>
            </button>
          </nav>
          <div
            id="mobile-more-menu"
            className={`${mobileMoreOpen ? 'grid' : 'hidden'} absolute left-0 right-0 top-full z-50 mt-2 grid-cols-2 gap-2 rounded-xl border border-[#2D3748] bg-[#0F141B] p-2 shadow-xl`}
          >
            {moreNavItems.map((item) => {
              const Icon = item.icon;
              const active = activeNav === item.id && !selectedApp && !selectedCircle;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavSelect(item.id)}
                  aria-current={active ? 'page' : undefined}
                  className={`flex min-h-11 items-center gap-2 rounded-lg px-3 text-left text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 ${
                    active ? 'bg-[#1C2430] text-emerald-300' : 'text-slate-300 hover:bg-[#161C24]'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {/* Responsive community layout: two columns at laptop, context rail on wide screens */}
      <div className="max-w-[1320px] mx-auto grid grid-cols-1 lg:grid-cols-[248px_minmax(0,1fr)] xl:grid-cols-[248px_minmax(0,1fr)_320px]">
        {/* Left Navigation Rail */}
        <aside className="hidden lg:flex flex-col justify-between sticky top-0 h-screen border-r border-[#242D3A] px-4 py-5">
          <div className="space-y-6">
            <PlayCircleLogoMenu size="md" align="left" />

            <nav aria-label={messages.app.mainNavAria} className="space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = activeNav === item.id && !selectedApp && !selectedCircle;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNavSelect(item.id)}
                    aria-current={active ? 'page' : undefined}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0B0F14] ${
                      active
                        ? 'bg-[#161C24] text-emerald-300'
                        : 'text-slate-300 hover:bg-[#11161D] hover:text-[#E6EDF3]'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          {currentUser && (
            <div className="space-y-2 pt-4 border-t border-[#242D3A]">
              <div className="px-2">
                <div className="text-sm font-semibold text-[#E6EDF3] truncate">
                  {currentUser.displayName}
                </div>
                <div className="text-xs text-slate-400 truncate">
                  @{currentUser.handle} · {currentUser.xp} XP
                </div>
              </div>
              <button
                type="button"
                onClick={handleSignOut}
                className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium text-slate-300 bg-[#11161D] border border-[#242D3A] rounded-lg hover:border-slate-500 whitespace-nowrap"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>{messages.common.signOut}</span>
              </button>
            </div>
          )}
        </aside>

        {/* Center Main Stream */}
        <main className="min-h-screen border-r border-[#242D3A]">
          {authError && (
            <div className="m-4 p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-xs text-rose-300">
              {authError}
            </div>
          )}

          {shareLinks && (
            <div className="m-4 p-3.5 rounded-lg bg-[#11161D] border border-emerald-500/40 flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="text-slate-200">
                {messages.app.shareReadyFor} <strong>{shareLinks.appTitle}</strong>:
              </span>
              <div className="flex items-center gap-3">
                <a
                  href={shareLinks.twitterUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-emerald-400 hover:underline font-medium"
                >
                  {messages.app.postOnX}
                </a>
                <a
                  href={shareLinks.linkedInUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sky-400 hover:underline font-medium"
                >
                  {messages.app.shareOnLinkedIn}
                </a>
                <button
                  type="button"
                  onClick={() => setShareLinks(null)}
                  className="text-slate-400 hover:text-slate-200"
                >
                  {messages.common.close}
                </button>
              </div>
            </div>
          )}

          <Suspense
            fallback={
              <div role="status" aria-live="polite" className="p-8 text-center text-sm text-slate-400">
                {messages.common.loading}
              </div>
            }
          >
          {selectedApp ? (
            <AppDetailView
              app={selectedApp}
              currentUser={currentUser}
              allProfiles={profiles}
              onBack={() => setSelectedAppId(null)}
              onStartDirectChat={handleStartDirectChat}
              onRequireSignIn={handleSignIn}
              onOpenGithubCollab={(appId) => {
                setCollabAppId(appId);
                setSelectedAppId(null);
                setActiveNav('github');
              }}
              onRequestEmailNotify={(subject, body) => {
                setPrefillEmail({ subject, body });
                setSelectedAppId(null);
                setActiveNav('workspace');
              }}
            />
          ) : selectedCircle ? (
            <CircleDetailView
              circle={selectedCircle}
              currentUser={currentUser}
              currentVote={userCircleVotes[selectedCircle.id] || null}
              onBack={handleCloseCircleDetail}
              onVote={handleVoteCircle}
              onOpenApp={(appId) => {
                setSelectedCircleId(null);
                syncCircleUrl(null);
                setSelectedAppId(appId);
              }}
              onSelectHashtagAndBack={(tag) => {
                setHashtagFilter(tag);
                handleCloseCircleDetail();
              }}
              onRequireSignIn={handleSignIn}
            />
          ) : activeNav === 'feed' ? (
            <FeedView
              apps={apps}
              circles={circles}
              hasMoreCircles={hasMoreCircles}
              userCircleVotes={userCircleVotes}
              hashtagFilter={hashtagFilter}
              onChangeHashtagFilter={setHashtagFilter}
              currentUser={currentUser}
              onRequireSignIn={handleSignIn}
              onCreateCircle={async (payload) => {
                if (!currentUser) {
                  handleSignIn();
                  return;
                }
                await createCirclePost({ ...payload, author: currentUser });
              }}
              onLoadMoreCircles={() => setCircleLimit((prev) => prev + 10)}
              onVoteCircle={handleVoteCircle}
              onOpenCircleDetail={handleOpenCircleDetail}
              onCreateApp={async (payload) => {
                if (!currentUser) {
                  handleSignIn();
                  return;
                }
                await createIndieApp({ ...payload, owner: currentUser });
              }}
              onOpenDetail={(app) => setSelectedAppId(app.id)}
              onUpvote={async (appId) => {
                if (!currentUser) {
                  handleSignIn();
                  return;
                }
                await toggleAppUpvote(appId, currentUser.uid);
              }}
              onJoinTest={async (app) => {
                if (!currentUser) {
                  handleSignIn();
                  return;
                }
                await joinAppAsTester({ app, tester: currentUser });
                setSelectedAppId(app.id);
              }}
              onShareSocial={handleSocialShare}
            />
          ) : activeNav === 'groups' || activeNav === 'messages' ? (
            <GroupsAndChatView
              currentUser={currentUser}
              groups={groups}
              profiles={profiles}
              initialTab={activeNav === 'messages' ? 'dm' : 'groups'}
              initialConvId={activeConvId}
              onRequireSignIn={handleSignIn}
            />
          ) : activeNav === 'workspace' ? (
            <WorkspaceHubView
              currentUser={currentUser}
              apps={apps}
              onSignIn={handleSignIn}
              onRequestWorkspaceAccess={handleWorkspaceConnect}
              connecting={signingIn}
              prefillEmail={prefillEmail}
            />
          ) : activeNav === 'github' ? (
            <GitHubCollabView
              currentUser={currentUser}
              apps={apps}
              onSignIn={handleSignIn}
              initialAppId={collabAppId}
            />
          ) : activeNav === 'compliance' || activeNav === 'docs' ? (
            <ComplianceAndDocsView initialTab={activeNav === 'docs' ? 'docs' : 'compliance'} />
          ) : activeNav === 'analytics' ? (
            <AnalyticsAdminView
              currentUser={currentUser}
              isAdminUser={isAdminUser}
              apps={apps}
              profiles={profiles}
              errorLogs={errorLogs}
            />
          ) : (
            <ProfileView
              currentUser={currentUser}
              privateInfo={privateInfo}
              allProfiles={profiles}
              onSignIn={handleSignIn}
              onStartDirectChat={handleStartDirectChat}
            />
          )}
          </Suspense>
        </main>

        {/* Right Context Rail */}
        <aside className="hidden xl:block p-4 space-y-5 sticky top-0 h-screen overflow-y-auto">
          {!currentUser && (
            <div className="bg-[#11161D] border border-[#242D3A] rounded-xl p-4 space-y-3">
              <h2 className="text-sm font-semibold text-[#E6EDF3]">
                {messages.app.oauthCardTitle}
              </h2>
              <p className="text-xs text-slate-400 leading-relaxed">
                {messages.app.oauthCardDesc}
              </p>
              <GoogleSignInButton onClick={handleSignIn} disabled={signingIn} />
            </div>
          )}

          {/* Real-time Notifications */}
          <section className="bg-[#11161D] border border-[#242D3A] rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-[#E6EDF3] flex items-center gap-2">
                <Bell className="w-4 h-4 text-emerald-400" />
                <span>{messages.app.notifsTitle}</span>
              </h2>
              {unreadNotifs > 0 && (
                <span className="text-xs font-mono tabular-nums text-emerald-400">
                  {format(messages.app.notifsNewCount, { count: unreadNotifs })}
                </span>
              )}
            </div>

            {!currentUser ? (
              <p className="text-xs text-slate-400">
                {messages.app.notifsSignedOut}
              </p>
            ) : notifications.length === 0 ? (
              <p className="text-xs text-slate-400">{messages.app.notifsEmpty}</p>
            ) : (
              <div className="space-y-2 max-h-60 overflow-y-auto">
                {notifications.slice(0, 6).map((n) => (
                  <div
                    key={n.id}
                    className={`p-2.5 rounded-lg border text-xs space-y-1 ${
                      n.read
                        ? 'bg-[#0B0F14] border-[#242D3A] text-slate-400'
                        : 'bg-[#161C24] border-emerald-500/30 text-slate-200'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <strong className="font-medium text-[#E6EDF3]">{n.title}</strong>
                      {!n.read && (
                        <button
                          type="button"
                          onClick={() => markNotificationRead(n.id)}
                          aria-label={format(messages.app.markNotifReadAria, { title: n.title })}
                          className="text-emerald-400 hover:text-emerald-300"
                        >
                          <Check className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                    <p>{n.message}</p>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Active Campaigns Snapshot */}
          <section className="bg-[#11161D] border border-[#242D3A] rounded-xl p-4 space-y-3">
            <h2 className="text-sm font-semibold text-[#E6EDF3]">{messages.app.campaignsTitle}</h2>
            {apps.length === 0 ? (
              <p className="text-xs text-slate-400">{messages.app.campaignsEmpty}</p>
            ) : (
              <div className="space-y-2.5">
                {apps.slice(0, 4).map((a) => (
                  <button
                    key={a.id}
                    type="button"
                    onClick={() => {
                      setSelectedCircleId(null);
                      syncCircleUrl(null);
                      setSelectedAppId(a.id);
                    }}
                    className="w-full text-left p-2.5 rounded-lg bg-[#0B0F14] border border-[#242D3A] hover:border-emerald-400/40 transition-colors"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-[#E6EDF3] truncate">{a.title}</span>
                      <span className="font-mono tabular-nums text-emerald-400 shrink-0 ml-2">
                        {a.testersCount}/{a.targetTesters || 14}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-400 truncate mt-0.5">
                      {translateCategory(a.category, lang)}
                    </div>
                  </button>
                ))}
              </div>
            )}
          </section>
        </aside>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <I18nProvider>
      <ErrorBoundary>
        <PlayCircleApp />
      </ErrorBoundary>
    </I18nProvider>
  );
}
