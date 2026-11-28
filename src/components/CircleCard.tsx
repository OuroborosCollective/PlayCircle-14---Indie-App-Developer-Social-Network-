import React, { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ExternalLink,
  Hash,
  MessageSquare,
  Smartphone,
} from 'lucide-react';
import type { CirclePost, CircleVoteType } from '../types/domain';
import { normalizeSafeUrl } from '../utils/circleHelpers';
import { useI18n } from '../i18n/I18nContext';

interface CircleCardProps {
  circle: CirclePost;
  currentVote?: CircleVoteType | null;
  onOpenDetail: (circle: CirclePost) => void;
  onVote: (circleId: string, vote: CircleVoteType) => Promise<void>;
  onSelectHashtag: (tag: string) => void;
  onOpenApp: (appId: string) => void;
}

export function CircleCard({
  circle,
  currentVote = null,
  onOpenDetail,
  onVote,
  onSelectHashtag,
  onOpenApp,
}: CircleCardProps) {
  const { lang, messages, format } = useI18n();
  const cMsg = messages.circles;
  const [busyVote, setBusyVote] = useState<CircleVoteType | null>(null);

  const safeImageUrl = normalizeSafeUrl(circle.imageUrl, { allowRelativeUploads: true });
  const safeVideoUrl = normalizeSafeUrl(circle.videoUrl, { allowRelativeUploads: true });
  const safeLinkUrl = normalizeSafeUrl(circle.linkUrl);
  const safeAvatarUrl = normalizeSafeUrl(circle.authorPhotoURL);

  const formattedDate = circle.createdAt
    ? new Intl.DateTimeFormat(lang, {
        dateStyle: 'medium',
        timeStyle: 'short',
      }).format(new Date(circle.createdAt))
    : '';

  const handleVote = async (vote: CircleVoteType) => {
    setBusyVote(vote);
    try {
      await onVote(circle.id, vote);
    } finally {
      setBusyVote(null);
    }
  };

  return (
    <article className="border-b border-[#242D3A] p-4 sm:p-5 hover:bg-[#11161D]/70 transition-colors">
      <div className="flex items-start gap-3">
        {safeAvatarUrl ? (
          <img
            src={safeAvatarUrl}
            alt={circle.authorName}
            referrerPolicy="no-referrer"
            className="w-10 h-10 rounded-full border border-[#2D3748] object-cover shrink-0"
          />
        ) : (
          <div className="w-10 h-10 rounded-full bg-[#1C2430] border border-[#2D3748] flex items-center justify-center text-sm font-semibold text-emerald-400 shrink-0">
            {circle.authorName.slice(0, 2).toUpperCase()}
          </div>
        )}

        <div className="flex-1 min-w-0 space-y-2.5">
          {/* Author header & direct open link */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-400 min-w-0">
              <span className="text-sm font-semibold text-[#E6EDF3] truncate">
                {circle.authorName}
              </span>
              <span className="truncate">@{circle.authorHandle}</span>
              {formattedDate && (
                <>
                  <span aria-hidden="true">·</span>
                  <time dateTime={circle.createdAt} className="text-slate-500">
                    {formattedDate}
                  </time>
                </>
              )}
            </div>

            <button
              type="button"
              onClick={() => onOpenDetail(circle)}
              className="text-xs font-medium text-emerald-400 hover:text-emerald-300 hover:underline whitespace-nowrap shrink-0"
            >
              {cMsg.openDetailHint}
            </button>
          </div>

          {/* Clickable Circle Body opens detail view */}
          <button
            type="button"
            onClick={() => onOpenDetail(circle)}
            className="block w-full text-left text-sm text-slate-200 leading-relaxed whitespace-pre-line hover:text-[#E6EDF3] focus:outline-none focus-visible:ring-1 focus-visible:ring-emerald-400 rounded"
          >
            {circle.body}
          </button>

          {/* Optional Hashtags */}
          {circle.hashtags && circle.hashtags.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5">
              {circle.hashtags.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => onSelectHashtag(tag)}
                  className="inline-flex items-center gap-0.5 px-2 py-0.5 text-xs font-medium rounded-md bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 hover:bg-emerald-500/20 transition-colors"
                >
                  <Hash className="w-3 h-3" />
                  <span>{tag.replace(/^#+/, '')}</span>
                </button>
              ))}
            </div>
          )}

          {/* Optional Image */}
          {safeImageUrl && (
            <button
              type="button"
              onClick={() => onOpenDetail(circle)}
              className="block w-full text-left rounded-lg overflow-hidden border border-[#242D3A] bg-[#0B0F14] focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
            >
              <img
                src={safeImageUrl}
                alt={circle.body.slice(0, 80)}
                referrerPolicy="no-referrer"
                loading="lazy"
                className="w-full max-h-80 object-cover"
              />
            </button>
          )}

          {/* Optional Video */}
          {safeVideoUrl && (
            <div className="rounded-lg overflow-hidden border border-[#242D3A] bg-[#0B0F14]">
              <video
                src={safeVideoUrl}
                controls
                preload="metadata"
                className="w-full max-h-80 object-cover"
              />
            </div>
          )}

          {/* Optional External Link */}
          {safeLinkUrl && (
            <a
              href={safeLinkUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-[#0B0F14] border border-[#242D3A] hover:border-sky-400/50 text-xs text-sky-300 transition-colors"
            >
              <span className="truncate font-mono">{safeLinkUrl}</span>
              <ExternalLink className="w-3.5 h-3.5 shrink-0" />
            </a>
          )}

          {/* Optional Linked App */}
          {circle.linkedAppId && circle.linkedAppTitle && (
            <button
              type="button"
              onClick={() => onOpenApp(circle.linkedAppId!)}
              className="w-full text-left px-3 py-2 rounded-lg bg-[#0B0F14] border border-[#242D3A] hover:border-emerald-400/50 flex items-center justify-between gap-2 text-xs transition-colors"
            >
              <div className="flex items-center gap-2 min-w-0">
                <Smartphone className="w-4 h-4 text-emerald-400 shrink-0" />
                <div className="min-w-0">
                  <div className="font-semibold text-[#E6EDF3] truncate">
                    {circle.linkedAppTitle}
                  </div>
                  {circle.linkedAppPackage && (
                    <div className="font-mono text-[11px] text-slate-400 truncate">
                      {circle.linkedAppPackage}
                    </div>
                  )}
                </div>
              </div>
              <span className="text-emerald-400 font-medium whitespace-nowrap shrink-0">
                {cMsg.openAppTestBtn}
              </span>
            </button>
          )}

          {/* ARE-UP / ARE-Down + Comments Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => handleVote('up')}
                disabled={busyVote !== null}
                aria-pressed={currentVote === 'up'}
                aria-label={format(cMsg.areUpAria, { author: circle.authorName })}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 tabular-nums ${
                  currentVote === 'up'
                    ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300'
                    : 'bg-[#161C24] border-[#242D3A] text-slate-300 hover:border-emerald-500/60 hover:text-emerald-300'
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
                aria-label={format(cMsg.areDownAria, { author: circle.authorName })}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 tabular-nums ${
                  currentVote === 'down'
                    ? 'bg-rose-500/20 border-rose-400 text-rose-300'
                    : 'bg-[#161C24] border-[#242D3A] text-slate-300 hover:border-rose-500/60 hover:text-rose-300'
                }`}
              >
                <ArrowDown className="w-4 h-4 text-rose-400" />
                <span>{cMsg.areDownLabel}</span>
                <span>{circle.areDownCount}</span>
              </button>

              <button
                type="button"
                onClick={() => onOpenDetail(circle)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-300 bg-[#161C24] border border-[#242D3A] rounded-lg hover:border-slate-500 transition-colors whitespace-nowrap shrink-0 tabular-nums"
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span>{format(cMsg.commentsLabel, { count: circle.commentsCount })}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
