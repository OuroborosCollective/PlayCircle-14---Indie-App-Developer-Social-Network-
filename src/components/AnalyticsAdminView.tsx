import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  AlertCircle,
  CheckCircle2,
  DatabaseBackup,
  Download,
  KeyRound,
  Lock,
  Shield,
  Terminal,
} from 'lucide-react';
import { ALL_RBAC_PERMISSIONS, DEFAULT_RBAC_MATRIX } from '../data/playStoreCatalog';
import type {
  ErrorLogEntry,
  ErrorSeverity,
  IndieApp,
  UserPublicProfile,
  UserRole,
} from '../types/domain';
import { reportErrorLog, resolveErrorLog, saveRbacRoleConfig } from '../services/firestoreData';
import { useI18n } from '../i18n/I18nContext';
import { RBAC_PERMISSION_LABELS, ROLE_LABELS, translateCategory } from '../i18n/catalogI18n';
import { interpolate } from '../i18n/types';

interface AnalyticsAdminViewProps {
  currentUser: UserPublicProfile | null;
  isAdminUser: boolean;
  apps: IndieApp[];
  profiles: UserPublicProfile[];
  errorLogs: ErrorLogEntry[];
}

interface BackupFileEntry {
  filename: string;
  bytes: number;
  createdAt: string;
}

export function AnalyticsAdminView({
  currentUser,
  isAdminUser,
  apps,
  profiles,
  errorLogs,
}: AnalyticsAdminViewProps) {
  const { lang, messages } = useI18n();
  const a = messages.analytics;
  // Error Log form
  const [errSource, setErrSource] = useState('client-ui');
  const [errSeverity, setErrSeverity] = useState<ErrorSeverity>('warning');
  const [errMessage, setErrMessage] = useState('');
  const [statusBanner, setStatusBanner] = useState<string | null>(null);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);

  // RBAC Editor
  const [selectedRole, setSelectedRole] = useState<UserRole>('developer');
  const [roleMatrix, setRoleMatrix] = useState(DEFAULT_RBAC_MATRIX);

  // DSGVO & AES-256-GCM Export
  const [exportFormat, setExportFormat] = useState<
    'encrypted_json' | 'anonymized_json' | 'anonymized_csv'
  >('encrypted_json');
  const [passphrase, setPassphrase] = useState('');
  const [exportOutput, setExportOutput] = useState<string>('');
  const [lastEnvelope, setLastEnvelope] = useState<unknown>(null);
  const [decryptedVerify, setDecryptedVerify] = useState<string>('');

  // Backups & API
  const [backups, setBackups] = useState<BackupFileEntry[]>([]);
  const [apiHealth, setApiHealth] = useState<{
    openssl?: string;
    cipherSupported?: boolean;
    requestsHandled?: number;
  } | null>(null);

  const loadServerDiagnostics = async () => {
    try {
      const [hRes, bRes] = await Promise.all([
        fetch('/api/v1/health'),
        fetch('/api/v1/backups'),
      ]);
      if (hRes.ok) {
        const hData = await hRes.json();
        setApiHealth({
          openssl: hData.openssl,
          cipherSupported: hData.cipherSupported,
          requestsHandled: hData.stats?.requestsHandled,
        });
      }
      if (bRes.ok) {
        const bData = await bRes.json();
        setBackups(bData.backups || []);
      }
    } catch {
      // Ignore transient load error
    }
  };

  useEffect(() => {
    loadServerDiagnostics();
  }, []);

  const categoryBreakdown = useMemo(() => {
    const counts = new Map<string, number>();
    for (const a of apps) {
      counts.set(a.category, (counts.get(a.category) || 0) + 1);
    }
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6);
  }, [apps]);

  const maxCategoryCount = Math.max(1, ...categoryBreakdown.map(([, c]) => c));

  const totalTestersSlots = apps.reduce((sum, a) => sum + (a.testersCount || 0), 0);
  const completedCampaigns = apps.filter((a) => a.status === 'completed' || a.testersCount >= 14).length;

  const handleTogglePermission = (permKey: string) => {
    setRoleMatrix((prev) => {
      const current = prev[selectedRole].permissions;
      const exists = current.includes(permKey);
      const nextPerms = exists
        ? current.filter((p) => p !== permKey)
        : [...current, permKey];
      return {
        ...prev,
        [selectedRole]: { ...prev[selectedRole], permissions: nextPerms },
      };
    });
  };

  const handleSaveRbac = async () => {
    if (!currentUser || !isAdminUser) {
      setErrorBanner(a.errAdminOnlyRbac);
      return;
    }
    setErrorBanner(null);
    try {
      await saveRbacRoleConfig({
        roleId: selectedRole,
        label: roleMatrix[selectedRole].label,
        permissions: roleMatrix[selectedRole].permissions,
        updatedBy: currentUser.uid,
      });
      setStatusBanner(
        interpolate(a.msgRbacSaved, {
          role: ROLE_LABELS[lang]?.[selectedRole] || roleMatrix[selectedRole].label,
        })
      );
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : a.errRbacSaveFailed);
    }
  };

  const handleRunExport = async () => {
    setErrorBanner(null);
    setStatusBanner(null);
    setDecryptedVerify('');
    try {
      const records = [
        ...profiles.map((p) => ({
          uid: p.uid,
          androidVersion: p.androidVersion,
          xp: p.xp,
          testsCompleted: p.testsCompleted,
          reviewsWritten: p.reviewsWritten,
          appsSubmitted: p.appsSubmitted,
        })),
        ...apps.map((appItem) => ({
          uid: appItem.ownerId,
          category: appItem.category,
          status: appItem.status,
          testsCompleted: appItem.testersCount,
        })),
      ];

      const res = await fetch('/api/v1/export/dsgvo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          records,
          passphrase,
          format: exportFormat,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || a.errExportFailed);

      if (data.envelope) {
        setLastEnvelope(data.envelope);
        setExportOutput(JSON.stringify(data.envelope, null, 2));
        setStatusBanner(
          interpolate(a.msgExportEncrypted, { count: data.envelope.anonymizedCount })
        );
      } else if (data.csv) {
        setLastEnvelope(null);
        setExportOutput(data.csv);
        setStatusBanner(interpolate(a.msgExportCsv, { count: data.anonymizedCount }));
      } else {
        setLastEnvelope(null);
        setExportOutput(JSON.stringify(data.records, null, 2));
        setStatusBanner(interpolate(a.msgExportJson, { count: data.anonymizedCount }));
      }
      await loadServerDiagnostics();
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : a.errExportFailed);
    }
  };

  const handleVerifyDecrypt = async () => {
    if (!lastEnvelope) return;
    setErrorBanner(null);
    try {
      const res = await fetch('/api/v1/export/decrypt', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ envelope: lastEnvelope, passphrase }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || a.errDecryptFailed);
      setDecryptedVerify(JSON.stringify(data.records, null, 2));
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : a.errDecryptFailed);
    }
  };

  const handleCreateBackup = async () => {
    setErrorBanner(null);
    setStatusBanner(null);
    try {
      const res = await fetch('/api/v1/backups', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          passphrase: passphrase.length >= 8 ? passphrase : undefined,
          snapshot: {
            apps: apps.map((appItem) => ({
              uid: appItem.ownerId,
              category: appItem.category,
              status: appItem.status,
              testsCompleted: appItem.testersCount,
            })),
            testers: profiles.map((p) => ({
              uid: p.uid,
              androidVersion: p.androidVersion,
              xp: p.xp,
              testsCompleted: p.testsCompleted,
              reviewsWritten: p.reviewsWritten,
              appsSubmitted: p.appsSubmitted,
            })),
          },
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || a.errBackupFailed);
      setStatusBanner(
        interpolate(a.msgBackupCreated, { filename: data.filename, bytes: data.bytes })
      );
      await loadServerDiagnostics();
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : a.errBackupFailed);
    }
  };

  const handleReportError = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser || !errMessage.trim()) return;
    try {
      await reportErrorLog({
        reporterId: currentUser.uid,
        severity: errSeverity,
        source: errSource,
        message: errMessage,
      });
      setErrMessage('');
      setStatusBanner(a.msgErrorLogged);
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : a.errErrorLogFailed);
    }
  };

  const downloadOutputFile = () => {
    if (!exportOutput) return;
    const isCsv = exportFormat === 'anonymized_csv';
    const blob = new Blob([exportOutput], {
      type: isCsv ? 'text/csv;charset=utf-8' : 'application/json;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = isCsv
      ? 'dsgvo-export.csv'
      : exportFormat === 'encrypted_json'
      ? 'dsgvo-export.aes256.enc.json'
      : 'dsgvo-export.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="p-5 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#242D3A] pb-4">
        <div>
          <h2 className="text-lg font-bold text-[#E6EDF3]">
            {a.title}
          </h2>
          <p className="text-xs text-slate-400">
            {a.subtitle}
          </p>
        </div>
        {apiHealth && (
          <div className="text-xs font-mono tabular-nums text-emerald-400">
            OpenSSL {apiHealth.openssl} · AES-256-GCM {apiHealth.cipherSupported ? a.activeLabel : a.inactiveLabel}
          </div>
        )}
      </div>

      {statusBanner && (
        <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-xs text-emerald-300">
          {statusBanner}
        </div>
      )}
      {errorBanner && (
        <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-xs text-rose-300">
          {errorBanner}
        </div>
      )}

      {/* KPI Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-[#11161D] border border-[#242D3A] rounded-xl p-4">
          <div className="text-xs text-slate-400">{a.kpiApps}</div>
          <div className="text-2xl font-bold font-mono tabular-nums text-[#E6EDF3] mt-1">
            {apps.length}
          </div>
        </div>
        <div className="bg-[#11161D] border border-[#242D3A] rounded-xl p-4">
          <div className="text-xs text-slate-400">{a.kpiUsers}</div>
          <div className="text-2xl font-bold font-mono tabular-nums text-[#E6EDF3] mt-1">
            {profiles.length}
          </div>
        </div>
        <div className="bg-[#11161D] border border-[#242D3A] rounded-xl p-4">
          <div className="text-xs text-slate-400">{a.kpiSlots}</div>
          <div className="text-2xl font-bold font-mono tabular-nums text-emerald-400 mt-1">
            {totalTestersSlots}
          </div>
        </div>
        <div className="bg-[#11161D] border border-[#242D3A] rounded-xl p-4">
          <div className="text-xs text-slate-400">{a.kpiGoalReached}</div>
          <div className="text-2xl font-bold font-mono tabular-nums text-sky-400 mt-1">
            {completedCampaigns}
          </div>
        </div>
      </div>

      {/* Category Distribution Chart (SVG) */}
      <section className="bg-[#11161D] border border-[#242D3A] rounded-xl p-5 space-y-3">
        <div className="flex items-center gap-2">
          <Activity className="w-4 h-4 text-emerald-400" />
          <h3 className="text-sm font-semibold text-[#E6EDF3]">
            {a.chartTitle}
          </h3>
        </div>
        {categoryBreakdown.length === 0 ? (
          <p className="text-xs text-slate-400">
            {a.chartEmpty}
          </p>
        ) : (
          <div className="space-y-2.5">
            {categoryBreakdown.map(([cat, count]) => {
              const catLabel = translateCategory(cat, lang);
              return (
                <div key={cat} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-300">{catLabel}</span>
                    <span className="font-mono tabular-nums text-emerald-400">{count}</span>
                  </div>
                  <svg className="w-full h-2" role="img" aria-label={`${catLabel}: ${count}`}>
                    <rect width="100%" height="8" rx="4" fill="#1C2430" />
                    <rect
                      width={`${Math.round((count / maxCategoryCount) * 100)}%`}
                      height="8"
                      rx="4"
                      fill="#34D399"
                    />
                  </svg>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* DSGVO Anonymization & OpenSSL AES-256-GCM Export */}
      <section className="bg-[#11161D] border border-[#242D3A] rounded-xl p-5 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Lock className="w-4 h-4 text-emerald-400" />
            <h3 className="text-sm font-semibold text-[#E6EDF3]">
              {a.dsgvoTitle}
            </h3>
          </div>
          <span className="text-xs font-mono text-slate-400">POST /api/v1/export/dsgvo</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div>
            <label htmlFor="export-format" className="block text-slate-400 mb-1">
              {a.exportFormatLabel}
            </label>
            <select
              id="export-format"
              value={exportFormat}
              onChange={(e) =>
                setExportFormat(
                  e.target.value as 'encrypted_json' | 'anonymized_json' | 'anonymized_csv'
                )
              }
              className="w-full px-3 py-2 bg-[#0B0F14] border border-[#242D3A] rounded-lg text-[#E6EDF3]"
            >
              <option value="encrypted_json">{a.formatEncryptedJson}</option>
              <option value="anonymized_json">{a.formatAnonymizedJson}</option>
              <option value="anonymized_csv">{a.formatAnonymizedCsv}</option>
            </select>
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="aes-passphrase" className="block text-slate-400 mb-1">
              {a.passphraseLabel}
            </label>
            <input
              id="aes-passphrase"
              type="password"
              value={passphrase}
              onChange={(e) => setPassphrase(e.target.value)}
              placeholder={a.passphrasePlaceholder}
              className="w-full px-3 py-2 bg-[#0B0F14] border border-[#242D3A] rounded-lg text-[#E6EDF3]"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleRunExport}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-emerald-400 text-slate-950 rounded-lg hover:bg-emerald-300"
          >
            <KeyRound className="w-3.5 h-3.5" />
            <span>{a.generateReportBtn}</span>
          </button>
          {exportOutput && (
            <button
              type="button"
              onClick={downloadOutputFile}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium bg-[#0B0F14] border border-[#242D3A] text-slate-200 rounded-lg hover:border-emerald-400"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{a.downloadFileBtn}</span>
            </button>
          )}
          {lastEnvelope !== null && (
            <button
              type="button"
              onClick={handleVerifyDecrypt}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium bg-[#0B0F14] border border-sky-500/40 text-sky-300 rounded-lg hover:bg-sky-500/10"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>{a.verifyDecryptBtn}</span>
            </button>
          )}
        </div>

        {exportOutput && (
          <pre className="p-3 rounded-lg bg-[#0B0F14] border border-[#242D3A] text-[11px] font-mono text-slate-300 overflow-x-auto max-h-48">
            {exportOutput}
          </pre>
        )}
        {decryptedVerify && (
          <div className="space-y-1">
            <div className="text-xs font-medium text-emerald-400">
              {a.decryptedVerifiedLabel}
            </div>
            <pre className="p-3 rounded-lg bg-[#0B0F14] border border-emerald-500/30 text-[11px] font-mono text-emerald-200 overflow-x-auto max-h-40">
              {decryptedVerify}
            </pre>
          </div>
        )}
      </section>

      {/* Automated Backups & Modular RBAC Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Backups */}
        <section className="bg-[#11161D] border border-[#242D3A] rounded-xl p-5 space-y-3">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 min-w-0">
              <DatabaseBackup className="w-4 h-4 text-emerald-400 shrink-0" />
              <h3 className="text-sm font-semibold text-[#E6EDF3]">
                {a.backupsTitle}
              </h3>
            </div>
            <button
              type="button"
              onClick={handleCreateBackup}
              className="px-3 py-1.5 text-xs font-semibold bg-emerald-400 text-slate-950 rounded-lg hover:bg-emerald-300 whitespace-nowrap shrink-0"
            >
              {a.createSnapshotBtn}
            </button>
          </div>
          <div className="space-y-1.5 max-h-48 overflow-y-auto">
            {backups.length === 0 ? (
              <p className="text-xs text-slate-400">{a.noBackups}</p>
            ) : (
              backups.map((b) => (
                <div
                  key={b.filename}
                  className="flex items-center justify-between text-xs py-1.5 border-b border-[#242D3A]/60"
                >
                  <span className="font-mono text-slate-300 truncate">{b.filename}</span>
                  <div className="flex items-center gap-3 shrink-0 ml-2">
                    <span className="font-mono tabular-nums text-slate-400">{b.bytes} B</span>
                    <a
                      href={`/api/v1/backups/${encodeURIComponent(b.filename)}`}
                      className="text-emerald-400 hover:underline"
                    >
                      {a.downloadBackup}
                    </a>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>

        {/* Modular RBAC */}
        <section className="bg-[#11161D] border border-[#242D3A] rounded-xl p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Shield className="w-4 h-4 text-emerald-400 shrink-0" />
              <h3 className="text-sm font-semibold text-[#E6EDF3]">{a.rbacTitle}</h3>
            </div>
            <select
              aria-label={a.rbacRoleAria}
              value={selectedRole}
              onChange={(e) => setSelectedRole(e.target.value as UserRole)}
              className="px-2.5 py-1 text-xs bg-[#0B0F14] border border-[#242D3A] rounded-lg text-[#E6EDF3] shrink-0"
            >
              <option value="tester">{ROLE_LABELS[lang]?.tester || 'Tester'}</option>
              <option value="developer">{ROLE_LABELS[lang]?.developer || 'Developer'}</option>
              <option value="moderator">{ROLE_LABELS[lang]?.moderator || 'Moderator'}</option>
              <option value="admin">{ROLE_LABELS[lang]?.admin || 'Admin'}</option>
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 max-h-48 overflow-y-auto">
            {ALL_RBAC_PERMISSIONS.map((perm) => {
              const checked = roleMatrix[selectedRole].permissions.includes(perm.key);
              const permText = RBAC_PERMISSION_LABELS[lang]?.[perm.key];
              return (
                <label
                  key={perm.key}
                  className="flex items-start gap-2 p-2 rounded-lg bg-[#0B0F14] border border-[#242D3A] text-xs cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    disabled={!isAdminUser}
                    onChange={() => handleTogglePermission(perm.key)}
                    className="mt-0.5"
                  />
                  <span>
                    <strong className="block text-[#E6EDF3] font-medium">
                      {permText?.label || perm.label}
                    </strong>
                    <span className="text-slate-400">
                      {permText?.description || perm.description}
                    </span>
                  </span>
                </label>
              );
            })}
          </div>
          {isAdminUser ? (
            <button
              type="button"
              onClick={handleSaveRbac}
              className="px-3 py-1.5 text-xs font-semibold bg-emerald-400 text-slate-950 rounded-lg whitespace-nowrap shrink-0"
            >
              {a.saveRbacBtn}
            </button>
          ) : (
            <p className="text-xs text-slate-400">
              {a.adminOnlyRbac}
            </p>
          )}
        </section>
      </div>

      {/* Error Monitoring & Bug Logs */}
      <section className="bg-[#11161D] border border-[#242D3A] rounded-xl p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-400" />
            <h3 className="text-sm font-semibold text-[#E6EDF3]">
              {interpolate(a.errorsTitle, { count: errorLogs.length })}
            </h3>
          </div>
          <span className="text-xs font-mono text-slate-400 inline-flex items-center gap-1">
            <Terminal className="w-3.5 h-3.5" />
            {a.apiRequests} {apiHealth?.requestsHandled ?? 0}
          </span>
        </div>

        {currentUser && (
          <form onSubmit={handleReportError} className="grid grid-cols-1 sm:grid-cols-4 gap-2">
            <input
              type="text"
              value={errSource}
              onChange={(e) => setErrSource(e.target.value)}
              placeholder={a.errSourcePlaceholder}
              className="px-3 py-1.5 text-xs bg-[#0B0F14] border border-[#242D3A] rounded-lg text-[#E6EDF3]"
            />
            <select
              value={errSeverity}
              onChange={(e) => setErrSeverity(e.target.value as ErrorSeverity)}
              className="px-3 py-1.5 text-xs bg-[#0B0F14] border border-[#242D3A] rounded-lg text-[#E6EDF3]"
            >
              <option value="info">{a.sevInfo}</option>
              <option value="warning">{a.sevWarning}</option>
              <option value="critical">{a.sevCritical}</option>
            </select>
            <input
              type="text"
              value={errMessage}
              onChange={(e) => setErrMessage(e.target.value)}
              placeholder={a.errMsgPlaceholder}
              className="px-3 py-1.5 text-xs bg-[#0B0F14] border border-[#242D3A] rounded-lg text-[#E6EDF3]"
            />
            <button
              type="submit"
              className="px-3 py-1.5 text-xs font-semibold bg-[#161C24] border border-[#242D3A] text-slate-200 rounded-lg hover:border-emerald-400"
            >
              {a.logErrorBtn}
            </button>
          </form>
        )}

        <div className="space-y-2 max-h-52 overflow-y-auto">
          {errorLogs.length === 0 ? (
            <p className="text-xs text-slate-400">{a.noOpenErrors}</p>
          ) : (
            errorLogs.map((log) => (
              <div
                key={log.id}
                className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-lg bg-[#0B0F14] border border-[#242D3A] text-xs"
              >
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <span
                      className={
                        log.severity === 'critical'
                          ? 'text-rose-400 font-semibold'
                          : log.severity === 'warning'
                          ? 'text-amber-400 font-semibold'
                          : 'text-sky-400 font-semibold'
                      }
                    >
                      {log.severity === 'critical'
                        ? a.sevCritical
                        : log.severity === 'warning'
                          ? a.sevWarning
                          : a.sevInfo}
                    </span>
                    <span className="font-mono text-slate-400">{log.source}</span>
                    <span className="text-slate-500">· {log.status}</span>
                  </div>
                  <div className="text-slate-200">{log.message}</div>
                </div>
                {isAdminUser && log.status === 'open' && (
                  <button
                    type="button"
                    onClick={() => resolveErrorLog(log.id)}
                    className="text-emerald-400 hover:underline font-medium"
                  >
                    {a.markResolvedBtn}
                  </button>
                )}
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
