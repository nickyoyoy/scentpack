import React, { useState, useMemo, useEffect } from 'react';
import { 
  BarChart3, 
  TrendingUp,
  PieChart, 
  Users, 
  ArrowUpRight,
  Layers,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  ComposedChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ReferenceLine
} from 'recharts';
import { ActiveTab, CourierCategory, MonthPeriod, getMonthInfo } from '../types/fulfillment';
import { isNov2026OrLater } from '../data/initialData';

export interface OverviewCourierItem {
  id: string;
  name: string;
  category: CourierCategory;
  color: string;
  total: number;
}

export interface OverviewStaffItem {
  id: string;
  name: string;
  role?: string;
  isLeadBackup: boolean;
  avatar: string;
  total: number;
  daysActive: number;
  daysOff: number;
  activeDailyAvg: number;
}

export interface OverviewViewProps {
  dailyTotals: number[];
  couriersData: OverviewCourierItem[];
  staffData: OverviewStaffItem[];
  totalVolume: number;
  onSelectTab: (tab: ActiveTab) => void;
  period: MonthPeriod;
  daysInMonth: number;
  isDark?: boolean;
}

type ChartMode = 'area' | 'bar' | 'combo';

export const OverviewView: React.FC<OverviewViewProps> = ({ 
  dailyTotals, 
  couriersData, 
  staffData, 
  totalVolume,
  onSelectTab,
  period,
  daysInMonth,
  isDark = false,
}) => {
  const gridStroke = isDark ? '#27272a' : '#f4f4f5';
  const axisStroke = isDark ? '#3f3f46' : '#e4e4e7';
  const tickFill = isDark ? '#a1a1aa' : '#71717a';
  const primaryStroke = isDark ? '#3b82f6' : '#2563eb';
  const peakFill = isDark ? '#f59e0b' : '#d97706';
  const barMutedFill = isDark ? '#3f3f46' : '#e4e4e7';
  const [chartMode, setChartMode] = useState<ChartMode>('area');
  const [isMobile, setIsMobile] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth < 640 : false
  );

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 639px)');
    const onChange = (e: MediaQueryListEvent) => setIsMobile(e.matches);
    setIsMobile(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const mInfo = getMonthInfo(period.month);
  const isNovOrLater = isNov2026OrLater(period);

  // Metrik dasar
  const maxInTotals = dailyTotals.length > 0 ? Math.max(...dailyTotals) : 0;
  const activeDaysCount = dailyTotals.filter(v => v > 0).length;
  const avgVolume = activeDaysCount > 0 ? Math.round(totalVolume / activeDaysCount) : 0;
  const peakDayIdx = dailyTotals.indexOf(maxInTotals);

  // Top 5 Couriers
  const sortedCouriers = [...couriersData].sort((a, b) => b.total - a.total);
  const top5Couriers = sortedCouriers.slice(0, 5);
  const othersCouriersTotal = sortedCouriers.slice(5).reduce((acc, c) => acc + c.total, 0);

  // Sort Staff
  const sortedStaff = [...staffData].sort((a, b) => b.total - a.total);

  // Ticks ringkas di layar mobile supaya tanggal 1-31 tidak bertumpuk
  const xAxisTicks = useMemo(() => {
    if (!isMobile) return undefined;
    const base = [1, 5, 10, 15, 20, 25, daysInMonth];
    return Array.from(new Set(base.filter((d) => d <= daysInMonth))).map((d) => `${d}`);
  }, [isMobile, daysInMonth]);

  const chartMargin = useMemo(
    () => ({ top: 18, right: isMobile ? 10 : 12, left: isMobile ? -18 : -12, bottom: 0 }),
    [isMobile]
  );

  const avgLineLabel = useMemo(
    () => ({
      value: isMobile ? `Avg ${avgVolume.toLocaleString('id-ID')}` : `Avg: ${avgVolume.toLocaleString('id-ID')} pkt`,
      position: 'insideTopRight' as const,
      dy: -16,
      fill: tickFill,
      fontSize: 10,
      fontFamily: 'monospace',
    }),
    [isMobile, avgVolume, tickFill]
  );

  // Format data untuk Recharts
  const chartData = useMemo(() => {
    return dailyTotals.map((vol, idx) => {
      const day = idx + 1;
      const isPeak = vol >= 1000;
      const diffAvg = vol - avgVolume;
      const pctDiffAvg = avgVolume > 0 ? Math.round((diffAvg / avgVolume) * 100) : 0;
      return {
        day,
        label: `${day}`,
        fullLabel: `${day} ${mInfo.name} ${period.year}`,
        volume: vol,
        isPeak,
        diffAvg,
        pctDiffAvg,
        barColor: isPeak ? '#d97706' : '#2563eb',
      };
    });
  }, [dailyTotals, avgVolume, mInfo, period]);

  // Custom Tooltip Recharts - Bersih, Presisi, Anti AI Slop
  interface TooltipPayloadItem {
    payload: {
      day: number;
      label: string;
      fullLabel: string;
      volume: number;
      isPeak: boolean;
      diffAvg: number;
      pctDiffAvg: number;
    };
  }

  const CustomChartTooltip = ({ active, payload }: { active?: boolean; payload?: TooltipPayloadItem[] }) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-zinc-900 text-white px-3.5 py-3 rounded-xl shadow-xl border border-zinc-700/80 text-xs min-w-[220px] pointer-events-none transition-all">
          <div className="flex items-center justify-between border-b border-zinc-700/80 pb-2 mb-2">
            <span className="font-semibold text-zinc-200">{data.fullLabel}</span>
            {data.isPeak ? (
              <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                Peak Load
              </span>
            ) : data.volume > 0 ? (
              <span className="px-1.5 py-0.5 rounded text-[10px] font-medium bg-blue-500/20 text-blue-300 border border-blue-500/30">
                Normal
              </span>
            ) : (
              <span className="px-1.5 py-0.5 rounded text-[10px] font-medium bg-zinc-800 text-zinc-400">
                Off / Nol (0)
              </span>
            )}
          </div>
          
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-zinc-400">Total Pengiriman:</span>
              <span className="font-mono font-bold text-white text-sm">
                {data.volume.toLocaleString('id-ID')} <span className="text-xs font-normal text-zinc-400">pkt</span>
              </span>
            </div>

            {avgVolume > 0 && data.volume > 0 && (
              <div className="flex items-center justify-between text-[11px] pt-1.5 border-t border-zinc-800">
                <span className="text-zinc-400">vs Rata-rata ({avgVolume} pkt):</span>
                <span className={`font-mono font-semibold ${data.diffAvg >= 0 ? 'text-blue-400' : 'text-zinc-400'}`}>
                  {data.diffAvg >= 0 ? `+${data.diffAvg}` : data.diffAvg} ({data.diffAvg >= 0 ? '+' : ''}{data.pctDiffAvg}%)
                </span>
              </div>
            )}
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-6">
      
      {/* 1. Main Trend Chart: Recharts Professional Area / Bar / Combo */}
      <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200/80 dark:border-zinc-800 p-3.5 sm:p-5 shadow-2xs transition-colors overflow-hidden">
        
        {/* Header Grafik */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-zinc-100 dark:border-zinc-800 gap-3">
          <div>
            <div className="flex items-start sm:items-center gap-2">
              <div className="p-1.5 rounded-lg bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-400 shrink-0 mt-0.5 sm:mt-0">
                <TrendingUp className="w-4 h-4" />
              </div>
              <h2 className="text-sm sm:text-base font-semibold text-zinc-900 dark:text-zinc-50 leading-snug">
                Tren Volume Pengiriman Harian (1 – {daysInMonth} {mInfo.name} {period.year})
              </h2>
            </div>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
              Kurva fluktuasi harian 18 ekspedisi. Garis putus-putus menunjukkan baseline rata-rata ({avgVolume.toLocaleString('id-ID')} pkt/hari).
            </p>
          </div>
          
          {/* Chart Controls & Mode Switcher */}
          <div className="flex items-center flex-wrap gap-2 w-full sm:w-auto">
            
            {/* View Switcher: Area vs Bar vs Combo */}
            <div className="grid grid-cols-3 sm:flex items-center bg-zinc-100 dark:bg-zinc-800 p-1 rounded-lg text-xs w-full sm:w-auto">
              <button
                type="button"
                onClick={() => setChartMode('area')}
                className={`px-2 sm:px-2.5 py-1.5 sm:py-1 rounded-md font-medium transition-colors cursor-pointer flex items-center justify-center gap-1.5 whitespace-nowrap ${
                  chartMode === 'area'
                    ? 'bg-white dark:bg-zinc-700 text-zinc-900 dark:text-zinc-50 shadow-2xs'
                    : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
                }`}
                title="Tampilan Kurva Area & Garis"
              >
                <TrendingUp className="w-3.5 h-3.5 text-blue-700 dark:text-blue-400 shrink-0" />
                <span className="sm:hidden">Area</span>
                <span className="hidden sm:inline">Area &amp; Tren</span>
              </button>

              <button
                type="button"
                onClick={() => setChartMode('bar')}
                className={`px-2 sm:px-2.5 py-1.5 sm:py-1 rounded-md font-medium transition-colors cursor-pointer flex items-center justify-center gap-1.5 whitespace-nowrap ${
                  chartMode === 'bar'
                    ? 'bg-white dark:bg-zinc-700 text-zinc-900 dark:text-zinc-50 shadow-2xs'
                    : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
                }`}
                title="Tampilan Grafik Batang Harian"
              >
                <BarChart3 className="w-3.5 h-3.5 text-blue-700 dark:text-blue-400 shrink-0" />
                <span className="sm:hidden">Batang</span>
                <span className="hidden sm:inline">Batang (Bar)</span>
              </button>

              <button
                type="button"
                onClick={() => setChartMode('combo')}
                className={`px-2 sm:px-2.5 py-1.5 sm:py-1 rounded-md font-medium transition-colors cursor-pointer flex items-center justify-center gap-1.5 whitespace-nowrap ${
                  chartMode === 'combo'
                    ? 'bg-white dark:bg-zinc-700 text-zinc-900 dark:text-zinc-50 shadow-2xs'
                    : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
                }`}
                title="Tampilan Kombinasi Batang + Kurva"
              >
                <Layers className="w-3.5 h-3.5 text-blue-700 dark:text-blue-400 shrink-0" />
                <span className="sm:hidden">Kombo</span>
                <span className="hidden sm:inline">Kombinasi</span>
              </button>
            </div>

            {/* Badges Legend */}
            <div className="hidden lg:flex items-center gap-3 text-xs pl-2 border-l border-zinc-200 dark:border-zinc-700">
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-blue-600 dark:bg-blue-500"></span>
                <span className="text-zinc-600 dark:text-zinc-400 text-[11px]">Volume Harian</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span>
                <span className="text-zinc-600 dark:text-zinc-400 text-[11px]">Peak (&gt;1.000 pkt)</span>
              </div>
            </div>

          </div>
        </div>

        {/* Quick Highlights Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 py-3 my-2 border-b border-zinc-100 dark:border-zinc-800 text-xs">
          <div className="bg-zinc-50/70 dark:bg-zinc-800/50 p-2.5 rounded-lg border border-zinc-200/60 dark:border-zinc-800">
            <span className="text-[10px] text-zinc-400 dark:text-zinc-500 block font-medium">TOTAL BULAN INI</span>
            <span className="font-mono font-bold text-zinc-900 dark:text-zinc-100 text-sm tabular-nums">
              {totalVolume.toLocaleString('id-ID')} <span className="text-xs font-normal text-zinc-500 dark:text-zinc-400">pkt</span>
            </span>
          </div>
          <div className="bg-zinc-50/70 dark:bg-zinc-800/50 p-2.5 rounded-lg border border-zinc-200/60 dark:border-zinc-800">
            <span className="text-[10px] text-zinc-400 dark:text-zinc-500 block font-medium">RATA-RATA / HARI KERJA</span>
            <span className="font-mono font-semibold text-zinc-800 dark:text-zinc-200 text-sm tabular-nums">
              {avgVolume.toLocaleString('id-ID')} <span className="text-xs font-normal text-zinc-500 dark:text-zinc-400">pkt</span>
            </span>
          </div>
          <div className="bg-zinc-50/70 dark:bg-zinc-800/50 p-2.5 rounded-lg border border-zinc-200/60 dark:border-zinc-800">
            <span className="text-[10px] text-zinc-400 dark:text-zinc-500 block font-medium">HARI PUNCAK (PEAK)</span>
            {maxInTotals > 0 ? (
              <span className="font-mono font-semibold text-amber-700 dark:text-amber-400 text-sm tabular-nums leading-snug block">
                <span className="whitespace-nowrap">{peakDayIdx + 1} {mInfo.short}</span>{' '}
                <span className="text-xs font-medium text-amber-600/90 dark:text-amber-400/90 whitespace-nowrap">
                  ({maxInTotals.toLocaleString('id-ID')} pkt)
                </span>
              </span>
            ) : (
              <span className="font-mono font-semibold text-amber-700 dark:text-amber-400 text-sm">-</span>
            )}
          </div>
          <div className="bg-zinc-50/70 dark:bg-zinc-800/50 p-2.5 rounded-lg border border-zinc-200/60 dark:border-zinc-800">
            <span className="text-[10px] text-zinc-400 dark:text-zinc-500 block font-medium">HARI AKTIF PENGIRIMAN</span>
            <span className="font-mono font-semibold text-blue-700 dark:text-blue-400 text-sm tabular-nums">
              {activeDaysCount} <span className="text-xs font-normal text-zinc-500 dark:text-zinc-400">dari {daysInMonth} hari</span>
            </span>
          </div>
        </div>

        {/* Recharts Canvas */}
        <div className="w-full h-64 sm:h-72 pt-3">
          <ResponsiveContainer width="100%" height="100%">
            {chartMode === 'area' ? (
              <AreaChart data={chartData} margin={chartMargin}>
                <defs>
                  <linearGradient id="blueAreaGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={primaryStroke} stopOpacity={0.25} />
                    <stop offset="95%" stopColor={primaryStroke} stopOpacity={0.01} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                <XAxis 
                  dataKey="label" 
                  tickLine={false} 
                  axisLine={{ stroke: axisStroke }}
                  tick={{ fill: tickFill, fontSize: isMobile ? 10 : 11, fontFamily: 'monospace' }}
                  ticks={xAxisTicks}
                  interval={isMobile ? 'preserveStartEnd' : 0}
                />
                <YAxis 
                  tickLine={false} 
                  axisLine={false}
                  tick={{ fill: tickFill, fontSize: isMobile ? 10 : 11, fontFamily: 'monospace' }}
                  tickFormatter={(val) => val >= 1000 ? `${(val / 1000).toFixed(1)}k` : val}
                />
                <Tooltip content={<CustomChartTooltip />} />
                {avgVolume > 0 && (
                  <ReferenceLine 
                    y={avgVolume} 
                    stroke={tickFill} 
                    strokeDasharray="4 4" 
                    label={avgLineLabel} 
                  />
                )}
                <Area 
                  type="monotone" 
                  dataKey="volume" 
                  stroke={primaryStroke} 
                  strokeWidth={2.5}
                  fillOpacity={1} 
                  fill="url(#blueAreaGradient)"
                  activeDot={{ r: 6, fill: primaryStroke, stroke: isDark ? '#18181b' : '#ffffff', strokeWidth: 2 }}
                />
              </AreaChart>
            ) : chartMode === 'bar' ? (
              <BarChart data={chartData} margin={chartMargin}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                <XAxis 
                  dataKey="label" 
                  tickLine={false} 
                  axisLine={{ stroke: axisStroke }}
                  tick={{ fill: tickFill, fontSize: isMobile ? 10 : 11, fontFamily: 'monospace' }}
                  ticks={xAxisTicks}
                  interval={isMobile ? 'preserveStartEnd' : 0}
                />
                <YAxis 
                  tickLine={false} 
                  axisLine={false}
                  tick={{ fill: tickFill, fontSize: isMobile ? 10 : 11, fontFamily: 'monospace' }}
                  tickFormatter={(val) => val >= 1000 ? `${(val / 1000).toFixed(1)}k` : val}
                />
                <Tooltip content={<CustomChartTooltip />} />
                {avgVolume > 0 && (
                  <ReferenceLine 
                    y={avgVolume} 
                    stroke={tickFill} 
                    strokeDasharray="4 4" 
                    label={avgLineLabel} 
                  />
                )}
                <Bar 
                  dataKey="volume" 
                  radius={[4, 4, 0, 0]}
                  fill={primaryStroke}
                  shape={(props: { x?: number; y?: number; width?: number; height?: number; payload?: { isPeak?: boolean } }) => {
                    const { x = 0, y = 0, width = 0, height = 0, payload } = props;
                    const fillColor = payload?.isPeak ? peakFill : primaryStroke;
                    return (
                      <rect 
                        x={x} 
                        y={y} 
                        width={width} 
                        height={height} 
                        fill={fillColor} 
                        rx={3} 
                        ry={3} 
                        className="transition-opacity hover:opacity-85"
                      />
                    );
                  }}
                />
              </BarChart>
            ) : (
              <ComposedChart data={chartData} margin={chartMargin}>
                <defs>
                  <linearGradient id="blueComboGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={primaryStroke} stopOpacity={0.18} />
                    <stop offset="95%" stopColor={primaryStroke} stopOpacity={0.01} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                <XAxis 
                  dataKey="label" 
                  tickLine={false} 
                  axisLine={{ stroke: axisStroke }}
                  tick={{ fill: tickFill, fontSize: isMobile ? 10 : 11, fontFamily: 'monospace' }}
                  ticks={xAxisTicks}
                  interval={isMobile ? 'preserveStartEnd' : 0}
                />
                <YAxis 
                  tickLine={false} 
                  axisLine={false}
                  tick={{ fill: tickFill, fontSize: isMobile ? 10 : 11, fontFamily: 'monospace' }}
                  tickFormatter={(val) => val >= 1000 ? `${(val / 1000).toFixed(1)}k` : val}
                />
                <Tooltip content={<CustomChartTooltip />} />
                {avgVolume > 0 && (
                  <ReferenceLine 
                    y={avgVolume} 
                    stroke={tickFill} 
                    strokeDasharray="4 4" 
                    label={avgLineLabel} 
                  />
                )}
                <Bar 
                  dataKey="volume" 
                  radius={[3, 3, 0, 0]} 
                  fill={barMutedFill} 
                  maxBarSize={16}
                />
                <Area 
                  type="monotone" 
                  dataKey="volume" 
                  stroke={primaryStroke} 
                  strokeWidth={2.5}
                  fillOpacity={1} 
                  fill="url(#blueComboGradient)"
                  activeDot={{ r: 6, fill: primaryStroke, stroke: isDark ? '#18181b' : '#ffffff', strokeWidth: 2 }}
                />
              </ComposedChart>
            )}
          </ResponsiveContainer>
        </div>

        {/* Caption footer */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-[11px] text-zinc-400 dark:text-zinc-500 pt-3 border-t border-zinc-100 dark:border-zinc-800 mt-2">
          <span>
            <span className="sm:hidden">Ketuk grafik untuk rincian tanggal</span>
            <span className="hidden sm:inline">Arahkan kursor ke titik grafik untuk rincian tanggal spesifik</span>
          </span>
          <span className="font-mono text-zinc-500 dark:text-zinc-400">Periode: 1 – {daysInMonth} {mInfo.name} {period.year}</span>
        </div>

      </div>

      {/* 2. Grid Columns: Courier Share vs Staff Productivity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Left: Top Courier Breakdown */}
        <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200/80 dark:border-zinc-800 p-5 shadow-2xs transition-colors">
          <div className="flex items-center justify-between pb-3 border-b border-zinc-100 dark:border-zinc-800 mb-4">
            <div>
              <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-50 flex items-center gap-1.5">
                <PieChart className="w-4 h-4 text-blue-700 dark:text-blue-400" />
                Distribusi Volume Ekspedisi
              </h3>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                {totalVolume > 0 
                  ? `3 kurir teratas mendominasi ${((sortedCouriers.slice(0, 3).reduce((acc, c) => acc + c.total, 0) / totalVolume) * 100).toFixed(1)}% dari total ${totalVolume.toLocaleString('id-ID')} pengiriman`
                  : 'Belum ada catatan pengiriman (Data 0)'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onSelectTab('ekspedisi')}
              className="text-xs font-medium text-blue-700 dark:text-blue-400 hover:text-blue-900 dark:hover:text-blue-300 flex items-center gap-0.5 cursor-pointer shrink-0"
            >
              Lihat 18 Kurir <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-3.5">
            {top5Couriers.map((c) => {
              const share = totalVolume > 0 ? ((c.total / totalVolume) * 100).toFixed(1) : '0.0';
              return (
                <div key={c.id} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-zinc-800 dark:text-zinc-200 flex items-center gap-1.5">
                      <span 
                        className="w-2.5 h-2.5 rounded-full" 
                        style={{ backgroundColor: c.color }}
                      />
                      {c.name}
                      <span className="text-[10px] text-zinc-400 dark:text-zinc-500 font-normal">({c.category})</span>
                    </span>
                    <span className="font-mono text-zinc-600 dark:text-zinc-400 tabular-nums">
                      <strong className="text-zinc-900 dark:text-zinc-100">{c.total.toLocaleString('id-ID')}</strong> ({share}%)
                    </span>
                  </div>
                  <div className="w-full bg-zinc-100 dark:bg-zinc-800 rounded-full h-2 overflow-hidden">
                    <div 
                      className="h-2 rounded-full transition-all duration-500"
                      style={{ width: `${share}%`, backgroundColor: c.color }}
                    />
                  </div>
                </div>
              );
            })}

            {/* Others */}
            <div className="space-y-1 pt-1 border-t border-zinc-100 dark:border-zinc-800">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-zinc-500 dark:text-zinc-400 flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-zinc-300 dark:bg-zinc-600" />
                  13 Ekspedisi Lainnya (AnterAja, SiCepat, dll)
                </span>
                <span className="font-mono text-zinc-600 dark:text-zinc-400 tabular-nums">
                  <strong className="text-zinc-800 dark:text-zinc-200">{othersCouriersTotal.toLocaleString('id-ID')}</strong> ({totalVolume > 0 ? ((othersCouriersTotal/totalVolume)*100).toFixed(1) : '0.0'}%)
                </span>
              </div>
              <div className="w-full bg-zinc-100 dark:bg-zinc-800 rounded-full h-2 overflow-hidden">
                <div 
                  className="h-2 rounded-full bg-zinc-400 dark:bg-zinc-600"
                  style={{ width: `${totalVolume > 0 ? ((othersCouriersTotal/totalVolume)*100).toFixed(1) : 0}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Right: Staff Productivity & Backup Overview */}
        <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200/80 dark:border-zinc-800 p-5 shadow-2xs transition-colors">
          <div className="flex items-center justify-between pb-3 border-b border-zinc-100 dark:border-zinc-800 mb-4">
            <div>
              <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-50 flex items-center gap-1.5">
                <Users className="w-4 h-4 text-blue-700 dark:text-blue-400" />
                {isNovOrLater ? 'Kinerja Tim Packing (7 Inti + 5 Backup)' : 'Kinerja Tim & Leader Backup'}
              </h3>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                {isNovOrLater
                  ? '7 staff inti reguler (termasuk Hambali Team Leader) • 5 staff backup (Fariz, Lola, Mitha, Suwandi, Vina)'
                  : '4 staff inti seimbang (~22-23%) • Hambali aktif sebagai Team Leader cadangan'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onSelectTab('staff')}
              className="text-xs font-medium text-blue-700 dark:text-blue-400 hover:text-blue-900 dark:hover:text-blue-300 flex items-center gap-0.5 cursor-pointer shrink-0"
            >
              Detail Staff <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-3">
            {sortedStaff.map((s) => {
              const share = totalVolume > 0 ? ((s.total / totalVolume) * 100).toFixed(1) : '0.0';
              const isBackup = s.isLeadBackup;
              const isTeamLeader = s.id === 'hambali' || (s.role || '').toLowerCase().includes('leader');

              return (
                <div 
                  key={s.id} 
                  className={`p-2.5 rounded-lg border transition-all ${
                    isTeamLeader 
                      ? 'bg-amber-50/50 dark:bg-amber-950/25 border-amber-200/70 dark:border-amber-800/50' 
                      : 'bg-zinc-50/70 dark:bg-zinc-800/40 border-zinc-200/70 dark:border-zinc-800'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <div className="flex items-center gap-2">
                      <div className={`w-7 h-7 rounded-full flex items-center justify-center font-bold text-[10px] shrink-0 ${
                        isTeamLeader 
                          ? 'bg-amber-200 text-amber-900 dark:bg-amber-900/70 dark:text-amber-200' 
                          : 'bg-blue-100 text-blue-900 dark:bg-blue-950/80 dark:text-blue-300'
                      }`}>
                        {s.avatar}
                      </div>
                      <div>
                        <div className="font-semibold text-zinc-900 dark:text-zinc-100 flex items-center gap-1.5 flex-wrap">
                          {s.name}
                          {isBackup && isTeamLeader ? (
                            <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-200/80 text-amber-900 dark:bg-amber-900/60 dark:text-amber-200 font-medium">
                              Leader / Cadangan
                            </span>
                          ) : isTeamLeader ? (
                            <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-200/80 text-amber-900 dark:bg-amber-900/60 dark:text-amber-200 font-medium">
                              Team Leader • Staff Inti
                            </span>
                          ) : isBackup ? (
                            <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300 font-medium">
                              Staff Backup
                            </span>
                          ) : (
                            <span className="text-[10px] px-1.5 py-0.5 rounded bg-zinc-200/70 text-zinc-700 dark:bg-zinc-700 dark:text-zinc-300 font-normal">
                              Staff Inti
                            </span>
                          )}
                        </div>
                        <div className="text-[10px] text-zinc-500 dark:text-zinc-400">
                          {isBackup 
                            ? `Aktif Backup: ${s.daysActive} hari • ${s.daysOff} hari Standby/SOP` 
                            : `Hadir: ${s.daysActive} hari • Off (0): ${s.daysOff} hari`}
                        </div>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <div className="font-mono font-bold text-zinc-900 dark:text-zinc-100 text-sm tabular-nums">
                        {s.total.toLocaleString('id-ID')}
                      </div>
                      <div className="text-[10px] text-zinc-500 dark:text-zinc-400 font-mono tabular-nums">
                        {share}% • avg {s.activeDailyAvg} pkt/hr
                      </div>
                    </div>
                  </div>

                  <div className="w-full bg-white dark:bg-zinc-900 rounded-full h-1.5 overflow-hidden border border-zinc-200/50 dark:border-zinc-700/60">
                    <div 
                      className={`h-1.5 rounded-full ${isBackup ? 'bg-amber-500' : 'bg-blue-600 dark:bg-blue-500'}`}
                      style={{ width: `${share}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

      </div>

    </div>
  );
};
