import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle,
  ExternalLink,
  FolderGit2,
  Handshake,
  Mail,
  MessageSquare,
  Send,
  ShieldCheck,
  Star,
  Users,
  Wand2,
} from 'lucide-react';
import {
  VALIDATION_LIMITS,
  type AppComment,
  type AppReview,
  type AppTester,
  type IndieApp,
  type UserPublicProfile,
} from '../types/domain';
import {
  addAppComment,
  approveAndGroupTester,
  assignMatchedTesterCohort,
  createCollabRequest,
  joinAppAsTester,
  logTesterActiveDay,
  reportErrorLog,
  subscribeAppComments,
  subscribeAppReviews,
  subscribeAppTesters,
  submitAppReview,
} from '../services/firestoreData';
import { buildTesterAssignmentPlan } from '../utils/testerMatcher';
import { evaluateFeedbackQuality } from '../utils/rewardsEngine';
import { useI18n } from '../i18n/I18nContext';
import { translateCategory } from '../i18n/catalogI18n';
import { interpolate } from '../i18n/types';
import { TesterProgressGauge } from './TesterProgressGauge';

interface AppDetailViewProps {
  app: IndieApp;
  currentUser: UserPublicProfile | null;
  allProfiles: UserPublicProfile[];
  onBack: () => void;
  onStartDirectChat: (targetProfile: UserPublicProfile) => void;
  onRequestEmailNotify: (subject: string, body: string) => void;
  onOpenGithubCollab: (appId: string) => void;
  onRequireSignIn: () => void;
}

export function AppDetailView({
  app,
  currentUser,
  allProfiles,
  onBack,
  onStartDirectChat,
  onRequestEmailNotify,
  onOpenGithubCollab,
  onRequireSignIn,
}: AppDetailViewProps) {
  const [testers, setTesters] = useState<AppTester[]>([]);
  const [reviews, setReviews] = useState<AppReview[]>([]);
  const [comments, setComments] = useState<AppComment[]>([]);
  const [commentBody, setCommentBody] = useState('');
  const [rating, setRating] = useState(5);
  const [feedback, setFeedback] = useState('');
  const [bugReport, setBugReport] = useState('');
  const [deviceInfo, setDeviceInfo] = useState(currentUser?.deviceModel || '');
  const [collabOpen, setCollabOpen] = useState(false);
  const [collabMessage, setCollabMessage] = useState('');
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const { lang, messages } = useI18n();
  const d = messages.detail;
  const [submitting, setSubmitting] = useState(false);

  const liveQuality = useMemo(
    () =>
      evaluateFeedbackQuality(
        {
          feedback,
          bugReport,
          deviceInfo,
          rating,
        },
        lang
      ),
    [feedback, bugReport, deviceInfo, rating, lang]
  );

  const isOwner = currentUser?.uid === app.ownerId;
  const myTesterRecord = testers.find((t) => t.userId === currentUser?.uid);
  const canWriteReview =
    myTesterRecord &&
    ['approved', 'active', 'completed'].includes(myTesterRecord.status);

  useEffect(() => {
    const unsubReviews = subscribeAppReviews(app.id, setReviews);
    const unsubComments = subscribeAppComments(app.id, setComments);
    let unsubTesters: (() => void) | undefined;
    if (currentUser) {
      unsubTesters = subscribeAppTesters(app.id, setTesters);
    }
    return () => {
      unsubReviews();
      unsubComments();
      if (unsubTesters) unsubTesters();
    };
  }, [app.id, currentUser]);

  const assignmentPlan = useMemo(
    () =>
      buildTesterAssignmentPlan(
        app,
        allProfiles,
        testers.map((t) => t.userId),
        14
      ),
    [app, allProfiles, testers]
  );

  const ownerProfile = allProfiles.find((p) => p.uid === app.ownerId);

  const handleJoin = async () => {
    if (!currentUser) {
      onRequireSignIn();
      return;
    }
    setErrorMessage(null);
    setStatusMessage(null);
    setSubmitting(true);
    try {
      await joinAppAsTester({ app, tester: currentUser });
      setStatusMessage(d.msgRegistered);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : d.errJoinFailed);
    } finally {
      setSubmitting(false);
    }
  };

  const handleAutoAssign = async () => {
    if (!currentUser || !isOwner) return;
    if (assignmentPlan.allSelected.length === 0) {
      setErrorMessage(d.errNoCandidates);
      return;
    }
    setSubmitting(true);
    setErrorMessage(null);
    try {
      const added = await assignMatchedTesterCohort({
        app,
        assignments: assignmentPlan.allSelected,
      });
      setStatusMessage(interpolate(d.msgAssigned, { count: added }));
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : d.errAssignFailed);
    } finally {
      setSubmitting(false);
    }
  };

  const handleApproveTester = async (tester: AppTester) => {
    setSubmitting(true);
    try {
      await approveAndGroupTester({
        appId: app.id,
        testerId: tester.userId,
        appTitle: app.title,
        groupName: tester.groupName || d.defaultGroup,
      });
      setStatusMessage(interpolate(d.msgApproved, { name: tester.displayName }));
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : d.errApproveFailed);
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogActiveDay = async (tester: AppTester) => {
    setSubmitting(true);
    try {
      await logTesterActiveDay({
        appId: app.id,
        testerId: tester.userId,
        currentDays: tester.daysCompleted,
      });
      setStatusMessage(interpolate(d.msgDayLogged, { days: tester.daysCompleted + 1 }));
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : d.errLogDayFailed);
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) {
      onRequireSignIn();
      return;
    }
    if (feedback.trim().length < VALIDATION_LIMITS.REVIEW_FEEDBACK_MIN) {
      setErrorMessage(d.errReviewMin);
      return;
    }
    setSubmitting(true);
    setErrorMessage(null);
    try {
      const result = await submitAppReview({
        app,
        reviewer: currentUser,
        rating,
        deviceInfo,
        feedback,
        bugReport,
      });
      if (bugReport.trim().length > 2) {
        await reportErrorLog({
          reporterId: currentUser.uid,
          appId: app.id,
          severity: 'warning',
          source: app.packageName,
          message: bugReport.trim(),
        });
      }
      setFeedback('');
      setBugReport('');
      setStatusMessage(
        interpolate(d.msgReviewSaved, {
          qp: result.qualityPointsAwarded,
          xp: result.bonusXp,
        })
      );
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : d.errReviewFailed);
    } finally {
      setSubmitting(false);
    }
  };

  const handleRequestApkCollab = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) {
      onRequireSignIn();
      return;
    }
    if (collabMessage.trim().length < VALIDATION_LIMITS.COLLAB_MSG_MIN) {
      setErrorMessage(d.errCollabMin);
      return;
    }
    setSubmitting(true);
    setErrorMessage(null);
    try {
      await createCollabRequest({
        app,
        requester: currentUser,
        message: collabMessage,
      });
      setCollabMessage('');
      setCollabOpen(false);
      setStatusMessage(interpolate(d.msgCollabSent, { owner: app.ownerName }));
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : d.errCollabFailed);
    } finally {
      setSubmitting(false);
    }
  };

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) {
      onRequireSignIn();
      return;
    }
    if (!commentBody.trim()) return;
    setSubmitting(true);
    try {
      await addAppComment({
        appId: app.id,
        author: currentUser,
        body: commentBody,
      });
      setCommentBody('');
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : d.errCommentFailed);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="divide-y divide-[#242D3A]">
      {/* Header Bar */}
      <div className="p-4 flex items-center justify-between gap-4 bg-[#11161D]">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-300 hover:text-emerald-400 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{d.backToFeed}</span>
        </button>
        <a
          href={app.playOptInUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-emerald-400 text-slate-950 rounded-lg hover:bg-emerald-300 transition-colors whitespace-nowrap"
        >
          <ExternalLink className="w-3.5 h-3.5" />
          <span>{d.openPlayOptIn}</span>
        </a>
      </div>

      {/* App Overview & Video */}
      <div className="p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-[#E6EDF3]">{app.title}</h2>
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400 mt-1">
              <span className="font-mono text-slate-300">{app.packageName}</span>
              <span>·</span>
              <span>{translateCategory(app.category, lang)}</span>
              <span>·</span>
              <span>{d.developerPrefix} {app.ownerName} (@{app.ownerHandle})</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {ownerProfile && currentUser && !isOwner && (
              <button
                type="button"
                onClick={() => onStartDirectChat(ownerProfile)}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium bg-[#161C24] border border-[#242D3A] text-slate-200 rounded-lg hover:border-emerald-500/50"
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span>{d.messageDeveloper}</span>
              </button>
            )}
            {!isOwner && (
              <button
                type="button"
                onClick={() => {
                  if (!currentUser) {
                    onRequireSignIn();
                    return;
                  }
                  setCollabOpen((prev) => !prev);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium bg-[#161C24] border border-[#242D3A] text-sky-300 rounded-lg hover:border-sky-400"
              >
                <Handshake className="w-3.5 h-3.5" />
                <span>{d.requestApkCollab}</span>
              </button>
            )}
            {!isOwner && !myTesterRecord && (
              <button
                type="button"
                onClick={handleJoin}
                disabled={submitting}
                className="px-4 py-2 text-xs font-semibold bg-emerald-400 text-slate-950 rounded-lg hover:bg-emerald-300"
              >
                {d.joinAsTester}
              </button>
            )}
          </div>
        </div>

        {app.githubRepoFullName && (
          <div className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-lg bg-[#11161D] border border-[#242D3A] text-xs">
            <div className="flex items-center gap-2 text-slate-300">
              <FolderGit2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>{d.githubRepoLabel}</span>
              <a
                href={app.githubRepoUrl || `https://github.com/${app.githubRepoFullName}`}
                target="_blank"
                rel="noopener noreferrer"
                className="font-mono text-emerald-400 hover:underline"
              >
                {app.githubRepoFullName}
              </a>
              {app.apkCollabOpen && (
                <span className="text-sky-300">{d.openForApkCollab}</span>
              )}
            </div>
            <button
              type="button"
              onClick={() => onOpenGithubCollab(app.id)}
              className="text-emerald-300 hover:underline font-medium"
            >
              {d.openInGithubWorkspace}
            </button>
          </div>
        )}

        {collabOpen && !isOwner && (
          <form
            onSubmit={handleRequestApkCollab}
            className="p-4 rounded-xl bg-[#11161D] border border-sky-500/40 space-y-3 text-xs"
          >
            <div className="font-semibold text-[#E6EDF3]">
              {interpolate(d.collabFormTitle, { title: app.title })}
            </div>
            <textarea
              value={collabMessage}
              onChange={(e) => setCollabMessage(e.target.value)}
              rows={2}
              maxLength={VALIDATION_LIMITS.COLLAB_MSG_MAX}
              placeholder={d.collabPlaceholder}
              className="w-full px-3 py-2 bg-[#0B0F14] border border-[#242D3A] rounded-lg text-[#E6EDF3]"
            />
            <div className="flex items-center gap-2">
              <button
                type="submit"
                disabled={submitting}
                className="px-3.5 py-1.5 font-semibold bg-emerald-400 text-slate-950 rounded-lg hover:bg-emerald-300"
              >
                {d.sendRequest}
              </button>
              <button
                type="button"
                onClick={() => setCollabOpen(false)}
                className="px-3 py-1.5 text-slate-400 hover:text-slate-200"
              >
                {messages.common.cancel}
              </button>
            </div>
          </form>
        )}

        <p className="text-sm text-slate-300 leading-relaxed whitespace-pre-line">{app.description}</p>

        {app.videoUrl && (
          <div className="rounded-xl overflow-hidden border border-[#242D3A] bg-black">
            <video src={app.videoUrl} controls className="w-full max-h-96 object-contain" />
          </div>
        )}

        {statusMessage && (
          <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-xs text-emerald-300">
            {statusMessage}
          </div>
        )}
        {errorMessage && (
          <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-xs text-rose-300">
            {errorMessage}
          </div>
        )}
      </div>

      {/* Tester Assignment & Cohort Management */}
      <div className="p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-emerald-400" />
            <h3 className="text-base font-semibold text-[#E6EDF3]">
              {interpolate(d.cohortHeading, {
                count: testers.length > 0 ? Math.max(testers.length, app.testersCount) : app.testersCount,
                target: app.targetTesters || 14,
              })}
            </h3>
          </div>

          {isOwner && (
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleAutoAssign}
                disabled={submitting}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-[#161C24] border border-emerald-500/40 text-emerald-300 rounded-lg hover:bg-emerald-500/10"
              >
                <Wand2 className="w-3.5 h-3.5" />
                <span>{interpolate(d.autoAssign, { count: assignmentPlan.allSelected.length })}</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  onRequestEmailNotify(
                    interpolate(d.emailSubjectTemplate, { title: app.title, pkg: app.packageName }),
                    interpolate(d.emailBodyTemplate, {
                      title: app.title,
                      url: app.playOptInUrl,
                      focus: app.testingFocus || '-',
                    })
                  )
                }
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-[#161C24] border border-[#242D3A] text-slate-200 rounded-lg hover:border-slate-500"
              >
                <Mail className="w-3.5 h-3.5" />
                <span>{d.sendKickoffGmail}</span>
              </button>
            </div>
          )}
        </div>

        <TesterProgressGauge
          testersCount={app.testersCount}
          targetTesters={app.targetTesters}
          testers={testers}
        />

        {!currentUser ? (
          <p className="text-xs text-slate-400">{d.signInForCohorts}</p>
        ) : testers.length === 0 ? (
          <p className="text-xs text-slate-400">{d.noTestersYet}</p>
        ) : (
          <div className="overflow-x-auto border border-[#242D3A] rounded-lg">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#11161D] text-slate-400 border-b border-[#242D3A]">
                <tr>
                  <th className="py-2.5 px-3 font-medium">{d.colTester}</th>
                  <th className="py-2.5 px-3 font-medium">{d.colGroup}</th>
                  <th className="py-2.5 px-3 font-medium">{d.colStatus}</th>
                  <th className="py-2.5 px-3 font-medium text-right">{d.colActiveDays}</th>
                  <th className="py-2.5 px-3 font-medium text-right">{d.colAction}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#242D3A]">
                {testers.map((t) => (
                  <tr key={t.id} className="hover:bg-[#11161D]/60">
                    <td className="py-2.5 px-3 font-medium text-[#E6EDF3]">
                      {t.displayName} <span className="text-slate-400 font-normal">@{t.handle}</span>
                    </td>
                    <td className="py-2.5 px-3 text-slate-300">{t.groupName || d.defaultGroup}</td>
                    <td className="py-2.5 px-3 text-emerald-400">{t.status}</td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-200">
                      {t.daysCompleted} / 14
                    </td>
                    <td className="py-2.5 px-3 text-right space-x-2">
                      {isOwner && t.status === 'pending' && (
                        <button
                          type="button"
                          onClick={() => handleApproveTester(t)}
                          className="text-emerald-400 hover:underline font-medium"
                        >
                          {d.approveTester}
                        </button>
                      )}
                      {(t.userId === currentUser.uid || isOwner) &&
                        ['approved', 'active'].includes(t.status) && (
                          <button
                            type="button"
                            onClick={() => handleLogActiveDay(t)}
                            className="text-sky-400 hover:underline font-medium"
                          >
                            {d.logDay}
                          </button>
                        )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Approved-Tester Reviews */}
      <div className="p-5 space-y-4">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          <h3 className="text-base font-semibold text-[#E6EDF3]">
            {interpolate(d.reviewsHeading, { count: reviews.length })}
          </h3>
        </div>

        {canWriteReview ? (
          <form
            onSubmit={handleSubmitReview}
            className="bg-[#11161D] border border-[#242D3A] rounded-xl p-4 space-y-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs font-medium text-emerald-300">
                {d.approvedPrompt}
              </span>
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    aria-label={interpolate(d.starsAria, { count: star })}
                    className={`p-1 ${star <= rating ? 'text-amber-400' : 'text-slate-600'}`}
                  >
                    <Star className="w-4 h-4 fill-current" />
                  </button>
                ))}
              </div>
            </div>
            <input
              type="text"
              value={deviceInfo}
              onChange={(e) => setDeviceInfo(e.target.value)}
              placeholder={d.devicePlaceholder}
              maxLength={100}
              className="w-full px-3 py-2 text-sm bg-[#0B0F14] border border-[#242D3A] rounded-lg text-[#E6EDF3] focus:outline-none focus:border-emerald-400"
            />
            <textarea
              value={feedback}
              onChange={(e) => setFeedback(e.target.value)}
              placeholder={d.feedbackPlaceholder}
              rows={3}
              maxLength={VALIDATION_LIMITS.REVIEW_FEEDBACK_MAX}
              required
              className="w-full px-3 py-2 text-sm bg-[#0B0F14] border border-[#242D3A] rounded-lg text-[#E6EDF3] focus:outline-none focus:border-emerald-400"
            />
            <input
              type="text"
              value={bugReport}
              onChange={(e) => setBugReport(e.target.value)}
              placeholder={d.bugPlaceholder}
              maxLength={VALIDATION_LIMITS.BUG_REPORT_MAX}
              className="w-full px-3 py-2 text-sm bg-[#0B0F14] border border-[#242D3A] rounded-lg text-[#E6EDF3] focus:outline-none focus:border-emerald-400"
            />
            <div className="p-3 rounded-lg bg-[#0B0F14] border border-[#242D3A] text-xs space-y-1">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-slate-300 font-medium">
                  {d.liveQualityTitle}
                </span>
                <span className="font-mono tabular-nums text-amber-300 font-semibold">
                  {liveQuality.qualityScore}/100 · +{liveQuality.qualityPointsAwarded} QP · +{liveQuality.bonusXp} XP
                </span>
              </div>
              <div className="text-slate-400">
                {liveQuality.breakdown.join(' · ')}
              </div>
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="px-4 py-2 text-xs font-semibold bg-emerald-400 text-slate-950 rounded-lg hover:bg-emerald-300"
            >
              {d.publishReview}
            </button>
          </form>
        ) : (
          <div className="p-3 rounded-lg bg-[#11161D] border border-[#242D3A] text-xs text-slate-400 flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-slate-500 shrink-0" />
            <span>{d.onlyApprovedNote}</span>
          </div>
        )}

        <div className="space-y-3">
          {reviews.length === 0 ? (
            <p className="text-xs text-slate-400">{d.noReviewsYet}</p>
          ) : (
            reviews.map((rev) => (
              <div
                key={rev.id}
                className="bg-[#11161D] border border-[#242D3A] rounded-lg p-4 space-y-2"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-[#E6EDF3]">
                    {rev.reviewerName}
                    {rev.deviceInfo && (
                      <span className="text-slate-400 font-normal"> · {rev.deviceInfo}</span>
                    )}
                  </span>
                  <div className="flex items-center gap-2 font-mono">
                    {typeof rev.qualityPoints === 'number' && (
                      <span className="text-emerald-400">+{rev.qualityPoints} QP</span>
                    )}
                    <span className="text-amber-400">{rev.rating} / 5 ★</span>
                  </div>
                </div>
                <p className="text-sm text-slate-300">{rev.feedback}</p>
                {rev.bugReport && (
                  <p className="text-xs text-rose-300 bg-rose-500/10 border border-rose-500/20 rounded px-2.5 py-1.5">
                    {d.bugReportPrefix} {rev.bugReport}
                  </p>
                )}
              </div>
            ))
          )}
        </div>
      </div>

      {/* Public Discussion Comments */}
      <div className="p-5 space-y-4">
        <h3 className="text-base font-semibold text-[#E6EDF3]">
          {interpolate(d.commentsHeading, { count: comments.length })}
        </h3>
        <form onSubmit={handleAddComment} className="flex gap-2">
          <input
            type="text"
            value={commentBody}
            onChange={(e) => setCommentBody(e.target.value)}
            placeholder={d.commentPlaceholder}
            maxLength={VALIDATION_LIMITS.COMMENT_MAX}
            className="flex-1 px-3 py-2 text-sm bg-[#11161D] border border-[#242D3A] rounded-lg text-[#E6EDF3] focus:outline-none focus:border-emerald-400"
          />
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-emerald-400 text-slate-950 rounded-lg hover:bg-emerald-300 whitespace-nowrap"
          >
            <Send className="w-3.5 h-3.5" />
            <span>{messages.common.send}</span>
          </button>
        </form>

        <div className="space-y-2.5">
          {comments.map((c) => (
            <div key={c.id} className="text-sm border-b border-[#242D3A]/60 pb-2.5">
              <div className="text-xs text-slate-400">
                <span className="font-semibold text-[#E6EDF3]">{c.authorName}</span> @{c.authorHandle}
              </div>
              <p className="text-slate-300 mt-0.5">{c.body}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
