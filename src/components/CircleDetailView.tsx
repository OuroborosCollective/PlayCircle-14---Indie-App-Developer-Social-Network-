import React, { useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  ExternalLink,
  Hash,
  MessageSquare,
  Send,
  Smartphone,
} from 'lucide-react';
import {
  VALIDATION_LIMITS,
  type CircleComment,
  type CirclePost,
  type CircleVoteType,
  type UserPublicProfile,
} from '../types/domain';
import { addCircleComment, subscribeCircleComments } from '../services/firestoreData';
import { normalizeSafeUrl } from '../utils/circleHelpers';
import { GoogleSignInButton } from './GoogleSignInButton';
import { useI18n } from '../i18n/I18nContext';

interface CircleDetailViewProps {
  circle: CirclePost;
  currentUser: UserPublicProfile | null;
  currentVote?: CircleVoteType | null;
  onBack: () => void;
  onVote: (circleId: string, vote: CircleVoteType) => Promise<void>;
  onOpenApp: (appId: string) => void;
  onSelectHashtagAndBack: (tag: string) => void;
  onRequireSignIn: () => void;
}

export function CircleDetailView({
  circle,
  currentUser,
  currentVote = null,
  onBack,
  onVote,
  onOpenApp,
  onSelectHashtagAndBack,
  onRequireSignIn,
}: CircleDetailViewProps) {
  const { lang, messages, format } = useI18n();
  const cMsg = messages.circles;
  const [comments, setComments] = useState<CircleComment[]>([]);
  const [commentBody, setCommentBody] = useState('');
  const [sendingComment, setSendingComment] = useState(false);
  const [busyVote, setBusyVote] = useState<CircleVoteType | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    return subscribeCircleComments(circle.id, setComments);
  }, [circle.id]);

  const safeImageUrl = normalizeSafeUrl(circle.imageUrl, { allowRelativeUploads: true });
  const safeVideoUrl = normalizeSafeUrl(circle.videoUrl, { allowRelativeUploads: true });
  const safeLinkUrl = normalizeSafeUrl(circle.linkUrl);
  const safeAvatarUrl = normalizeSafeUrl(circle.authorPhotoURL);

  const formattedDate = circle.createdAt
    ? new Intl.DateTimeFormat(lang, {
        dateStyle: 'long',
        timeStyle: 'short',
      }).format(new Date(circle.createdAt))
    : '';

  const handleVote = async (vote: CircleVoteType) => {
    if (!currentUser) {
      onRequireSignIn();
      return;
    }
    setErrorMsg(null);
    setBusyVote(vote);
    try {
      await onVote(circle.id, vote);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : cMsg.errVoteFailed);
    } finally {
      setBusyVote(null);
    }
  };

  const handleSubmitComment = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (!currentUser) {
      onRequireSignIn();
      return;
    }
    if (commentBody.trim().length < VALIDATION_LIMITS.CIRCLE_COMMENT_MIN) {
      setErrorMsg(cMsg.errCommentMin);
      return;
    }
    setSendingComment(true);
    try {
      await addCircleComment({
        circleId: circle.id,
        author: currentUser,
        body: commentBody,
      });
      setCommentBody('');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : cMsg.errCommentFailed);
    } finally {
      setSendingComment(false);
    }
  };

  return (
    <div className="divide-y divide-[#242D3A]">
      {/* Sticky Top Back Bar */}
      <div className="p-4 flex items-center justify-between gap-3 bg-[#0B0F14]/95 sticky top-0 z-20">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-[#E6EDF3] bg-[#161C24] border border-[#242D3A] rounded-lg hover:border-emerald-400 transition-colors"
        >
          <ArrowLeft className="w-4 h-4 text-emerald-400" />
          <span>{cMsg.backToMainBtn}</span>
        </button>

        <span className="text-xs font-medium text-slate-400">{cMsg.detailHeading}</span>
      </div>

      {/* Main Circle Content */}
      <article className="p-5 sm:p-6 space-y-4">
        <div className="flex items-center gap-3">
          {safeAvatarUrl ? (
            <img
              src={safeAvatarUrl}
              alt={circle.authorName}
              referrerPolicy="no-referrer"
              className="w-12 h-12 rounded-full border border-[#2D3748] object-cover shrink-0"
            />
          ) : (
            <div className="w-12 h-12 rounded-full bg-[#1C2430] border border-[#2D3748] flex items-center justify-center text-base font-semibold text-emerald-400 shrink-0">
              {circle.authorName.slice(0, 2).toUpperCase()}
            </div>
          )}

          <div>
            <h1 className="text-base font-bold text-[#E6EDF3]">{circle.authorName}</h1>
            <div className="text-xs text-slate-400 flex flex-wrap items-center gap-2">
              <span>@{circle.authorHandle}</span>
              {formattedDate && (
                <>
                  <span aria-hidden="true">·</span>
                  <time dateTime={circle.createdAt}>{formattedDate}</time>
                </>
              )}
            </div>
          </div>
        </div>

        <p className="text-base text-[#E6EDF3] leading-relaxed whitespace-pre-line">
          {circle.body}
        </p>

        {circle.hashtags && circle.hashtags.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            {circle.hashtags.map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => onSelectHashtagAndBack(tag)}
                className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-md bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 hover:bg-emerald-500/20"
              >
                <Hash className="w-3.5 h-3.5" />
                <span>{tag.replace(/^#+/, '')}</span>
              </button>
            ))}
          </div>
        )}

        {safeImageUrl && (
          <div className="rounded-xl overflow-hidden border border-[#242D3A] bg-[#0B0F14]">
            <img
              src={safeImageUrl}
              alt={circle.body.slice(0, 100)}
              referrerPolicy="no-referrer"
              className="w-full max-h-[520px] object-contain bg-black/40"
            />
          </div>
        )}

        {safeVideoUrl && (
          <div className="rounded-xl overflow-hidden border border-[#242D3A] bg-[#0B0F14]">
            <video
              src={safeVideoUrl}
              controls
              preload="metadata"
              className="w-full max-h-[520px] object-contain bg-black/40"
            />
          </div>
        )}

        {safeLinkUrl && (
          <a
            href={safeLinkUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-[#11161D] border border-[#242D3A] hover:border-sky-400/60 text-xs text-sky-300 transition-colors"
          >
            <div className="min-w-0">
              <div className="text-[11px] uppercase tracking-wider text-slate-400 mb-0.5">
                {cMsg.openLinkBtn}
              </div>
              <div className="font-mono truncate">{safeLinkUrl}</div>
            </div>
            <ExternalLink className="w-4 h-4 shrink-0" />
          </a>
        )}

        {circle.linkedAppId && circle.linkedAppTitle && (
          <div className="p-4 rounded-xl bg-[#11161D] border border-[#242D3A] flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-lg bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center shrink-0">
                <Smartphone className="w-5 h-5 text-emerald-400" />
              </div>
              <div className="min-w-0">
                <div className="text-[11px] text-slate-400">{cMsg.linkedAppLabel}</div>
                <div className="text-sm font-semibold text-[#E6EDF3] truncate">
                  {circle.linkedAppTitle}
                </div>
                {circle.linkedAppPackage && (
                  <div className="text-xs font-mono text-slate-400 truncate">
                    {circle.linkedAppPackage}
                  </div>
                )}
              </div>
            </div>
            <button
              type="button"
              onClick={() => onOpenApp(circle.linkedAppId!)}
              className="px-3.5 py-2 text-xs font-semibold bg-emerald-400 text-slate-950 rounded-lg hover:bg-emerald-300 transition-colors whitespace-nowrap"
            >
              {cMsg.openAppTestBtn}
            </button>
          </div>
        )}

        {/* ARE-UP / ARE-Down Controls */}
        <div className="flex flex-wrap items-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => handleVote('up')}
            disabled={busyVote !== null}
            aria-pressed={currentVote === 'up'}
            className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg border transition-colors tabular-nums ${
              currentVote === 'up'
                ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300'
                : 'bg-[#161C24] border-[#242D3A] text-slate-200 hover:border-emerald-500/60 hover:text-emerald-300'
            }`}
          >
            <ArrowUp className="w-4 h-4 text-emerald-400" />
            <span>{cMsg.areUpLabel}</span>
            <span>{circle.areUpCount}</span>
          </button>

          <button
            type="button"
            onClick={() => handleVote('down')}
            disabled={busyVote !== null}
            aria-pressed={currentVote === 'down'}
            className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg border transition-colors tabular-nums ${
              currentVote === 'down'
                ? 'bg-rose-500/20 border-rose-400 text-rose-300'
                : 'bg-[#161C24] border-[#242D3A] text-slate-200 hover:border-rose-500/60 hover:text-rose-300'
            }`}
          >
            <ArrowDown className="w-4 h-4 text-rose-400" />
            <span>{cMsg.areDownLabel}</span>
            <span>{circle.areDownCount}</span>
          </button>

          <span className="inline-flex items-center gap-1.5 text-xs text-slate-400 ml-auto tabular-nums">
            <MessageSquare className="w-4 h-4" />
            <span>{format(cMsg.commentsLabel, { count: comments.length || circle.commentsCount })}</span>
          </span>
        </div>

        {errorMsg && (
          <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-xs text-rose-300">
            {errorMsg}
          </div>
        )}
      </article>

      {/* Comments Section */}
      <section className="p-5 sm:p-6 space-y-4">
        <h2 className="text-sm font-semibold text-[#E6EDF3]">
          {format(cMsg.commentsHeading, { count: comments.length })}
        </h2>

        {currentUser ? (
          <form onSubmit={handleSubmitComment} className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              value={commentBody}
              onChange={(e) => setCommentBody(e.target.value)}
              placeholder={cMsg.commentPlaceholder}
              maxLength={VALIDATION_LIMITS.CIRCLE_COMMENT_MAX}
              className="flex-1 px-3 py-2 text-sm bg-[#11161D] border border-[#242D3A] rounded-lg text-[#E6EDF3] focus:outline-none focus:border-emerald-400"
            />
            <button
              type="submit"
              disabled={sendingComment}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-semibold bg-emerald-400 text-slate-950 rounded-lg hover:bg-emerald-300 disabled:opacity-50 whitespace-nowrap"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{cMsg.commentSubmitBtn}</span>
            </button>
          </form>
        ) : (
          <div className="p-4 rounded-xl bg-[#11161D] border border-[#242D3A] flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-slate-300">{cMsg.signInToComment}</p>
            <GoogleSignInButton onClick={onRequireSignIn} />
          </div>
        )}

        {comments.length === 0 ? (
          <p className="text-xs text-slate-400">{cMsg.noCommentsYet}</p>
        ) : (
          <div className="space-y-3">
            {comments.map((cm) => {
              const cmDate = cm.createdAt
                ? new Intl.DateTimeFormat(lang, {
                    dateStyle: 'medium',
                    timeStyle: 'short',
                  }).format(new Date(cm.createdAt))
                : '';
              return (
                <div
                  key={cm.id}
                  className="p-3.5 rounded-xl bg-[#11161D] border border-[#242D3A] space-y-1.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
                    <div>
                      <span className="font-semibold text-[#E6EDF3]">{cm.authorName}</span>{' '}
                      <span>@{cm.authorHandle}</span>
                    </div>
                    {cmDate && <time dateTime={cm.createdAt}>{cmDate}</time>}
                  </div>
                  <p className="text-sm text-slate-200 whitespace-pre-line">{cm.body}</p>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
