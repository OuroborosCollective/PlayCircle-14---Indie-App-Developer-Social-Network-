import React, { useState } from 'react';
import {
  ArrowBigUp,
  CheckCircle2,
  ExternalLink,
  MessageSquare,
  Share2,
  UserPlus,
  Video,
} from 'lucide-react';
import type { IndieApp, UserPublicProfile } from '../types/domain';
import { useI18n } from '../i18n/I18nContext';
import { translateCategory } from '../i18n/catalogI18n';

interface AppCardProps {
  app: IndieApp;
  currentUser: UserPublicProfile | null;
  onOpenDetail: (app: IndieApp) => void;
  onUpvote: (appId: string) => Promise<void>;
  onJoinTest: (app: IndieApp) => Promise<void>;
  onShareSocial: (app: IndieApp, network: 'twitter' | 'linkedin') => void;
}

export function AppCard({
  app,
  currentUser,
  onOpenDetail,
  onUpvote,
  onJoinTest,
  onShareSocial,
}: AppCardProps) {
  const { lang, messages, format } = useI18n();
  const [busyAction, setBusyAction] = useState<'upvote' | 'join' | null>(null);
  const progressPct = Math.min(100, Math.round((app.testersCount / (app.targetTesters || 14)) * 100));
  const isOwner = currentUser?.uid === app.ownerId;

  const statusLabels: Record<IndieApp['status'], string> = {
    recruiting: messages.card.statusRecruiting,
    active_14d: messages.card.statusActive14d,
    completed: messages.card.statusCompleted,
    archived: messages.card.statusArchived,
  };

  const handleUpvote = async () => {
    setBusyAction('upvote');
    try {
      await onUpvote(app.id);
    } finally {
      setBusyAction(null);
    }
  };

  const handleJoin = async () => {
    setBusyAction('join');
    try {
      await onJoinTest(app);
    } finally {
      setBusyAction(null);
    }
  };

  return (
    <article className="border-b border-[#242D3A] p-5 hover:bg-[#11161D]/70 transition-colors">
      <div className="flex items-start gap-3.5">
        <div className="w-10 h-10 rounded-full bg-[#1C2430] border border-[#2D3748] flex items-center justify-center text-sm font-semibold text-emerald-400 shrink-0">
          {app.ownerName.slice(0, 2).toUpperCase()}
        </div>

        <div className="flex-1 min-w-0 space-y-2.5">
          {/* Clean unboxed metadata row */}
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-400">
            <span className="text-sm font-semibold text-[#E6EDF3]">{app.ownerName}</span>
            <span>@{app.ownerHandle}</span>
            <span aria-hidden="true">·</span>
            <span>{translateCategory(app.category, lang)}</span>
            <span aria-hidden="true">·</span>
            <span className="text-emerald-400">{statusLabels[app.status]}</span>
          </div>

          {/* Primary App Title & Package ID */}
          <div>
            <button
              type="button"
              onClick={() => onOpenDetail(app)}
              className="text-left text-base font-semibold text-[#E6EDF3] hover:text-emerald-400 transition-colors"
            >
              {app.title}
            </button>
            <div className="text-xs font-mono text-slate-400 mt-0.5">{app.packageName}</div>
          </div>

          <p className="text-sm text-slate-300 leading-relaxed whitespace-pre-line">
            {app.description}
          </p>

          {app.testingFocus && (
            <div className="text-xs text-slate-400">
              <span className="text-slate-300 font-medium">{messages.card.testingFocus}</span> {app.testingFocus}
            </div>
          )}

          {app.githubRepoFullName && (
            <div className="text-xs text-slate-400 flex flex-wrap items-center gap-2">
              <span className="text-slate-300 font-medium">GitHub:</span>
              <a
                href={app.githubRepoUrl || `https://github.com/${app.githubRepoFullName}`}
                target="_blank"
                rel="noopener noreferrer"
                className="font-mono text-emerald-400 hover:underline"
              >
                {app.githubRepoFullName}
              </a>
              {app.apkCollabOpen && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-sky-300">{messages.card.apkCollabOpen}</span>
                </>
              )}
            </div>
          )}

          {app.videoUrl && (
            <div className="rounded-lg overflow-hidden border border-[#242D3A] bg-[#0B0F14]">
              <video
                src={app.videoUrl}
                controls
                preload="metadata"
                className="w-full max-h-72 object-contain bg-black"
              />
              <div className="px-3 py-1.5 flex items-center gap-2 text-xs text-slate-400 border-t border-[#242D3A]">
                <Video className="w-3.5 h-3.5 text-emerald-400" />
                <span>{messages.card.previewVideo}</span>
              </div>
            </div>
          )}

          {/* 14-Tester Progress Bar */}
          <div className="bg-[#0B0F14] border border-[#242D3A] rounded-lg p-3 space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-300 font-medium">{messages.card.progressLabel}</span>
              <span className="font-mono tabular-nums text-emerald-400">
                {format(messages.card.progressTesters, {
                  count: app.testersCount,
                  target: app.targetTesters || 14,
                  pct: progressPct,
                })}
              </span>
            </div>
            <div className="h-1.5 w-full bg-[#1C2430] rounded-full overflow-hidden">
              <div
                className="h-full bg-emerald-400 transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>

          {/* Action Row */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleUpvote}
                disabled={busyAction === 'upvote'}
                aria-label={format(messages.card.upvoteAria, { title: app.title })}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-300 bg-[#161C24] border border-[#242D3A] rounded-lg hover:border-emerald-500/60 hover:text-emerald-300 transition-colors whitespace-nowrap shrink-0 tabular-nums"
              >
                <ArrowBigUp className="w-4 h-4" />
                <span>{app.qualityScore}</span>
              </button>

              <button
                type="button"
                onClick={() => onOpenDetail(app)}
                aria-label={format(messages.card.commentsAria, { title: app.title })}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-300 bg-[#161C24] border border-[#242D3A] rounded-lg hover:border-slate-500 transition-colors whitespace-nowrap shrink-0 tabular-nums"
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span>{format(messages.card.discussionCount, { count: app.commentsCount })}</span>
              </button>

              <button
                type="button"
                onClick={() => onShareSocial(app, 'twitter')}
                aria-label={format(messages.card.shareXAria, { title: app.title })}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs text-slate-400 hover:text-[#E6EDF3] bg-[#161C24] border border-[#242D3A] rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                <Share2 className="w-3.5 h-3.5" />
                <span>X</span>
              </button>

              <button
                type="button"
                onClick={() => onShareSocial(app, 'linkedin')}
                aria-label={format(messages.card.shareLinkedInAria, { title: app.title })}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs text-slate-400 hover:text-[#E6EDF3] bg-[#161C24] border border-[#242D3A] rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>LinkedIn</span>
              </button>
            </div>

            <div className="flex items-center gap-2">
              {!isOwner && (
                <button
                  type="button"
                  onClick={handleJoin}
                  disabled={busyAction === 'join'}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-slate-950 bg-emerald-400 rounded-lg hover:bg-emerald-300 transition-colors whitespace-nowrap shrink-0"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>{busyAction === 'join' ? messages.card.joining : messages.card.joinTest}</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => onOpenDetail(app)}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium text-emerald-300 bg-[#161C24] border border-emerald-500/40 rounded-lg hover:bg-emerald-500/10 transition-colors whitespace-nowrap shrink-0"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>{messages.card.testCockpit}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
