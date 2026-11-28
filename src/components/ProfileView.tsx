import React, { useEffect, useMemo, useState } from 'react';
import {
  Award,
  Download,
  ExternalLink,
  Filter,
  GitBranch,
  MessageSquare,
  Save,
  Share2,
  Star,
  UserCheck,
} from 'lucide-react';
import { PLAY_STORE_CATEGORIES, SUBMITTABLE_CATEGORIES } from '../data/playStoreCatalog';
import {
  VALIDATION_LIMITS,
  type RewardBadge,
  type UserPrivateInfo,
  type UserPublicProfile,
} from '../types/domain';
import { updateUserProfile } from '../services/firestoreData';
import {
  buildAchievementShareText,
  evaluateUserBadges,
  filterAndSortTesters,
  isTopTester,
} from '../utils/rewardsEngine';
import { GoogleSignInButton } from './GoogleSignInButton';
import { useI18n } from '../i18n/I18nContext';
import { ROLE_LABELS, translateCategory } from '../i18n/catalogI18n';
import { interpolate } from '../i18n/types';

interface ProfileViewProps {
  currentUser: UserPublicProfile | null;
  privateInfo: UserPrivateInfo | null;
  allProfiles: UserPublicProfile[];
  onSignIn: () => void;
  onStartDirectChat: (target: UserPublicProfile) => void;
}

export function ProfileView({
  currentUser,
  privateInfo,
  allProfiles,
  onSignIn,
  onStartDirectChat,
}: ProfileViewProps) {
  const { lang, messages } = useI18n();
  const p = messages.profile;
  const [displayName, setDisplayName] = useState(currentUser?.displayName || '');
  const [handle, setHandle] = useState(currentUser?.handle || '');
  const [photoURL, setPhotoURL] = useState(currentUser?.photoURL || '');
  const [bio, setBio] = useState(currentUser?.bio || '');
  const [developerConsoleId, setDeveloperConsoleId] = useState(
    currentUser?.developerConsoleId || ''
  );
  const [playDeveloperUrl, setPlayDeveloperUrl] = useState(currentUser?.playDeveloperUrl || '');
  const [deviceModel, setDeviceModel] = useState(currentUser?.deviceModel || '');
  const [androidVersion, setAndroidVersion] = useState(currentUser?.androidVersion || '');
  const [interests, setInterests] = useState<string[]>(currentUser?.interests || []);
  const [saving, setSaving] = useState(false);
  const [saveMsg, setSaveMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!currentUser) return;
    setDisplayName(currentUser.displayName || '');
    setHandle(currentUser.handle || '');
    setPhotoURL(currentUser.photoURL || '');
    setBio(currentUser.bio || '');
    setDeveloperConsoleId(currentUser.developerConsoleId || '');
    setPlayDeveloperUrl(currentUser.playDeveloperUrl || '');
    setDeviceModel(currentUser.deviceModel || '');
    setAndroidVersion(currentUser.androidVersion || '');
    setInterests(currentUser.interests || []);
  }, [currentUser]);

  // Tester Directory Filter
  const [filterSearch, setFilterSearch] = useState('');
  const [filterInterest, setFilterInterest] = useState('Alle Kategorien');
  const [filterOs, setFilterOs] = useState('');
  const [filterMinXp, setFilterMinXp] = useState(0);
  const [achievementShare, setAchievementShare] = useState<{
    label: string;
    shareText: string;
    twitterUrl: string;
    linkedInUrl: string;
  } | null>(null);

  const badges = useMemo(
    () =>
      currentUser
        ? evaluateUserBadges(currentUser, lang)
        : evaluateUserBadges(
            {
              xp: 0,
              testsCompleted: 0,
              reviewsWritten: 0,
              appsSubmitted: 0,
              qualityPoints: 0,
            },
            lang
          ),
    [currentUser, lang]
  );

  const userIsTopTester = useMemo(
    () => (currentUser ? isTopTester(currentUser) : false),
    [currentUser]
  );

  const filteredTesters = useMemo(
    () =>
      filterAndSortTesters(allProfiles, {
        search: filterSearch,
        interest: filterInterest,
        androidVersion: filterOs,
        minXp: filterMinXp,
      }),
    [allProfiles, filterSearch, filterInterest, filterOs, filterMinXp]
  );

  const toggleInterest = (cat: string) => {
    setInterests((prev) => {
      if (prev.includes(cat)) return prev.filter((c) => c !== cat);
      if (prev.length >= VALIDATION_LIMITS.INTERESTS_MAX) return prev;
      return [...prev, cat];
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;
    setSaving(true);
    setSaveMsg(null);
    try {
      await updateUserProfile(currentUser.uid, {
        displayName,
        handle,
        photoURL,
        bio,
        developerConsoleId,
        playDeveloperUrl,
        deviceModel,
        androidVersion,
        interests,
      });
      setSaveMsg(p.saveSuccess);
    } catch (err) {
      setSaveMsg(err instanceof Error ? err.message : p.saveFailed);
    } finally {
      setSaving(false);
    }
  };

  const handleShareAchievement = async (badge?: RewardBadge) => {
    if (!currentUser) return;
    const payload = buildAchievementShareText(currentUser, badges, badge, lang);
    const res = await fetch('/api/v1/share-card', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: payload.title,
        milestoneText: payload.milestoneText,
        appUrl: window.location.origin,
      }),
    });
    const data = await res.json();
    setAchievementShare({
      label: badge ? badge.title : p.profileAndBadgesLabel,
      shareText: data.shareText || payload.milestoneText,
      twitterUrl: data.twitterUrl,
      linkedInUrl: data.linkedInUrl,
    });
  };

  const handleExportFilteredTesters = async () => {
    const res = await fetch('/api/v1/export/dsgvo', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        format: 'anonymized_csv',
        records: filteredTesters.map((t) => ({
          uid: t.uid,
          androidVersion: t.androidVersion,
          xp: t.xp,
          qualityPoints: t.qualityPoints || 0,
          testsCompleted: t.testsCompleted,
          reviewsWritten: t.reviewsWritten,
          appsSubmitted: t.appsSubmitted,
        })),
      }),
    });
    const data = await res.json();
    if (data.csv) {
      const blob = new Blob([data.csv], { type: 'text/csv;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'gefilterte-tester-dsgvo.csv';
      a.click();
      URL.revokeObjectURL(url);
    }
  };

  return (
    <div className="p-5 space-y-6">
      {!currentUser ? (
        <div className="bg-[#11161D] border border-[#242D3A] rounded-xl p-6 text-center space-y-3">
          <h2 className="text-lg font-bold text-[#E6EDF3]">
            {p.createTitle}
          </h2>
          <p className="text-xs text-slate-300 max-w-md mx-auto">
            {p.createSubtitle}
          </p>
          <div className="flex justify-center pt-1">
            <GoogleSignInButton onClick={onSignIn} />
          </div>
        </div>
      ) : (
        <>
          {/* Profile Card & Metrics */}
          <section className="bg-[#11161D] border border-[#242D3A] rounded-xl p-5 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                {currentUser.photoURL ? (
                  <img
                    src={currentUser.photoURL}
                    alt={currentUser.displayName}
                    referrerPolicy="no-referrer"
                    className="w-16 h-16 rounded-full object-cover border border-[#2D3748]"
                  />
                ) : (
                  <div className="w-16 h-16 rounded-full bg-[#1C2430] border border-[#2D3748] flex items-center justify-center text-lg font-bold text-emerald-400">
                    {currentUser.displayName.slice(0, 2).toUpperCase()}
                  </div>
                )}
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-lg font-bold text-[#E6EDF3]">{currentUser.displayName}</h2>
                    {userIsTopTester && (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-300">
                        <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                        <span>{p.topTesterBadge}</span>
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-slate-400 flex flex-wrap items-center gap-1.5">
                    <span>@{currentUser.handle}</span>
                    <span>·</span>
                    <span>{p.rolePrefix} {ROLE_LABELS[lang]?.[currentUser.role] || currentUser.role}</span>
                    {privateInfo?.email && (
                      <>
                        <span>·</span>
                        <span>{privateInfo.email}</span>
                      </>
                    )}
                    {currentUser.githubLogin && (
                      <>
                        <span>·</span>
                        <a
                          href={currentUser.githubProfileUrl || `https://github.com/${currentUser.githubLogin}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-emerald-400 hover:underline"
                        >
                          <GitBranch className="w-3 h-3" />
                          <span>@{currentUser.githubLogin}</span>
                        </a>
                      </>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-4 text-center">
                <div>
                  <div className="text-lg font-bold font-mono tabular-nums text-emerald-400">
                    {currentUser.xp}
                  </div>
                  <div className="text-[11px] text-slate-400">{p.metricXp}</div>
                </div>
                <div>
                  <div className="text-lg font-bold font-mono tabular-nums text-amber-300">
                    {currentUser.qualityPoints ?? 0}
                  </div>
                  <div className="text-[11px] text-slate-400">{p.metricQp}</div>
                </div>
                <div>
                  <div className="text-lg font-bold font-mono tabular-nums text-[#E6EDF3]">
                    {currentUser.feedbackQualityAvg ?? 0}%
                  </div>
                  <div className="text-[11px] text-slate-400">{p.metricAvg}</div>
                </div>
                <div>
                  <div className="text-lg font-bold font-mono tabular-nums text-[#E6EDF3]">
                    {currentUser.testsCompleted}
                  </div>
                  <div className="text-[11px] text-slate-400">{p.metricTests}</div>
                </div>
                <div>
                  <div className="text-lg font-bold font-mono tabular-nums text-[#E6EDF3]">
                    {currentUser.reviewsWritten}
                  </div>
                  <div className="text-[11px] text-slate-400">{p.metricReviews}</div>
                </div>
                <div>
                  <div className="text-lg font-bold font-mono tabular-nums text-[#E6EDF3]">
                    {currentUser.appsSubmitted}
                  </div>
                  <div className="text-[11px] text-slate-400">{p.metricApps}</div>
                </div>
              </div>
            </div>

            {/* Profile Edit Form */}
            <form onSubmit={handleSave} className="space-y-4 pt-4 border-t border-[#242D3A]">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="block text-slate-400 mb-1">{p.labelDisplayName}</label>
                  <input
                    type="text"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    maxLength={VALIDATION_LIMITS.DISPLAY_NAME_MAX}
                    className="w-full px-3 py-2 bg-[#0B0F14] border border-[#242D3A] rounded-lg text-[#E6EDF3]"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">{p.labelHandle}</label>
                  <input
                    type="text"
                    value={handle}
                    onChange={(e) => setHandle(e.target.value)}
                    maxLength={VALIDATION_LIMITS.HANDLE_MAX}
                    className="w-full px-3 py-2 bg-[#0B0F14] border border-[#242D3A] rounded-lg text-[#E6EDF3]"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">{p.labelAvatar}</label>
                  <input
                    type="url"
                    value={photoURL}
                    onChange={(e) => setPhotoURL(e.target.value)}
                    placeholder="https://..."
                    className="w-full px-3 py-2 bg-[#0B0F14] border border-[#242D3A] rounded-lg text-[#E6EDF3]"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">
                    {p.labelDevId}
                  </label>
                  <input
                    type="text"
                    value={developerConsoleId}
                    onChange={(e) => setDeveloperConsoleId(e.target.value)}
                    placeholder={p.placeholderDevId}
                    className="w-full px-3 py-2 font-mono bg-[#0B0F14] border border-[#242D3A] rounded-lg text-[#E6EDF3]"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">
                    {p.labelPlayUrl}
                  </label>
                  <input
                    type="url"
                    value={playDeveloperUrl}
                    onChange={(e) => setPlayDeveloperUrl(e.target.value)}
                    placeholder="https://play.google.com/store/apps/dev?id=..."
                    className="w-full px-3 py-2 bg-[#0B0F14] border border-[#242D3A] rounded-lg text-[#E6EDF3]"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-slate-400 mb-1">{p.labelDevice}</label>
                    <input
                      type="text"
                      value={deviceModel}
                      onChange={(e) => setDeviceModel(e.target.value)}
                      placeholder={p.placeholderDevice}
                      className="w-full px-3 py-2 bg-[#0B0F14] border border-[#242D3A] rounded-lg text-[#E6EDF3]"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-400 mb-1">{p.labelAndroid}</label>
                    <input
                      type="text"
                      value={androidVersion}
                      onChange={(e) => setAndroidVersion(e.target.value)}
                      placeholder={p.placeholderAndroid}
                      className="w-full px-3 py-2 bg-[#0B0F14] border border-[#242D3A] rounded-lg text-[#E6EDF3]"
                    />
                  </div>
                </div>
              </div>

              <div className="text-xs">
                <label className="block text-slate-400 mb-1">
                  {p.labelBio}
                </label>
                <textarea
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  rows={2}
                  maxLength={VALIDATION_LIMITS.BIO_MAX}
                  placeholder={p.placeholderBio}
                  className="w-full px-3 py-2 bg-[#0B0F14] border border-[#242D3A] rounded-lg text-[#E6EDF3]"
                />
              </div>

              <div className="space-y-1.5">
                <div className="text-xs text-slate-400">
                  {p.labelInterests}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {SUBMITTABLE_CATEGORIES.map((cat) => {
                    const active = interests.includes(cat);
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => toggleInterest(cat)}
                        className={`px-2.5 py-1 text-xs rounded-lg border transition-colors ${
                          active
                            ? 'bg-emerald-400/15 border-emerald-400/50 text-emerald-300'
                            : 'bg-[#0B0F14] border-[#242D3A] text-slate-400'
                        }`}
                      >
                        {translateCategory(cat, lang)}
                      </button>
                    );
                  })}
                </div>
              </div>

              {saveMsg && <div className="text-xs text-emerald-300">{saveMsg}</div>}

              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-emerald-400 text-slate-950 rounded-lg hover:bg-emerald-300"
              >
                <Save className="w-3.5 h-3.5" />
                <span>{saving ? messages.common.saving : p.saveProfile}</span>
              </button>
            </form>
          </section>

          {/* Rewards & Achievements */}
          <section className="bg-[#11161D] border border-[#242D3A] rounded-xl p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <img
                  src="/src/assets/images/badge_pioneer_emblem_1795889025801.jpg"
                  alt={p.rewardsEmblemAlt}
                  referrerPolicy="no-referrer"
                  className="w-12 h-12 rounded-lg object-cover border border-[#242D3A]"
                />
                <div>
                  <h3 className="text-sm font-semibold text-[#E6EDF3] flex items-center gap-1.5">
                    <Award className="w-4 h-4 text-emerald-400" />
                    <span>{p.rewardsTitle}</span>
                  </h3>
                  <p className="text-xs text-slate-400">
                    {interpolate(p.rewardsProgress, {
                      qp: currentUser.qualityPoints ?? 0,
                      reviews: currentUser.reviewsWritten,
                    })}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => handleShareAchievement()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-[#0B0F14] border border-emerald-500/40 text-emerald-300 rounded-lg hover:bg-emerald-500/10 whitespace-nowrap"
              >
                <Share2 className="w-3.5 h-3.5" />
                <span>{p.shareAllAchievements}</span>
              </button>
            </div>

            {achievementShare && (
              <div className="p-3.5 rounded-lg bg-[#0B0F14] border border-emerald-500/40 text-xs space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-semibold text-emerald-300">
                    {interpolate(p.shareReadyTitle, { label: achievementShare.label })}
                  </span>
                  <div className="flex items-center gap-3">
                    <a
                      href={achievementShare.twitterUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-emerald-400 hover:underline font-medium"
                    >
                      <span>{p.postOnX}</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                    <a
                      href={achievementShare.linkedInUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-sky-400 hover:underline font-medium"
                    >
                      <span>{p.shareOnLinkedIn}</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                    <button
                      type="button"
                      onClick={() => setAchievementShare(null)}
                      className="text-slate-400 hover:text-slate-200"
                    >
                      {messages.common.close}
                    </button>
                  </div>
                </div>
                <p className="text-slate-300 font-mono text-[11px]">{achievementShare.shareText}</p>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {badges.map((b) => (
                <div
                  key={b.id}
                  className={`p-3.5 rounded-lg border text-xs space-y-2 ${
                    b.unlocked
                      ? b.id === 'top_tester'
                        ? 'bg-amber-500/10 border-amber-400/50'
                        : 'bg-emerald-500/10 border-emerald-500/40'
                      : 'bg-[#0B0F14] border-[#242D3A] opacity-65'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-[#E6EDF3]">{b.title}</span>
                    <span
                      className={`font-mono text-[11px] ${
                        b.unlocked
                          ? b.id === 'top_tester'
                            ? 'text-amber-300'
                            : 'text-emerald-400'
                          : 'text-slate-400'
                      }`}
                    >
                      {b.unlocked ? p.unlocked : `${b.minXp} XP`}
                    </span>
                  </div>
                  <p className="text-slate-300">{b.description}</p>
                  <p className="text-slate-400 text-[11px]">{b.criteria}</p>
                  {b.unlocked && (
                    <button
                      type="button"
                      onClick={() => handleShareAchievement(b)}
                      className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-300 hover:underline pt-1"
                    >
                      <Share2 className="w-3 h-3" />
                      <span>{p.shareBadge}</span>
                    </button>
                  )}
                </div>
              ))}
            </div>
          </section>
        </>
      )}

      {/* Tester Filter & Export Directory */}
      <section className="bg-[#11161D] border border-[#242D3A] rounded-xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-emerald-400" />
            <h3 className="text-sm font-semibold text-[#E6EDF3]">
              {interpolate(p.directoryTitle, { count: filteredTesters.length })}
            </h3>
          </div>
          <button
            type="button"
            onClick={handleExportFilteredTesters}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-[#0B0F14] border border-[#242D3A] text-emerald-300 rounded-lg hover:border-emerald-400"
          >
            <Download className="w-3.5 h-3.5" />
            <span>{p.exportCsv}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 text-xs">
          <input
            type="search"
            value={filterSearch}
            onChange={(e) => setFilterSearch(e.target.value)}
            placeholder={p.filterSearchPlaceholder}
            className="px-3 py-2 bg-[#0B0F14] border border-[#242D3A] rounded-lg text-[#E6EDF3]"
          />
          <select
            value={filterInterest}
            onChange={(e) => setFilterInterest(e.target.value)}
            className="px-3 py-2 bg-[#0B0F14] border border-[#242D3A] rounded-lg text-[#E6EDF3]"
          >
            {PLAY_STORE_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {translateCategory(c, lang)}
              </option>
            ))}
          </select>
          <input
            type="text"
            value={filterOs}
            onChange={(e) => setFilterOs(e.target.value)}
            placeholder={p.filterOsPlaceholder}
            className="px-3 py-2 bg-[#0B0F14] border border-[#242D3A] rounded-lg text-[#E6EDF3]"
          />
          <input
            type="number"
            min={0}
            value={filterMinXp}
            onChange={(e) => setFilterMinXp(Number(e.target.value))}
            placeholder={p.filterMinXpPlaceholder}
            className="px-3 py-2 font-mono bg-[#0B0F14] border border-[#242D3A] rounded-lg text-[#E6EDF3]"
          />
        </div>

        <div className="overflow-x-auto border border-[#242D3A] rounded-lg">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#0B0F14] text-slate-400 border-b border-[#242D3A]">
              <tr>
                <th className="py-2.5 px-3">{p.colMember}</th>
                <th className="py-2.5 px-3">{p.colDeviceOs}</th>
                <th className="py-2.5 px-3">{p.colInterests}</th>
                <th className="py-2.5 px-3 text-right">{p.colXp}</th>
                <th className="py-2.5 px-3 text-right">{p.colContact}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#242D3A]">
              {filteredTesters.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-4 px-3 text-center text-slate-400">
                    {p.noTestersFound}
                  </td>
                </tr>
              ) : (
                filteredTesters.map((member) => (
                  <tr key={member.uid} className="hover:bg-[#0B0F14]/50">
                    <td className="py-2.5 px-3">
                      <div className="font-medium text-[#E6EDF3] flex items-center gap-1.5">
                        <UserCheck className="w-3.5 h-3.5 text-emerald-400" />
                        <span>{member.displayName}</span>
                        {isTopTester(member) && (
                          <span className="text-[11px] font-semibold text-amber-300">· {p.topTesterBadge}</span>
                        )}
                      </div>
                      <div className="text-slate-400">
                        @{member.handle}
                        {member.githubLogin ? ` · GH @${member.githubLogin}` : ''}
                      </div>
                    </td>
                    <td className="py-2.5 px-3 text-slate-300">
                      {member.deviceModel || '—'} · {member.androidVersion || '—'}
                    </td>
                    <td className="py-2.5 px-3 text-slate-400">
                      {(member.interests || []).map((c) => translateCategory(c, lang)).join(' · ') || messages.common.all}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums text-emerald-400">
                      {member.xp} ({member.qualityPoints ?? 0} QP)
                    </td>
                    <td className="py-2.5 px-3 text-right">
                      {currentUser && currentUser.uid !== member.uid && (
                        <button
                          type="button"
                          onClick={() => onStartDirectChat(member)}
                          className="inline-flex items-center gap-1 text-sky-400 hover:underline"
                        >
                          <MessageSquare className="w-3.5 h-3.5" />
                          <span>{p.chatButton}</span>
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
