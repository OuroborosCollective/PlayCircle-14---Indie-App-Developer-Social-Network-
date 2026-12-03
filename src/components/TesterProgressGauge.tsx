import React, { useMemo } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import type { AppTester } from '../types/domain';
import { useI18n } from '../i18n/I18nContext';
import { interpolate } from '../i18n/types';
import { computeTesterProgressMetrics } from '../utils/testerProgress';

interface TesterProgressGaugeProps {
  testersCount: number;
  targetTesters: number;
  testers: AppTester[];
}

interface GaugeSegment {
  name: string;
  value: number;
  fill: string;
  targetTesters: number;
}

interface GaugeTooltipProps {
  active?: boolean;
  payload?: Array<{
    name?: string;
    value?: number;
    payload?: GaugeSegment;
  }>;
}

function GaugeTooltip({ active, payload }: GaugeTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;
  const item = payload[0];
  const segment = item.payload;
  const value = typeof item.value === 'number' ? item.value : 0;
  const target = segment?.targetTesters || 14;
  const share = Math.round((value / target) * 100);

  return (
    <div className="rounded-lg bg-[#0B0F14] border border-[#242D3A] px-3 py-2 text-xs shadow-lg">
      <div className="font-medium text-[#E6EDF3]">{item.name}</div>
      <div className="mt-0.5 font-mono tabular-nums text-slate-300">
        {value} / {target} ({share}%)
      </div>
    </div>
  );
}

export function TesterProgressGauge({
  testersCount,
  targetTesters,
  testers,
}: TesterProgressGaugeProps) {
  const { messages } = useI18n();
  const d = messages.detail;

  const metrics = useMemo(
    () => computeTesterProgressMetrics(testersCount, targetTesters, testers),
    [testersCount, targetTesters, testers]
  );

  const segments = useMemo<GaugeSegment[]>(() => {
    const items: GaugeSegment[] = [];

    if (metrics.readyCount > 0) {
      items.push({
        name: d.gaugeActiveApproved,
        value: metrics.readyCount,
        fill: '#34D399',
        targetTesters: metrics.targetTesters,
      });
    }

    if (metrics.pendingCount > 0) {
      items.push({
        name: d.gaugePending,
        value: metrics.pendingCount,
        fill: '#F59E0B',
        targetTesters: metrics.targetTesters,
      });
    }

    if (metrics.remainingTesters > 0) {
      items.push({
        name: d.gaugeRemainingSlots,
        value: metrics.remainingTesters,
        fill: '#1E2733',
        targetTesters: metrics.targetTesters,
      });
    }

    if (items.length === 0) {
      items.push({
        name: d.gaugeRemainingSlots,
        value: metrics.targetTesters,
        fill: '#1E2733',
        targetTesters: metrics.targetTesters,
      });
    }

    return items;
  }, [
    metrics.readyCount,
    metrics.pendingCount,
    metrics.remainingTesters,
    metrics.targetTesters,
    d.gaugeActiveApproved,
    d.gaugePending,
    d.gaugeRemainingSlots,
  ]);

  const ariaLabel = interpolate(d.gaugeAriaLabel, {
    current: metrics.currentTesters,
    target: metrics.targetTesters,
    percent: metrics.percentOfTarget,
  });

  return (
    <div
      className="bg-[#11161D] border border-[#242D3A] rounded-xl p-4 sm:p-5"
      role="region"
      aria-label={ariaLabel}
    >
      <div className="flex flex-col md:flex-row md:items-center gap-5">
        {/* Semi-circular Recharts Gauge */}
        <div className="relative w-full md:w-64 h-40 shrink-0 mx-auto md:mx-0">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={segments}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="82%"
                startAngle={180}
                endAngle={0}
                innerRadius={64}
                outerRadius={86}
                paddingAngle={segments.length > 1 ? 2 : 0}
                cornerRadius={4}
                stroke="none"
                animationDuration={350}
              />
              <Tooltip content={<GaugeTooltip />} />
            </PieChart>
          </ResponsiveContainer>

          <div className="pointer-events-none absolute inset-x-0 bottom-5 flex flex-col items-center">
            <div className="text-2xl font-bold font-mono tabular-nums text-[#E6EDF3] leading-none">
              {metrics.currentTesters}
              <span className="text-slate-500 font-normal"> / {metrics.targetTesters}</span>
            </div>
            <div
              className={`mt-1 text-xs font-mono tabular-nums font-medium ${
                metrics.goalReached ? 'text-emerald-400' : 'text-slate-300'
              }`}
            >
              {metrics.percentOfTarget}%
            </div>
          </div>

          <div className="pointer-events-none absolute inset-x-6 bottom-1 flex items-center justify-between text-[11px] font-mono tabular-nums text-slate-500">
            <span>0</span>
            <span>{metrics.targetTesters}</span>
          </div>
        </div>

        {/* Metrics Summary & Ratio Breakdown */}
        <div className="flex-1 min-w-0 space-y-3">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <div className="text-sm font-semibold text-[#E6EDF3]">{d.gaugeTitle}</div>
              <p className="text-xs text-slate-400 mt-0.5">
                {interpolate(d.gaugeOfTarget, {
                  percent: metrics.percentOfTarget,
                  target: metrics.targetTesters,
                })}
              </p>
            </div>

            <div
              className={`inline-flex items-center gap-1.5 text-xs font-medium ${
                metrics.goalReached ? 'text-emerald-400' : 'text-amber-300'
              }`}
            >
              {metrics.goalReached && <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />}
              <span>
                {metrics.goalReached
                  ? d.gaugeTargetReached
                  : interpolate(d.gaugeRemaining, { count: metrics.remainingTesters })}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 pt-3 border-t border-[#242D3A]">
            <div>
              <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                <span className="w-2 h-2 rounded-xs bg-emerald-400 shrink-0" />
                <span className="truncate">{d.gaugeActiveApproved}</span>
              </div>
              <div className="mt-1 text-base font-semibold font-mono tabular-nums text-[#E6EDF3]">
                {metrics.readyCount}
              </div>
            </div>

            <div>
              <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                <span className="w-2 h-2 rounded-xs bg-amber-400 shrink-0" />
                <span className="truncate">{d.gaugePending}</span>
              </div>
              <div className="mt-1 text-base font-semibold font-mono tabular-nums text-[#E6EDF3]">
                {metrics.pendingCount}
              </div>
            </div>

            <div>
              <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                <span className="w-2 h-2 rounded-xs bg-slate-600 shrink-0" />
                <span className="truncate">{d.gaugeRemainingSlots}</span>
              </div>
              <div className="mt-1 text-base font-semibold font-mono tabular-nums text-[#E6EDF3]">
                {metrics.remainingTesters}
              </div>
            </div>
          </div>

          {testers.length > 0 && (
            <div className="text-[11px] font-mono tabular-nums text-slate-400">
              {interpolate(d.gaugeCompletedDays, { count: metrics.completed14DayCount })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
