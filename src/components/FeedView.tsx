import React, { useMemo, useRef, useState } from 'react';
import {
  ChevronDown,
  Hash,
  Image as ImageIcon,
  Link as LinkIcon,
  Plus,
  Search,
  Send,
  Smartphone,
  Upload,
  Video,
  X,
} from 'lucide-react';
import { PLAY_STORE_CATEGORIES, SUBMITTABLE_CATEGORIES } from '../data/playStoreCatalog';
import {
  VALIDATION_LIMITS,
  type CirclePost,
  type CircleVoteType,
  type IndieApp,
  type UserPublicProfile,
} from '../types/domain';
import { AppCard } from './AppCard';
import { CircleCard } from './CircleCard';
import {
  filterCircles,
  normalizeSafeUrl,
  parseCircleHashtags,
} from '../utils/circleHelpers';
import { useI18n } from '../i18n/I18nContext';
import { translateCategory } from '../i18n/catalogI18n';

interface FeedViewProps {
  apps: IndieApp[];
  circles: CirclePost[];
  hasMoreCircles: boolean;
  userCircleVotes: Record<string, CircleVoteType>;
  hashtagFilter: string;
  onChangeHashtagFilter: (tag: string) => void;
  currentUser: UserPublicProfile | null;
  onCreateCircle: (payload: {
    body: string;
    hashtags: string[];
    imageUrl?: string;
    videoUrl?: string;
    linkUrl?: string;
    linkedApp?: Pick<IndieApp, 'id' | 'title' | 'packageName'> | null;
  }) => Promise<void>;
  onLoadMoreCircles: () => void;
  onVoteCircle: (circleId: string, vote: CircleVoteType) => Promise<void>;
  onOpenCircleDetail: (circle: CirclePost) => void;
  onCreateApp: (payload: {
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
  }) => Promise<void>;
  onOpenDetail: (app: IndieApp) => void;
  onUpvote: (appId: string) => Promise<void>;
  onJoinTest: (app: IndieApp) => Promise<void>;
  onShareSocial: (app: IndieApp, network: 'twitter' | 'linkedin') => void;
  onRequireSignIn: () => void;
}

export function FeedView({
  apps,
  circles,
  hasMoreCircles,
  userCircleVotes,
  hashtagFilter,
  onChangeHashtagFilter,
  currentUser,
  onCreateCircle,
  onLoadMoreCircles,
  onVoteCircle,
  onOpenCircleDetail,
  onCreateApp,
  onOpenDetail,
  onUpvote,
  onJoinTest,
  onShareSocial,
  onRequireSignIn,
}: FeedViewProps) {
  const { lang, messages, format } = useI18n();
  const cMsg = messages.circles;

  const [selectedCategory, setSelectedCategory] = useState('Alle Kategorien');
  const [feedMode, setFeedMode] = useState<'all' | 'for_you'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [composerOpen, setComposerOpen] = useState(false);
  const heroComposerButtonRef = useRef<HTMLButtonElement>(null);
  const [welcomeDismissed, setWelcomeDismissed] = useState(() => {
    if (typeof window === 'undefined') return false;
    try {
      return window.localStorage.getItem('playcircle14_feed_welcome_dismissed') === 'true';
    } catch {
      return false;
    }
  });

  // Circle Composer state
  const [circleBody, setCircleBody] = useState('');
  const [circleHashtagsInput, setCircleHashtagsInput] = useState('');
  const [circleImageUrl, setCircleImageUrl] = useState('');
  const [circleVideoUrl, setCircleVideoUrl] = useState('');
  const [circleLinkUrl, setCircleLinkUrl] = useState('');
  const [circleLinkedAppId, setCircleLinkedAppId] = useState('');
  const [showTagInput, setShowTagInput] = useState(false);
  const [showLinkInput, setShowLinkInput] = useState(false);
  const [showImageInput, setShowImageInput] = useState(false);
  const [showAppInput, setShowAppInput] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [sendingCircle, setSendingCircle] = useState(false);
  const [circleError, setCircleError] = useState<string | null>(null);
  const [circleNotice, setCircleNotice] = useState<string | null>(null);

  const trendingHashtags = useMemo(() => {
    const oneDayAgo = Date.now() - 24 * 60 * 60 * 1000;
    const counts = new Map<string, number>();
    for (const c of circles) {
      const cTime = c.createdAt ? new Date(c.createdAt).getTime() : 0;
      if (cTime >= oneDayAgo && c.hashtags) {
        for (const tag of c.hashtags) {
          const norm = tag.toLowerCase().trim();
          if (norm) {
            counts.set(norm, (counts.get(norm) || 0) + 1);
          }
        }
      }
    }
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([tag, count]) => ({ tag, count }));
  }, [circles]);

  // App Composer state
  const [title, setTitle] = useState('');
  const [packageName, setPackageName] = useState('');
  const [category, setCategory] = useState(SUBMITTABLE_CATEGORIES[0]);
  const [playOptInUrl, setPlayOptInUrl] = useState('');
  const [description, setDescription] = useState('');
  const [testingFocus, setTestingFocus] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [githubRepoFullName, setGithubRepoFullName] = useState('');
  const [apkCollabOpen, setApkCollabOpen] = useState(false);
  const [uploadingVideo, setUploadingVideo] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const myOwnedApps = useMemo(
    () => (currentUser ? apps.filter((a) => a.ownerId === currentUser.uid) : []),
    [apps, currentUser]
  );

  const visibleCircles = useMemo(
    () => filterCircles(circles, hashtagFilter, searchQuery),
    [circles, hashtagFilter, searchQuery]
  );

  const filteredApps = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const userInterests = new Set(currentUser?.interests || []);
    return apps.filter((app) => {
      if (selectedCategory !== 'Alle Kategorien' && app.category !== selectedCategory) {
        return false;
      }
      if (feedMode === 'for_you' && userInterests.size > 0 && !userInterests.has(app.category)) {
        return false;
      }
      if (q) {
        const hay = `${app.title} ${app.packageName} ${app.description} ${app.ownerName} ${app.category}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [apps, selectedCategory, feedMode, currentUser, searchQuery]);

  const handleCircleMediaUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setCircleError(null);
    if (file.size > 5 * 1024 * 1024) {
      setCircleError(cMsg.fileSizeError);
      return;
    }
    const isVideo = file.type.startsWith('video/') || /\.(mp4|webm|mov)$/i.test(file.name);
    const isImage = file.type.startsWith('image/') || /\.(png|jpg|jpeg|webp|gif)$/i.test(file.name);

    if (!isImage && !isVideo) {
      setCircleError(cMsg.fileSizeError);
      return;
    }

    setUploadingImage(true);
    try {
      const endpoint = isVideo ? '/api/v1/uploads/video' : '/api/v1/uploads/image';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': file.type || 'application/octet-stream',
          'X-File-Name': file.name,
        },
        body: file,
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || cMsg.errImageUpload);
      }
      if (isVideo) {
        setCircleVideoUrl(data.videoUrl);
      } else {
        setCircleImageUrl(data.imageUrl);
      }
    } catch (err) {
      setCircleError(err instanceof Error ? err.message : cMsg.errImageUpload);
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSubmitCircle = async (e: React.FormEvent) => {
    e.preventDefault();
    setCircleError(null);
    setCircleNotice(null);
    if (!currentUser) {
      onRequireSignIn();
      return;
    }
    if (circleBody.trim().length < VALIDATION_LIMITS.CIRCLE_BODY_MIN) {
      setCircleError(cMsg.errBodyMin);
      return;
    }

    let safeImage = '';
    if (circleImageUrl.trim()) {
      safeImage = normalizeSafeUrl(circleImageUrl, { allowRelativeUploads: true });
      if (!safeImage) {
        setCircleError(cMsg.errInvalidImageUrl);
        return;
      }
    }

    let safeVideo = '';
    if (circleVideoUrl.trim()) {
      safeVideo = normalizeSafeUrl(circleVideoUrl, { allowRelativeUploads: true });
    }

    let safeLink = '';
    if (circleLinkUrl.trim()) {
      safeLink = normalizeSafeUrl(circleLinkUrl);
      if (!safeLink) {
        setCircleError(cMsg.errInvalidLinkUrl);
        return;
      }
    }

    const hashtags = parseCircleHashtags(circleBody, circleHashtagsInput);
    const chosenApp = myOwnedApps.find((a) => a.id === circleLinkedAppId) || null;

    setSendingCircle(true);
    try {
      await onCreateCircle({
        body: circleBody,
        hashtags,
        ...(safeImage ? { imageUrl: safeImage } : {}),
        ...(safeVideo ? { videoUrl: safeVideo } : {}),
        ...(safeLink ? { linkUrl: safeLink } : {}),
        linkedApp: chosenApp
          ? { id: chosenApp.id, title: chosenApp.title, packageName: chosenApp.packageName }
          : null,
      });
      setCircleBody('');
      setCircleHashtagsInput('');
      setCircleImageUrl('');
      setCircleVideoUrl('');
      setCircleLinkUrl('');
      setCircleLinkedAppId('');
      setCircleNotice(cMsg.msgCircleSent);
    } catch (err) {
      setCircleError(err instanceof Error ? err.message : cMsg.errPostFailed);
    } finally {
      setSendingCircle(false);
    }
  };

  const handleVideoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFormError(null);
    setUploadingVideo(true);
    try {
      const res = await fetch('/api/v1/uploads/video', {
        method: 'POST',
        headers: {
          'Content-Type': file.type || 'application/octet-stream',
          'X-File-Name': file.name,
        },
        body: file,
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || messages.feed.errVideoUpload);
      }
      setVideoUrl(data.videoUrl);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : messages.feed.errVideoUpload);
    } finally {
      setUploadingVideo(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (!currentUser) {
      onRequireSignIn();
      return;
    }
    if (title.trim().length < VALIDATION_LIMITS.APP_TITLE_MIN) {
      setFormError(messages.feed.errTitleMin);
      return;
    }
    if (!VALIDATION_LIMITS.PACKAGE_NAME_PATTERN.test(packageName.trim())) {
      setFormError(messages.feed.errPackageInvalid);
      return;
    }
    if (playOptInUrl.trim().length < VALIDATION_LIMITS.PLAY_OPT_IN_MIN) {
      setFormError(messages.feed.errOptInInvalid);
      return;
    }
    if (description.trim().length < VALIDATION_LIMITS.APP_DESC_MIN) {
      setFormError(messages.feed.errDescMin);
      return;
    }

    setSubmitting(true);
    try {
      const cleanRepo = githubRepoFullName
        .trim()
        .replace(/^https?:\/\/github\.com\//i, '')
        .replace(/\/+$/, '');
      await onCreateApp({
        title,
        packageName,
        category,
        playOptInUrl,
        description,
        testingFocus,
        videoUrl,
        ...(cleanRepo.includes('/')
          ? {
              githubRepoFullName: cleanRepo,
              githubRepoUrl: `https://github.com/${cleanRepo}`,
            }
          : {}),
        apkCollabOpen,
        targetTesters: 14,
      });
      setTitle('');
      setPackageName('');
      setPlayOptInUrl('');
      setDescription('');
      setTestingFocus('');
      setVideoUrl('');
      setGithubRepoFullName('');
      setApkCollabOpen(false);
      setComposerOpen(false);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : messages.feed.errSubmitFailed);
    } finally {
      setSubmitting(false);
    }
  };

  const previewSafeImage = normalizeSafeUrl(circleImageUrl, { allowRelativeUploads: true });
  const previewSafeVideo = normalizeSafeUrl(circleVideoUrl, { allowRelativeUploads: true });
  const handleStartAppComposer = () => {
    setComposerOpen(true);
    if (!currentUser) onRequireSignIn();
  };
  const handleDismissWelcome = () => {
    // The hero control remains mounted when the welcome section disappears.
    heroComposerButtonRef.current?.focus();
    setWelcomeDismissed(true);
    try {
      window.localStorage.setItem('playcircle14_feed_welcome_dismissed', 'true');
    } catch {
      // Keep the dismissal for the current render even when storage is unavailable.
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-0">
      <div className="lg:col-span-3 border-r border-[#242D3A]">
      {/* Hero Banner / Intro */}
      <div className="relative border-b border-[#242D3A] overflow-hidden">
        <img
          src="/src/assets/images/indie_hub_banner_1795889026045.jpg"
          alt={messages.feed.heroAlt}
          referrerPolicy="no-referrer"
          className="w-full h-44 object-cover opacity-55"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0B0F14] via-[#0B0F14]/70 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 p-5 flex flex-wrap sm:flex-nowrap items-end justify-between gap-4">
          <div className="max-w-lg">
            <h1 className="text-xl sm:text-2xl font-bold text-[#E6EDF3]">
              {messages.feed.heroTitle}
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 mt-1">
              {messages.feed.heroSubtitle}
            </p>
          </div>
          <button
            type="button"
            ref={heroComposerButtonRef}
            aria-expanded={composerOpen}
            onClick={() => {
              if (composerOpen) {
                setComposerOpen(false);
                return;
              }
              if (!currentUser) {
                onRequireSignIn();
                return;
              }
              setComposerOpen(true);
            }}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold bg-emerald-400 text-slate-950 rounded-lg hover:bg-emerald-300 transition-colors whitespace-nowrap shrink-0"
          >
            {composerOpen ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
            <span>{composerOpen ? messages.feed.closeForm : messages.feed.submitApp}</span>
          </button>
        </div>
      </div>

      {!welcomeDismissed && (
        <section className="border-b border-[#242D3A] bg-[#11161D]/65 px-4 py-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0 flex-1">
              <h2 className="text-sm font-semibold text-[#E6EDF3]">
                {messages.feed.welcomeTitle}
              </h2>
              <p className="mt-0.5 text-xs leading-relaxed text-slate-400">
                {messages.feed.welcomeText}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <a
                href="#app-discovery"
                className="inline-flex min-h-10 items-center justify-center rounded-lg border border-[#2D3748] bg-[#161C24] px-3 text-xs font-medium text-slate-200 transition-colors hover:border-emerald-500/60 hover:text-emerald-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
              >
                {messages.feed.welcomeExplore}
              </a>
              <button
                type="button"
                aria-expanded={composerOpen}
                onClick={handleStartAppComposer}
                className="inline-flex min-h-10 items-center justify-center rounded-lg bg-emerald-400 px-3 text-xs font-semibold text-slate-950 transition-colors hover:bg-emerald-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300"
              >
                {messages.feed.welcomeSubmit}
              </button>
              <button
                type="button"
                aria-label={messages.feed.welcomeDismissAria}
                onClick={handleDismissWelcome}
                className="inline-flex min-h-10 min-w-10 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-[#1C2430] hover:text-slate-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        </section>
      )}

      {/* App Submission Composer */}
      {composerOpen && (
        <form
          onSubmit={handleSubmit}
          className="p-5 border-b border-[#242D3A] bg-[#11161D] space-y-4"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-[#E6EDF3]">
              {messages.feed.composerTitle}
            </h2>
            <span className="text-xs text-slate-400">{messages.feed.targetTestersGoal}</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="app-title" className="block text-xs text-slate-300 mb-1">
                {messages.feed.appNameLabel}
              </label>
              <input
                id="app-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={messages.feed.appNamePlaceholder}
                maxLength={VALIDATION_LIMITS.APP_TITLE_MAX}
                required
                className="w-full px-3 py-2 text-sm bg-[#0B0F14] border border-[#242D3A] rounded-lg text-[#E6EDF3] focus:outline-none focus:border-emerald-400"
              />
            </div>
            <div>
              <label htmlFor="app-package" className="block text-xs text-slate-300 mb-1">
                {messages.feed.packageNameLabel}
              </label>
              <input
                id="app-package"
                type="text"
                value={packageName}
                onChange={(e) => setPackageName(e.target.value)}
                placeholder={messages.feed.packageNamePlaceholder}
                maxLength={VALIDATION_LIMITS.PACKAGE_NAME_MAX}
                required
                className="w-full px-3 py-2 text-sm font-mono bg-[#0B0F14] border border-[#242D3A] rounded-lg text-[#E6EDF3] focus:outline-none focus:border-emerald-400"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="app-category" className="block text-xs text-slate-300 mb-1">
                {messages.feed.categoryLabel}
              </label>
              <select
                id="app-category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-[#0B0F14] border border-[#242D3A] rounded-lg text-[#E6EDF3] focus:outline-none focus:border-emerald-400"
              >
                {SUBMITTABLE_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {translateCategory(cat, lang)}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="app-optin" className="block text-xs text-slate-300 mb-1">
                {messages.feed.optInLabel}
              </label>
              <input
                id="app-optin"
                type="url"
                value={playOptInUrl}
                onChange={(e) => setPlayOptInUrl(e.target.value)}
                placeholder={messages.feed.optInPlaceholder}
                maxLength={VALIDATION_LIMITS.PLAY_OPT_IN_MAX}
                required
                className="w-full px-3 py-2 text-sm bg-[#0B0F14] border border-[#242D3A] rounded-lg text-[#E6EDF3] focus:outline-none focus:border-emerald-400"
              />
            </div>
          </div>

          <div>
            <label htmlFor="app-desc" className="block text-xs text-slate-300 mb-1">
              {messages.feed.descLabel}
            </label>
            <textarea
              id="app-desc"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              placeholder={messages.feed.descPlaceholder}
              maxLength={VALIDATION_LIMITS.APP_DESC_MAX}
              required
              className="w-full px-3 py-2 text-sm bg-[#0B0F14] border border-[#242D3A] rounded-lg text-[#E6EDF3] focus:outline-none focus:border-emerald-400"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="app-focus" className="block text-xs text-slate-300 mb-1">
                {messages.feed.focusLabel}
              </label>
              <input
                id="app-focus"
                type="text"
                value={testingFocus}
                onChange={(e) => setTestingFocus(e.target.value)}
                placeholder={messages.feed.focusPlaceholder}
                maxLength={VALIDATION_LIMITS.TESTING_FOCUS_MAX}
                className="w-full px-3 py-2 text-sm bg-[#0B0F14] border border-[#242D3A] rounded-lg text-[#E6EDF3] focus:outline-none focus:border-emerald-400"
              />
            </div>

            <div>
              <label htmlFor="app-video-file" className="block text-xs text-slate-300 mb-1">
                {messages.feed.videoLabel}
              </label>
              <div className="flex items-center gap-2">
                <label
                  htmlFor="app-video-file"
                  className="flex-1 inline-flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium bg-[#0B0F14] border border-[#242D3A] rounded-lg text-slate-300 hover:border-emerald-400 cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5 text-emerald-400" />
                  <span>
                    {uploadingVideo
                      ? messages.feed.videoUploading
                      : videoUrl
                        ? messages.feed.videoReady
                        : messages.feed.videoSelect}
                  </span>
                </label>
                <input
                  id="app-video-file"
                  type="file"
                  accept="video/mp4,video/webm,video/quicktime"
                  onChange={handleVideoUpload}
                  className="sr-only"
                />
                {videoUrl && <Video className="w-4 h-4 text-emerald-400 shrink-0" />}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-end">
            <div>
              <label htmlFor="app-github-repo" className="block text-xs text-slate-300 mb-1">
                {messages.feed.githubRepoLabel}
              </label>
              <input
                id="app-github-repo"
                type="text"
                value={githubRepoFullName}
                onChange={(e) => setGithubRepoFullName(e.target.value)}
                placeholder={messages.feed.githubRepoPlaceholder}
                maxLength={VALIDATION_LIMITS.GITHUB_REPO_MAX}
                className="w-full px-3 py-2 text-sm font-mono bg-[#0B0F14] border border-[#242D3A] rounded-lg text-[#E6EDF3] focus:outline-none focus:border-emerald-400"
              />
            </div>
            <label className="inline-flex items-center gap-2 text-xs text-slate-300 pb-2">
              <input
                type="checkbox"
                checked={apkCollabOpen}
                onChange={(e) => setApkCollabOpen(e.target.checked)}
              />
              <span>{messages.feed.apkCollabCheckbox}</span>
            </label>
          </div>

          {formError && (
            <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-xs text-rose-300">
              {formError}
            </div>
          )}

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setComposerOpen(false)}
              className="px-4 py-2 text-xs font-medium text-slate-300 bg-[#161C24] border border-[#242D3A] rounded-lg hover:bg-[#1E2631]"
            >
              {messages.common.cancel}
            </button>
            <button
              type="submit"
              disabled={submitting || uploadingVideo}
              className="px-4 py-2 text-xs font-semibold bg-emerald-400 text-slate-950 rounded-lg hover:bg-emerald-300"
            >
              {submitting ? messages.feed.publishing : messages.feed.publishButton}
            </button>
          </div>
        </form>
      )}

      {/* Circles Composer ("Neuen Circle senden" as sleek chat input window with icons) */}
      <section className="p-4 border-b border-[#242D3A] bg-[#0F141B]">
        <form onSubmit={handleSubmitCircle} className="space-y-2.5">
          <div className="flex items-center justify-between gap-2 px-1">
            <span className="text-xs font-semibold text-[#E6EDF3] flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>{cMsg.composerTitle}</span>
            </span>
            <span className="text-[11px] font-mono text-slate-400 tabular-nums">
              {circleBody.length}/{VALIDATION_LIMITS.CIRCLE_BODY_MAX}
            </span>
          </div>

          <div className="relative bg-[#0B0F14] border border-[#242D3A] rounded-xl p-2.5 focus-within:border-emerald-400 transition-colors space-y-2">
            <textarea
              id="circle-chat-body"
              value={circleBody}
              onChange={(e) => setCircleBody(e.target.value)}
              rows={2}
              maxLength={VALIDATION_LIMITS.CIRCLE_BODY_MAX}
              placeholder={currentUser ? cMsg.bodyPlaceholder : cMsg.signInToPost}
              className="w-full bg-transparent text-sm text-[#E6EDF3] placeholder:text-slate-500 focus:outline-none resize-none leading-relaxed"
            />

            {/* Optional active input drawers triggered by icons */}
            {(showTagInput || circleHashtagsInput) && (
              <div className="flex items-center gap-2 pt-1 border-t border-[#242D3A]/60 text-xs">
                <Hash className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <input
                  type="text"
                  value={circleHashtagsInput}
                  onChange={(e) => setCircleHashtagsInput(e.target.value)}
                  placeholder={cMsg.hashtagsPlaceholder}
                  className="flex-1 bg-transparent py-1 text-xs text-[#E6EDF3] focus:outline-none font-mono"
                />
                <button
                  type="button"
                  onClick={() => { setCircleHashtagsInput(''); setShowTagInput(false); }}
                  className="text-slate-500 hover:text-slate-300 px-1"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {(showLinkInput || circleLinkUrl) && (
              <div className="flex items-center gap-2 pt-1 border-t border-[#242D3A]/60 text-xs">
                <LinkIcon className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                <input
                  type="url"
                  value={circleLinkUrl}
                  onChange={(e) => setCircleLinkUrl(e.target.value)}
                  placeholder={cMsg.linkPlaceholder}
                  maxLength={VALIDATION_LIMITS.CIRCLE_LINK_URL_MAX}
                  className="flex-1 bg-transparent py-1 text-xs text-[#E6EDF3] focus:outline-none font-mono"
                />
                <button
                  type="button"
                  onClick={() => { setCircleLinkUrl(''); setShowLinkInput(false); }}
                  className="text-slate-500 hover:text-slate-300 px-1"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {(showImageInput || circleImageUrl || circleVideoUrl || uploadingImage) && (
              <div className="flex items-center gap-2 pt-1 border-t border-[#242D3A]/60 text-xs">
                <ImageIcon className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <label className="text-emerald-400 hover:underline cursor-pointer shrink-0">
                  <span>{uploadingImage ? cMsg.imageUploading : cMsg.imageUploadBtn}</span>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/gif,video/mp4,video/webm,video/quicktime"
                    onChange={handleCircleMediaUpload}
                    className="sr-only"
                  />
                </label>
                <input
                  type="text"
                  value={circleImageUrl || circleVideoUrl}
                  onChange={(e) => {
                    const val = e.target.value;
                    if (val.includes('.mp4') || val.includes('.webm') || val.includes('.mov')) {
                      setCircleVideoUrl(val);
                      setCircleImageUrl('');
                    } else {
                      setCircleImageUrl(val);
                      setCircleVideoUrl('');
                    }
                  }}
                  placeholder={cMsg.imageUrlPlaceholder}
                  maxLength={VALIDATION_LIMITS.CIRCLE_IMAGE_URL_MAX}
                  className="flex-1 bg-transparent py-1 text-xs text-[#E6EDF3] focus:outline-none font-mono"
                />
                <button
                  type="button"
                  onClick={() => { setCircleImageUrl(''); setCircleVideoUrl(''); setShowImageInput(false); }}
                  className="text-slate-500 hover:text-slate-300 px-1"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {(showAppInput || circleLinkedAppId) && (
              <div className="flex items-center gap-2 pt-1 border-t border-[#242D3A]/60 text-xs">
                <Smartphone className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <select
                  value={circleLinkedAppId}
                  onChange={(e) => setCircleLinkedAppId(e.target.value)}
                  className="flex-1 bg-transparent py-1 text-xs text-[#E6EDF3] focus:outline-none"
                >
                  <option value="" className="bg-[#0B0F14]">{cMsg.appSelectNone}</option>
                  {myOwnedApps.map((a) => (
                    <option key={a.id} value={a.id} className="bg-[#0B0F14]">
                      {a.title} ({a.packageName})
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => { setCircleLinkedAppId(''); setShowAppInput(false); }}
                  className="text-slate-500 hover:text-slate-300 px-1"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {previewSafeImage && (
              <div className="relative inline-block rounded-lg overflow-hidden border border-[#242D3A] bg-[#0B0F14] mt-1">
                <img
                  src={previewSafeImage}
                  alt={cMsg.imageReady}
                  referrerPolicy="no-referrer"
                  className="max-h-32 object-contain"
                />
                <button
                  type="button"
                  onClick={() => setCircleImageUrl('')}
                  aria-label={cMsg.removeImage}
                  className="absolute top-1 right-1 px-1.5 py-0.5 text-[10px] bg-black/80 text-white rounded hover:bg-rose-500"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            )}

            {previewSafeVideo && (
              <div className="relative inline-block rounded-lg overflow-hidden border border-[#242D3A] bg-[#0B0F14] mt-1">
                <video
                  src={previewSafeVideo}
                  controls
                  className="max-h-32 object-contain"
                />
                <button
                  type="button"
                  onClick={() => setCircleVideoUrl('')}
                  aria-label={cMsg.removeVideo}
                  className="absolute top-1 right-1 px-1.5 py-0.5 text-[10px] bg-black/80 text-white rounded hover:bg-rose-500"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            )}

            {/* Bottom Toolbar with Icons & Send Button */}
            <div className="flex items-center justify-between pt-1 border-t border-[#242D3A]/40">
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setShowTagInput((prev) => !prev)}
                  title={cMsg.hashtagsLabel}
                  className={`p-1.5 rounded-lg transition-colors ${
                    showTagInput || circleHashtagsInput
                      ? 'bg-emerald-500/20 text-emerald-300'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-[#161C24]'
                  }`}
                >
                  <Hash className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setShowLinkInput((prev) => !prev)}
                  title={cMsg.linkLabel}
                  className={`p-1.5 rounded-lg transition-colors ${
                    showLinkInput || circleLinkUrl
                      ? 'bg-sky-500/20 text-sky-300'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-[#161C24]'
                  }`}
                >
                  <LinkIcon className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setShowImageInput((prev) => !prev)}
                  title={cMsg.imageLabel}
                  className={`p-1.5 rounded-lg transition-colors ${
                    showImageInput || circleImageUrl
                      ? 'bg-emerald-500/20 text-emerald-300'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-[#161C24]'
                  }`}
                >
                  <ImageIcon className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setShowAppInput((prev) => !prev)}
                  title={cMsg.appSelectLabel}
                  className={`p-1.5 rounded-lg transition-colors ${
                    showAppInput || circleLinkedAppId
                      ? 'bg-emerald-500/20 text-emerald-300'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-[#161C24]'
                  }`}
                >
                  <Smartphone className="w-4 h-4" />
                </button>
              </div>

              <button
                type="submit"
                disabled={sendingCircle || uploadingImage || circleBody.trim().length === 0}
                className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold bg-emerald-400 text-slate-950 rounded-md hover:bg-emerald-300 disabled:opacity-40 transition-colors"
              >
                <Send className="w-3 h-3" />
                <span>{sendingCircle ? cMsg.sendingCircle : cMsg.sendCircleBtn}</span>
              </button>
            </div>
          </div>

          {circleError && (
            <div className="p-2 rounded bg-rose-500/10 border border-rose-500/30 text-xs text-rose-300">
              {circleError}
            </div>
          )}
          {circleNotice && (
            <div className="p-2 rounded bg-emerald-500/10 border border-emerald-500/30 text-xs text-emerald-300">
              {circleNotice}
            </div>
          )}
        </form>
      </section>

      {/* Circles Sequential Stream (max 10 newest + scrollable overflow + Weitere Nachrichten laden) */}
      <section className="border-b border-[#242D3A] bg-[#0B0F14]">
        <div className="px-5 py-3 border-b border-[#242D3A] flex flex-wrap items-center justify-between gap-2 bg-[#11161D]/60">
          <h2 className="text-sm font-bold text-[#E6EDF3]">{cMsg.sectionTitle}</h2>
          <div className="flex flex-wrap items-center gap-2 text-xs">
            {hashtagFilter && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-emerald-500/15 border border-emerald-500/40 text-emerald-300">
                <span>
                  {cMsg.activeTagFilter} {hashtagFilter}
                </span>
                <button
                  type="button"
                  onClick={() => onChangeHashtagFilter('')}
                  className="text-emerald-200 hover:text-white underline"
                >
                  {cMsg.clearFilter}
                </button>
              </span>
            )}
            <span className="text-slate-400 tabular-nums">
              {format(cMsg.showingCount, { shown: visibleCircles.length })}
            </span>
          </div>
        </div>

        {visibleCircles.length === 0 ? (
          <div className="p-8 text-center space-y-1.5">
            <p className="text-sm font-medium text-slate-300">{cMsg.emptyTitle}</p>
            <p className="text-xs text-slate-400">{cMsg.emptySubtitle}</p>
          </div>
        ) : (
          <div
            data-testid="circles-scroll-stream"
            className="max-h-[680px] overflow-y-auto circles-scroll"
          >
            {visibleCircles.map((circle) => (
              <CircleCard
                key={circle.id}
                circle={circle}
                currentVote={userCircleVotes[circle.id] || null}
                onOpenDetail={onOpenCircleDetail}
                onVote={onVoteCircle}
                onSelectHashtag={(tag) => onChangeHashtagFilter(tag)}
                onOpenApp={(appId) => {
                  const found = apps.find((a) => a.id === appId);
                  if (found) onOpenDetail(found);
                }}
              />
            ))}
          </div>
        )}

        {hasMoreCircles && (
          <div className="p-3.5 border-t border-[#242D3A] bg-[#11161D]/40 flex justify-center">
            <button
              type="button"
              onClick={onLoadMoreCircles}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-emerald-300 bg-[#161C24] border border-emerald-500/40 rounded-lg hover:bg-emerald-500/10 transition-colors"
            >
              <ChevronDown className="w-4 h-4" />
              <span>{cMsg.loadMoreBtn}</span>
            </button>
          </div>
        )}
      </section>

      {/* Apps Feed Filter & Search Controls */}
      <div id="app-discovery" className="scroll-mt-24 p-4 border-b border-[#242D3A] space-y-3 bg-[#0B0F14]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1 p-1 bg-[#11161D] border border-[#242D3A] rounded-lg">
            <button
              type="button"
              onClick={() => setFeedMode('all')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                feedMode === 'all'
                  ? 'bg-[#1C2430] text-[#E6EDF3]'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {messages.feed.allAppsTab}
            </button>
            <button
              type="button"
              onClick={() => setFeedMode('for_you')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                feedMode === 'for_you'
                  ? 'bg-[#1C2430] text-emerald-300'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {messages.feed.forYouTab}
            </button>
          </div>

          <div className="relative flex-1 min-w-[200px] max-w-xs">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={messages.feed.searchPlaceholder}
              aria-label={messages.feed.searchAria}
              className="w-full pl-9 pr-3 py-1.5 text-xs bg-[#11161D] border border-[#242D3A] rounded-lg text-[#E6EDF3] focus:outline-none focus:border-emerald-400"
            />
          </div>
        </div>

        {/* Play Store Category Tabs */}
        <div className="flex flex-wrap items-center gap-1.5">
          {PLAY_STORE_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                selectedCategory === cat
                  ? 'bg-emerald-400/15 border-emerald-400/50 text-emerald-300'
                  : 'bg-[#11161D] border-[#242D3A] text-slate-400 hover:text-slate-200'
              }`}
            >
              {translateCategory(cat, lang)}
            </button>
          ))}
        </div>
      </div>

      {/* Indie Apps Feed Stream */}
      {filteredApps.length === 0 ? (
        <div className="p-10 text-center space-y-3">
          <p className="text-sm text-slate-300 font-medium">
            {messages.feed.emptyTitle}
          </p>
          <p className="text-xs text-slate-400 max-w-md mx-auto">
            {messages.feed.emptySubtitle}
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedCategory('Alle Kategorien');
              setFeedMode('all');
              setSearchQuery('');
            }}
            className="px-4 py-2 text-xs font-medium bg-[#161C24] border border-[#242D3A] text-slate-200 rounded-lg hover:border-emerald-400"
          >
            {messages.feed.resetFilter}
          </button>
        </div>
      ) : (
        <div>
          {filteredApps.map((app) => (
            <AppCard
              key={app.id}
              app={app}
              currentUser={currentUser}
              onOpenDetail={onOpenDetail}
              onUpvote={onUpvote}
              onJoinTest={onJoinTest}
              onShareSocial={onShareSocial}
            />
          ))}
        </div>
      )}
      </div>

      {/* Right Rail / Sidebar with Trending Hashtags */}
      <aside className="lg:col-span-1 space-y-6 p-4 sm:p-6 bg-[#0B0F14]">
        <div className="bg-[#11161D] border border-[#242D3A] rounded-xl p-4 space-y-3">
          <div className="flex items-center gap-2 text-sm font-bold text-[#E6EDF3]">
            <Hash className="w-4 h-4 text-emerald-400" />
            <span>{cMsg.trendingHashtags}</span>
          </div>
          {trendingHashtags.length === 0 ? (
            <p className="text-xs text-slate-400">Noch keine Hashtags in den letzten 24h.</p>
          ) : (
            <div className="space-y-2">
              {trendingHashtags.map(({ tag, count }) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => onChangeHashtagFilter(tag)}
                  className="w-full flex items-center justify-between text-left px-3 py-2 rounded-lg bg-[#0B0F14] border border-[#242D3A] hover:border-emerald-400/50 text-xs transition-colors group"
                >
                  <span className="font-semibold text-emerald-300 group-hover:underline">#{tag.replace(/^#+/, '')}</span>
                  <span className="text-slate-400 tabular-nums">{count} posts</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}
