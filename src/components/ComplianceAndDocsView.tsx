import React, { useEffect, useMemo, useState } from 'react';
import { BookOpen, CheckCircle2, Info, ShieldCheck, XCircle } from 'lucide-react';
import { DOCUMENTATION_SECTIONS, GOOGLE_PLAY_GUIDELINES } from '../data/playStoreCatalog';
import { evaluatePlayCompliance } from '../utils/complianceValidator';
import { useI18n } from '../i18n/I18nContext';
import { DOCS_SECTIONS_I18N, PLAY_GUIDELINES_I18N } from '../i18n/catalogI18n';

export function ComplianceAndDocsView({ initialTab = 'compliance' }: { initialTab?: 'compliance' | 'docs' }) {
  const { lang, messages, format } = useI18n();
  const [tab, setTab] = useState<'compliance' | 'docs'>(initialTab);

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

  // Interactive Compliance Validator state
  const [packageName, setPackageName] = useState('de.indie.focusflow');
  const [playOptInUrl, setPlayOptInUrl] = useState(
    'https://play.google.com/apps/testing/de.indie.focusflow'
  );
  const [privacyPolicyUrl, setPrivacyPolicyUrl] = useState('');
  const [accountDeletionUrl, setAccountDeletionUrl] = useState('');
  const [targetApiLevel, setTargetApiLevel] = useState(35);
  const [testersCount, setTestersCount] = useState(14);
  const [activeDaysCount, setActiveDaysCount] = useState(14);
  const [hasDataSafetyForm, setHasDataSafetyForm] = useState(true);
  const [hasTargetAudienceDeclaration, setHasTargetAudienceDeclaration] = useState(true);
  const [hasIarcRating, setHasIarcRating] = useState(true);
  const [hasReviewerCredentials, setHasReviewerCredentials] = useState(true);
  const [hasDemoVideo, setHasDemoVideo] = useState(true);
  const [openTooltipId, setOpenTooltipId] = useState<string | null>('privacy');

  const report = useMemo(
    () =>
      evaluatePlayCompliance(
        {
          packageName,
          playOptInUrl,
          privacyPolicyUrl,
          accountDeletionUrl,
          targetApiLevel,
          testersCount,
          activeDaysCount,
          hasDataSafetyForm,
          hasTargetAudienceDeclaration,
          hasIarcRating,
          hasReviewerCredentials,
          hasDemoVideo,
        },
        lang
      ),
    [
      packageName,
      playOptInUrl,
      privacyPolicyUrl,
      accountDeletionUrl,
      targetApiLevel,
      testersCount,
      activeDaysCount,
      hasDataSafetyForm,
      hasTargetAudienceDeclaration,
      hasIarcRating,
      hasReviewerCredentials,
      hasDemoVideo,
      lang,
    ]
  );

  const guidelines = useMemo(() => {
    const loc = PLAY_GUIDELINES_I18N[lang];
    return GOOGLE_PLAY_GUIDELINES.map((g) => ({
      ...g,
      ...(loc?.[g.id] || {}),
    }));
  }, [lang]);

  const docsSections = useMemo(() => {
    const loc = DOCS_SECTIONS_I18N[lang];
    return loc && loc.length > 0 ? loc : DOCUMENTATION_SECTIONS;
  }, [lang]);

  return (
    <div className="divide-y divide-[#242D3A]">
      <div className="p-4 flex items-center justify-between bg-[#11161D]">
        <div className="flex items-center gap-1 p-1 bg-[#0B0F14] border border-[#242D3A] rounded-lg max-w-full overflow-x-auto">
          <button
            type="button"
            onClick={() => setTab('compliance')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
              tab === 'compliance'
                ? 'bg-[#1C2430] text-emerald-300'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
            <span>{messages.compliance.tabCompliance}</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('docs')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
              tab === 'docs'
                ? 'bg-[#1C2430] text-emerald-300'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5 shrink-0" />
            <span>{messages.compliance.tabDocs}</span>
          </button>
        </div>
      </div>

      {tab === 'compliance' ? (
        <div className="p-5 space-y-6">
          <div className="relative rounded-xl overflow-hidden border border-[#242D3A]">
            <img
              src="/src/assets/images/play_compliance_cover_1795889026737.jpg"
              alt={messages.compliance.coverAlt}
              referrerPolicy="no-referrer"
              className="w-full h-44 sm:h-40 object-cover opacity-55"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#0B0F14] via-[#0B0F14]/80 to-transparent p-5 flex flex-col justify-end">
              <h2 className="text-lg font-bold text-[#E6EDF3]">
                {messages.compliance.heroTitle}
              </h2>
              <p className="text-xs text-slate-300 max-w-xl mt-1">
                {messages.compliance.heroSubtitle}
              </p>
            </div>
          </div>

          {/* Interactive Pre-Submission Validator */}
          <section className="bg-[#11161D] border border-[#242D3A] rounded-xl p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-base font-semibold text-[#E6EDF3]">
                {messages.compliance.validatorTitle}
              </h3>
              <span
                className={`text-xs font-mono tabular-nums font-semibold ${
                  report.readyForProductionApply ? 'text-emerald-400' : 'text-amber-400'
                }`}
              >
                {format(messages.compliance.criteriaMet, {
                  passed: report.passedCount,
                  total: report.totalCount,
                  status: report.readyForProductionApply
                    ? messages.compliance.readyLabel
                    : messages.compliance.checkRequiredLabel,
                })}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block text-slate-400 mb-1">{messages.compliance.pkgLabel}</label>
                <input
                  type="text"
                  value={packageName}
                  onChange={(e) => setPackageName(e.target.value)}
                  className="w-full px-3 py-2 font-mono bg-[#0B0F14] border border-[#242D3A] rounded-lg text-[#E6EDF3]"
                />
              </div>
              <div>
                <label className="block text-slate-400 mb-1">{messages.compliance.optInLabel}</label>
                <input
                  type="url"
                  value={playOptInUrl}
                  onChange={(e) => setPlayOptInUrl(e.target.value)}
                  className="w-full px-3 py-2 bg-[#0B0F14] border border-[#242D3A] rounded-lg text-[#E6EDF3]"
                />
              </div>
              <div>
                <label className="block text-slate-400 mb-1">{messages.compliance.privacyLabel}</label>
                <input
                  type="url"
                  value={privacyPolicyUrl}
                  onChange={(e) => setPrivacyPolicyUrl(e.target.value)}
                  placeholder={messages.compliance.privacyPlaceholder}
                  className="w-full px-3 py-2 bg-[#0B0F14] border border-[#242D3A] rounded-lg text-[#E6EDF3]"
                />
              </div>
              <div>
                <label className="block text-slate-400 mb-1">{messages.compliance.deletionLabel}</label>
                <input
                  type="url"
                  value={accountDeletionUrl}
                  onChange={(e) => setAccountDeletionUrl(e.target.value)}
                  placeholder={messages.compliance.deletionPlaceholder}
                  className="w-full px-3 py-2 bg-[#0B0F14] border border-[#242D3A] rounded-lg text-[#E6EDF3]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div>
                <label className="block text-slate-400 mb-1">{messages.compliance.targetApiLabel}</label>
                <input
                  type="number"
                  value={targetApiLevel}
                  onChange={(e) => setTargetApiLevel(Number(e.target.value))}
                  className="w-full px-3 py-2 font-mono bg-[#0B0F14] border border-[#242D3A] rounded-lg text-[#E6EDF3]"
                />
              </div>
              <div>
                <label className="block text-slate-400 mb-1">{messages.compliance.activeTestersLabel}</label>
                <input
                  type="number"
                  value={testersCount}
                  onChange={(e) => setTestersCount(Number(e.target.value))}
                  className="w-full px-3 py-2 font-mono bg-[#0B0F14] border border-[#242D3A] rounded-lg text-[#E6EDF3]"
                />
              </div>
              <div>
                <label className="block text-slate-400 mb-1">{messages.compliance.consecutiveDaysLabel}</label>
                <input
                  type="number"
                  value={activeDaysCount}
                  onChange={(e) => setActiveDaysCount(Number(e.target.value))}
                  className="w-full px-3 py-2 font-mono bg-[#0B0F14] border border-[#242D3A] rounded-lg text-[#E6EDF3]"
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-4 text-xs text-slate-300">
              <label className="inline-flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={hasDataSafetyForm}
                  onChange={(e) => setHasDataSafetyForm(e.target.checked)}
                />
                {messages.compliance.dataSafetyCheck}
              </label>
              <label className="inline-flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={hasTargetAudienceDeclaration}
                  onChange={(e) => setHasTargetAudienceDeclaration(e.target.checked)}
                />
                {messages.compliance.targetAudienceCheck}
              </label>
              <label className="inline-flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={hasIarcRating}
                  onChange={(e) => setHasIarcRating(e.target.checked)}
                />
                {messages.compliance.iarcCheck}
              </label>
              <label className="inline-flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={hasReviewerCredentials}
                  onChange={(e) => setHasReviewerCredentials(e.target.checked)}
                />
                {messages.compliance.reviewerCheck}
              </label>
              <label className="inline-flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={hasDemoVideo}
                  onChange={(e) => setHasDemoVideo(e.target.checked)}
                />
                {messages.compliance.demoVideoCheck}
              </label>
            </div>

            <div className="divide-y divide-[#242D3A] border border-[#242D3A] rounded-lg bg-[#0B0F14]">
              {report.checks.map((chk) => {
                const tooltipOpen = openTooltipId === chk.id;
                const tooltipPanelId = `policy-tooltip-${chk.id}`;
                return (
                  <div key={chk.id} className="px-3.5 py-2.5 space-y-2 text-xs">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-2.5 min-w-0">
                        {chk.passed ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                        ) : (
                          <XCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                        )}
                        <div className="min-w-0">
                          <div className="font-medium text-[#E6EDF3]">{chk.label}</div>
                          <div className="text-slate-400">{chk.detail}</div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => setOpenTooltipId(tooltipOpen ? null : chk.id)}
                          aria-expanded={tooltipOpen}
                          aria-controls={tooltipPanelId}
                          aria-label={format(messages.compliance.policyButtonAria, { label: chk.label })}
                          className={`inline-flex items-center gap-1 px-2 py-1 rounded border transition-colors whitespace-nowrap ${
                            tooltipOpen
                              ? 'bg-emerald-400/15 border-emerald-400/50 text-emerald-300'
                              : 'bg-[#11161D] border-[#242D3A] text-slate-300 hover:border-emerald-400/50 hover:text-emerald-300'
                          }`}
                        >
                          <Info className="w-3.5 h-3.5 shrink-0" />
                          <span>{messages.compliance.policyButton}</span>
                        </button>
                        <span className="text-slate-400 w-20 text-right whitespace-nowrap">
                          {chk.severity === 'blocker'
                            ? messages.compliance.severityBlocker
                            : messages.compliance.severityRecommended}
                        </span>
                      </div>
                    </div>

                    {tooltipOpen && (
                      <div
                        id={tooltipPanelId}
                        role="tooltip"
                        className="ml-6 p-3 rounded-lg bg-[#11161D] border border-emerald-500/40 text-xs space-y-1"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-semibold text-emerald-300">{chk.tooltipTitle}</span>
                          <span className="font-mono text-[11px] text-slate-400">{chk.tooltipPolicyRef}</span>
                        </div>
                        <p className="text-slate-300 leading-relaxed">{chk.tooltipGuidance}</p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>

          {/* Official Google Play Policy Catalog */}
          <section className="space-y-3">
            <h3 className="text-base font-semibold text-[#E6EDF3]">
              {messages.compliance.guidelinesHeading}
            </h3>
            {guidelines.map((g) => (
              <div
                key={g.id}
                className="bg-[#11161D] border border-[#242D3A] rounded-xl p-4 space-y-2"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
                  <span>{g.section}</span>
                  <span className="font-mono text-emerald-400">{g.playConsolePath}</span>
                </div>
                <h4 className="text-sm font-semibold text-[#E6EDF3]">{g.title}</h4>
                <p className="text-xs text-slate-300 leading-relaxed">{g.summary}</p>
                <p className="text-xs text-slate-400">
                  {messages.compliance.ruleLabel} {g.officialRule}
                </p>
              </div>
            ))}
          </section>
        </div>
      ) : (
        <div className="p-5 space-y-5">
          <div>
            <h2 className="text-lg font-bold text-[#E6EDF3]">
              {messages.compliance.docsHeading}
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              {messages.compliance.docsSubtitle}
            </p>
          </div>

          <div className="space-y-4">
            {docsSections.map((sec) => (
              <section
                key={sec.id}
                className="bg-[#11161D] border border-[#242D3A] rounded-xl p-5 space-y-2"
              >
                <h3 className="text-sm font-semibold text-emerald-300">{sec.title}</h3>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">{sec.body}</p>
              </section>
            ))}
          </div>

          <section className="bg-[#11161D] border border-[#242D3A] rounded-xl p-5 space-y-3">
            <h3 className="text-sm font-semibold text-[#E6EDF3]">{messages.compliance.restRefHeading}</h3>
            <div className="overflow-x-auto text-xs">
              <table className="w-full text-left">
                <thead className="text-slate-400 border-b border-[#242D3A]">
                  <tr>
                    <th className="py-2 pr-3">{messages.compliance.colMethodPath}</th>
                    <th className="py-2 pr-3">{messages.compliance.colAuth}</th>
                    <th className="py-2">{messages.compliance.colFunction}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#242D3A] text-slate-300">
                  <tr>
                    <td className="py-2 pr-3 font-mono text-emerald-400">GET /api/v1/health</td>
                    <td className="py-2 pr-3">{messages.compliance.authPublic}</td>
                    <td className="py-2">{messages.compliance.fnHealth}</td>
                  </tr>
                  <tr>
                    <td className="py-2 pr-3 font-mono text-emerald-400">GET /api/v1/analytics</td>
                    <td className="py-2 pr-3">{messages.compliance.authBearer}</td>
                    <td className="py-2">{messages.compliance.fnAnalytics}</td>
                  </tr>
                  <tr>
                    <td className="py-2 pr-3 font-mono text-emerald-400">POST /api/v1/export/dsgvo</td>
                    <td className="py-2 pr-3">{messages.compliance.authBearer}</td>
                    <td className="py-2">{messages.compliance.fnExport}</td>
                  </tr>
                  <tr>
                    <td className="py-2 pr-3 font-mono text-emerald-400">POST /api/v1/export/decrypt</td>
                    <td className="py-2 pr-3">{messages.compliance.authPassphrase}</td>
                    <td className="py-2">{messages.compliance.fnDecrypt}</td>
                  </tr>
                  <tr>
                    <td className="py-2 pr-3 font-mono text-emerald-400">GET/POST /api/v1/backups</td>
                    <td className="py-2 pr-3">{messages.compliance.authAdmin}</td>
                    <td className="py-2">{messages.compliance.fnBackups}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
