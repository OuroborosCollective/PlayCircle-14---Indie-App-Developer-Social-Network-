import React, { useEffect, useState } from 'react';
import {
  CheckSquare,
  ClipboardList,
  ExternalLink,
  HardDrive,
  Mail,
  RefreshCw,
  Send,
  Users,
} from 'lucide-react';
import type { IndieApp, UserPublicProfile } from '../types/domain';
import { WORKSPACE_SCOPES, type WorkspaceScope } from '../services/firebase';
import {
  createGoogleTask,
  createTesterFeedbackForm,
  fetchFormResponses,
  listDefaultTasks,
  listDriveFiles,
  listGoogleContacts,
  listRecentGmailThreads,
  sendTestStartEmail,
  uploadBlobToDrive,
  type DriveFileSummary,
  type GoogleContactPerson,
  type GoogleTaskItem,
} from '../services/workspaceApi';
import { ConfirmModal } from './ConfirmModal';
import { GoogleSignInButton } from './GoogleSignInButton';
import { useI18n } from '../i18n/I18nContext';
import { interpolate } from '../i18n/types';

interface WorkspaceHubViewProps {
  currentUser: UserPublicProfile | null;
  apps: IndieApp[];
  onSignIn: () => void;
  onRequestWorkspaceAccess: (scopes: readonly WorkspaceScope[]) => Promise<string>;
  connecting?: boolean;
  prefillEmail?: { subject: string; body: string } | null;
}

type PendingConfirmAction = {
  title: string;
  description: string;
  details: string[];
  run: () => Promise<void>;
} | null;

export function WorkspaceHubView({
  currentUser,
  apps,
  onSignIn,
  onRequestWorkspaceAccess,
  connecting = false,
  prefillEmail,
}: WorkspaceHubViewProps) {
  const { messages } = useI18n();
  const w = messages.workspace;
  const [confirmAction, setConfirmAction] = useState<PendingConfirmAction>(null);
  const [busy, setBusy] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Gmail
  const [emailTo, setEmailTo] = useState('');
  const [emailSubject, setEmailSubject] = useState(prefillEmail?.subject || '');
  const [emailBody, setEmailBody] = useState(prefillEmail?.body || '');

  useEffect(() => {
    if (prefillEmail) {
      setEmailSubject(prefillEmail.subject);
      setEmailBody(prefillEmail.body);
    }
  }, [prefillEmail]);
  const [gmailThreads, setGmailThreads] = useState<
    { id: string; snippet?: string; subject?: string; from?: string }[]
  >([]);

  // Drive
  const [driveFiles, setDriveFiles] = useState<DriveFileSummary[]>([]);
  const [driveUploadFile, setDriveUploadFile] = useState<File | null>(null);

  // Tasks
  const [taskListId, setTaskListId] = useState('@default');
  const [tasks, setTasks] = useState<GoogleTaskItem[]>([]);
  const [newTaskTitle, setNewTaskTitle] = useState(w.defaultTaskTitle);
  const [taskTitleTouched, setTaskTitleTouched] = useState(false);

  useEffect(() => {
    if (!taskTitleTouched) {
      setNewTaskTitle(w.defaultTaskTitle);
    }
  }, [w.defaultTaskTitle, taskTitleTouched]);

  // Forms
  const [selectedAppId, setSelectedAppId] = useState(apps[0]?.id || '');
  const [createdForm, setCreatedForm] = useState<{ formId: string; responderUri: string } | null>(
    null
  );
  const [formResponsesCount, setFormResponsesCount] = useState<number | null>(null);

  // Contacts
  const [contacts, setContacts] = useState<GoogleContactPerson[]>([]);

  const executeSafely = async (fn: () => Promise<void>) => {
    setBusy(true);
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      await fn();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : w.errApiFailed);
    } finally {
      setBusy(false);
    }
  };

  if (!currentUser) {
    return (
      <div className="mx-auto max-w-2xl rounded-2xl border border-[#242D3A] bg-[#11161D]/70 px-5 py-8 text-center space-y-4 sm:px-8">
        <h2 className="text-xl font-semibold text-[#E6EDF3]">
          {w.introTitle}
        </h2>
        <p className="text-sm text-slate-300 max-w-lg mx-auto">
          {w.introSubtitle}
        </p>
        <div className="flex justify-center pt-2">
          <GoogleSignInButton
            onClick={onSignIn}
            disabled={connecting}
            label={messages.common.signInWithGoogle}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="p-5 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#242D3A] pb-4">
        <div>
          <h2 className="text-lg font-bold text-[#E6EDF3]">{w.hubTitle}</h2>
          <p className="text-xs text-slate-400">
            {interpolate(w.connectedSummary, {
              name: currentUser.displayName,
              handle: currentUser.handle,
            })}
          </p>
          <p className="mt-1 max-w-2xl text-xs leading-relaxed text-slate-400">
            {w.introSubtitle}
          </p>
        </div>
      </div>

      {statusMsg && (
        <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-xs text-emerald-300">
          {statusMsg}
        </div>
      )}
      {errorMsg && (
        <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-xs text-rose-300">
          {errorMsg}
        </div>
      )}

      {/* 1. Gmail Automated Test Notification */}
      <section className="bg-[#11161D] border border-[#242D3A] rounded-xl p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Mail className="w-4 h-4 text-emerald-400" />
            <h3 className="text-sm font-semibold text-[#E6EDF3]">
              {w.gmailTitle}
            </h3>
          </div>
          <button
            type="button"
            disabled={busy}
            onClick={() =>
              executeSafely(async () => {
                const accessToken = await onRequestWorkspaceAccess([WORKSPACE_SCOPES.gmailRead]);
                const res = await listRecentGmailThreads(accessToken);
                setGmailThreads(res.messages);
                setStatusMsg(interpolate(w.gmailLoadedMsg, { count: res.messages.length }));
              })
            }
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs bg-[#0B0F14] border border-[#242D3A] rounded-lg text-slate-300 hover:border-emerald-400"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>{w.checkInbox}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input
            type="email"
            value={emailTo}
            onChange={(e) => setEmailTo(e.target.value)}
            placeholder={w.emailToPlaceholder}
            className="px-3 py-2 text-xs bg-[#0B0F14] border border-[#242D3A] rounded-lg text-[#E6EDF3]"
          />
          <input
            type="text"
            value={emailSubject}
            onChange={(e) => setEmailSubject(e.target.value)}
            placeholder={w.emailSubjectPlaceholder}
            className="px-3 py-2 text-xs bg-[#0B0F14] border border-[#242D3A] rounded-lg text-[#E6EDF3]"
          />
        </div>
        <textarea
          value={emailBody}
          onChange={(e) => setEmailBody(e.target.value)}
          rows={3}
          placeholder={w.emailBodyPlaceholder}
          className="w-full px-3 py-2 text-xs bg-[#0B0F14] border border-[#242D3A] rounded-lg text-[#E6EDF3]"
        />
        <button
          type="button"
          disabled={busy || !emailTo.trim() || !emailSubject.trim() || !emailBody.trim()}
          onClick={() =>
            setConfirmAction({
              title: w.confirmEmailTitle,
              description: w.confirmEmailDesc,
              details: [`${w.detailTo} ${emailTo}`, `${w.detailSubject} ${emailSubject}`],
              run: async () => {
                const accessToken = await onRequestWorkspaceAccess([WORKSPACE_SCOPES.gmailSend]);
                const sent = await sendTestStartEmail({
                  accessToken,
                  toEmail: emailTo.trim(),
                  subject: emailSubject.trim(),
                  body: emailBody.trim(),
                });
                setStatusMsg(interpolate(w.gmailSentMsg, { id: sent.id }));
              },
            })
          }
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-emerald-400 text-slate-950 rounded-lg hover:bg-emerald-300 disabled:opacity-50"
        >
          <Send className="w-3.5 h-3.5" />
          <span>{w.sendEmailConfirmBtn}</span>
        </button>

        {gmailThreads.length > 0 && (
          <div className="space-y-1.5 pt-2 border-t border-[#242D3A]">
            {gmailThreads.map((m) => (
              <div key={m.id} className="text-xs text-slate-300 truncate">
                <span className="font-semibold text-[#E6EDF3]">{m.subject || w.noSubject}</span>{' '}
                · <span className="text-slate-400">{m.from}</span>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 2. Google Drive & Contacts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Drive */}
        <section className="bg-[#11161D] border border-[#242D3A] rounded-xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <HardDrive className="w-4 h-4 text-emerald-400" />
              <h3 className="text-sm font-semibold text-[#E6EDF3]">{w.driveTitle}</h3>
            </div>
            <button
              type="button"
              disabled={busy}
              onClick={() =>
                executeSafely(async () => {
                  const accessToken = await onRequestWorkspaceAccess([WORKSPACE_SCOPES.driveRead]);
                  const files = await listDriveFiles(accessToken);
                  setDriveFiles(files);
                  setStatusMsg(interpolate(w.driveLoadedMsg, { count: files.length }));
                })
              }
              className="px-3 py-1 text-xs bg-[#0B0F14] border border-[#242D3A] rounded-lg text-slate-300 hover:border-emerald-400"
            >
              {w.loadFiles}
            </button>
          </div>

          <div className="flex items-center gap-2">
            <input
              type="file"
              aria-label={w.driveFileAria}
              onChange={(e) => setDriveUploadFile(e.target.files?.[0] || null)}
              className="text-xs text-slate-300 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:bg-[#1C2430] file:text-slate-200"
            />
            <button
              type="button"
              disabled={busy || !driveUploadFile}
              onClick={() => {
                if (!driveUploadFile) return;
                setConfirmAction({
                  title: w.confirmDriveTitle,
                  description: w.confirmDriveDesc,
                  details: [
                    `${w.detailFile} ${driveUploadFile.name}`,
                    `${w.detailSize} ${driveUploadFile.size} Bytes`,
                  ],
                  run: async () => {
                    const accessToken = await onRequestWorkspaceAccess([WORKSPACE_SCOPES.driveFile]);
                    const uploaded = await uploadBlobToDrive({
                      accessToken,
                      fileName: driveUploadFile.name,
                      mimeType: driveUploadFile.type || 'application/octet-stream',
                      blob: driveUploadFile,
                    });
                    setDriveFiles((prev) => [uploaded, ...prev]);
                    setDriveUploadFile(null);
                    setStatusMsg(interpolate(w.driveUploadedMsg, { name: uploaded.name }));
                  },
                });
              }}
              className="px-3 py-1.5 text-xs font-semibold bg-emerald-400 text-slate-950 rounded-lg disabled:opacity-50 whitespace-nowrap"
            >
              {w.uploadButton}
            </button>
          </div>

          <div className="space-y-1.5 max-h-40 overflow-y-auto">
            {driveFiles.map((f) => (
              <div key={f.id} className="flex items-center justify-between text-xs py-1 border-b border-[#242D3A]/60">
                <span className="truncate text-slate-200">{f.name}</span>
                {f.webViewLink && (
                  <a
                    href={f.webViewLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-emerald-400 hover:underline shrink-0 ml-2"
                  >
                    {messages.common.open}
                  </a>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* Contacts */}
        <section className="bg-[#11161D] border border-[#242D3A] rounded-xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-emerald-400" />
              <h3 className="text-sm font-semibold text-[#E6EDF3]">{w.contactsTitle}</h3>
            </div>
            <button
              type="button"
              disabled={busy}
              onClick={() =>
                executeSafely(async () => {
                  const accessToken = await onRequestWorkspaceAccess([WORKSPACE_SCOPES.contactsRead]);
                  const list = await listGoogleContacts(accessToken);
                  setContacts(list);
                  setStatusMsg(interpolate(w.contactsLoadedMsg, { count: list.length }));
                })
              }
              className="px-3 py-1 text-xs bg-[#0B0F14] border border-[#242D3A] rounded-lg text-slate-300 hover:border-emerald-400"
            >
              {w.fetchContacts}
            </button>
          </div>
          <div className="space-y-1.5 max-h-48 overflow-y-auto">
            {contacts.length === 0 ? (
              <p className="text-xs text-slate-400">{w.contactsEmpty}</p>
            ) : (
              contacts.map((c) => (
                <div
                  key={c.resourceName}
                  className="flex items-center justify-between text-xs py-1.5 border-b border-[#242D3A]/60"
                >
                  <div className="truncate">
                    <span className="text-[#E6EDF3] font-medium">{c.displayName}</span>{' '}
                    <span className="text-slate-400">{c.email}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setEmailTo(c.email)}
                    className="text-emerald-400 hover:underline shrink-0 ml-2"
                  >
                    {w.useForEmail}
                  </button>
                </div>
              ))
            )}
          </div>
        </section>
      </div>

      {/* 3. Google Tasks & Google Forms Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Tasks */}
        <section className="bg-[#11161D] border border-[#242D3A] rounded-xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <CheckSquare className="w-4 h-4 text-emerald-400" />
              <h3 className="text-sm font-semibold text-[#E6EDF3]">{w.tasksTitle}</h3>
            </div>
            <button
              type="button"
              disabled={busy}
              onClick={() =>
                executeSafely(async () => {
                  const accessToken = await onRequestWorkspaceAccess([WORKSPACE_SCOPES.tasksRead]);
                  const data = await listDefaultTasks(accessToken);
                  setTaskListId(data.listId);
                  setTasks(data.tasks);
                  setStatusMsg(interpolate(w.tasksLoadedMsg, { count: data.tasks.length }));
                })
              }
              className="px-3 py-1 text-xs bg-[#0B0F14] border border-[#242D3A] rounded-lg text-slate-300 hover:border-emerald-400"
            >
              {w.loadTasks}
            </button>
          </div>

          <div className="flex gap-2">
            <input
              type="text"
              value={newTaskTitle}
              onChange={(e) => {
                setTaskTitleTouched(true);
                setNewTaskTitle(e.target.value);
              }}
              className="flex-1 px-3 py-1.5 text-xs bg-[#0B0F14] border border-[#242D3A] rounded-lg text-[#E6EDF3]"
            />
            <button
              type="button"
              disabled={busy || !newTaskTitle.trim()}
              onClick={() =>
                setConfirmAction({
                  title: w.confirmTaskTitle,
                  description: w.confirmTaskDesc,
                  details: [`${w.detailTask} ${newTaskTitle}`],
                  run: async () => {
                    const accessToken = await onRequestWorkspaceAccess([WORKSPACE_SCOPES.tasksWrite]);
                    const created = await createGoogleTask({
                      accessToken,
                      listId: taskListId,
                      title: newTaskTitle.trim(),
                      notes: w.taskNotes,
                    });
                    setTasks((prev) => [created, ...prev]);
                    setStatusMsg(interpolate(w.taskCreatedMsg, { title: created.title }));
                  },
                })
              }
              className="px-3 py-1.5 text-xs font-semibold bg-emerald-400 text-slate-950 rounded-lg whitespace-nowrap"
            >
              {w.createTaskBtn}
            </button>
          </div>

          <div className="space-y-1.5 max-h-40 overflow-y-auto">
            {tasks.map((t) => (
              <div key={t.id} className="text-xs text-slate-300 py-1 border-b border-[#242D3A]/60">
                {t.title} · <span className="text-slate-400">{t.status}</span>
              </div>
            ))}
          </div>
        </section>

        {/* Forms */}
        <section className="bg-[#11161D] border border-[#242D3A] rounded-xl p-5 space-y-3">
          <div className="flex items-center gap-2">
            <ClipboardList className="w-4 h-4 text-emerald-400" />
            <h3 className="text-sm font-semibold text-[#E6EDF3]">
              {w.formsTitle}
            </h3>
          </div>
          <div className="flex gap-2">
            <select
              value={selectedAppId}
              onChange={(e) => setSelectedAppId(e.target.value)}
              className="flex-1 px-3 py-1.5 text-xs bg-[#0B0F14] border border-[#242D3A] rounded-lg text-[#E6EDF3]"
            >
              {apps.length === 0 ? (
                <option value="">{w.defaultAppOption}</option>
              ) : (
                apps.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.title} ({a.packageName})
                  </option>
                ))
              )}
            </select>
            <button
              type="button"
              disabled={busy}
              onClick={() => {
                const chosen = apps.find((a) => a.id === selectedAppId);
                const appTitle = chosen?.title || 'Indie Android App';
                const packageName = chosen?.packageName || 'com.indie.app';
                setConfirmAction({
                  title: w.confirmFormTitle,
                  description: w.confirmFormDesc,
                  details: [`App: ${appTitle}`, `Package: ${packageName}`],
                  run: async () => {
                    const accessToken = await onRequestWorkspaceAccess([WORKSPACE_SCOPES.formsWrite]);
                    const form = await createTesterFeedbackForm({
                      accessToken,
                      appTitle,
                      packageName,
                    });
                    setCreatedForm(form);
                    setFormResponsesCount(0);
                    setStatusMsg(interpolate(w.formCreatedMsg, { id: form.formId }));
                  },
                });
              }}
              className="px-3 py-1.5 text-xs font-semibold bg-emerald-400 text-slate-950 rounded-lg whitespace-nowrap"
            >
              {w.createFormBtn}
            </button>
          </div>

          {createdForm && (
            <div className="p-3 rounded-lg bg-[#0B0F14] border border-[#242D3A] space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-mono text-slate-300">Form ID: {createdForm.formId}</span>
                <a
                  href={createdForm.responderUri}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-emerald-400 hover:underline"
                >
                  <span>{w.openForm}</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">
                  {w.responsesReceived}{' '}
                  <strong className="font-mono text-[#E6EDF3]">{formResponsesCount ?? 0}</strong>
                </span>
                <button
                  type="button"
                  onClick={() =>
                    executeSafely(async () => {
                      const accessToken = await onRequestWorkspaceAccess([WORKSPACE_SCOPES.formsRead]);
                      const count = await fetchFormResponses(accessToken, createdForm.formId);
                      setFormResponsesCount(count);
                    })
                  }
                  className="text-sky-400 hover:underline"
                >
                  {w.refreshResponses}
                </button>
              </div>
            </div>
          )}
        </section>
      </div>

      <ConfirmModal
        open={Boolean(confirmAction)}
        title={confirmAction?.title || ''}
        description={confirmAction?.description || ''}
        details={confirmAction?.details || []}
        onCancel={() => setConfirmAction(null)}
        onConfirm={() => {
          const runFn = confirmAction?.run;
          setConfirmAction(null);
          if (runFn) {
            executeSafely(runFn);
          }
        }}
      />
    </div>
  );
}
