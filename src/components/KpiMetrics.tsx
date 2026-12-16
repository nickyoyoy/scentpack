import React from 'react';
import { Package, TrendingUp, Truck, Award, Flame, UserCheck } from 'lucide-react';

export interface TopRankProp {
  name: string;
  total: number;
  share: number | string;
}

export interface PeakDayProp {
  date: string | number;
  volume: number;
}

export interface LeaderStatsProp {
  daysActive: number;
  total: number;
}

export interface KpiMetricsProps {
  totalVolume: number;
  dailyAvg: number;
  topCourier: TopRankProp;
  topStaff: TopRankProp;
  peakDay: PeakDayProp;
  leaderStats: LeaderStatsProp;
  daysInMonth?: number;
  isNovOrLater?: boolean;
}

export const KpiMetrics: React.FC<KpiMetricsProps> = ({
  totalVolume,
  dailyAvg,
  topCourier,
  topStaff,
  peakDay,
  leaderStats,
  daysInMonth = 31,
  isNovOrLater = false,
}) => {
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 mb-6">
      {/* 1. Total Volume */}
      <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200/80 dark:border-zinc-800 p-3.5 shadow-2xs hover:border-zinc-300 dark:hover:border-zinc-700 transition-colors">
        <div className="flex items-center justify-between mb-1.5">
          <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
            Total Pengiriman
          </span>
          <div className="p-1.5 rounded-lg bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400">
            <Package className="w-3.5 h-3.5" />
          </div>
        </div>
        <div className="text-xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 tabular-nums">
          {totalVolume.toLocaleString('id-ID')}
        </div>
        <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5">
          100% pesanan terkirim
        </p>
      </div>

      {/* 2. Rata-rata Harian */}
      <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200/80 dark:border-zinc-800 p-3.5 shadow-2xs hover:border-zinc-300 dark:hover:border-zinc-700 transition-colors">
        <div className="flex items-center justify-between mb-1.5">
          <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
            Rata-rata Harian
          </span>
          <div className="p-1.5 rounded-lg bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-400">
            <TrendingUp className="w-3.5 h-3.5" />
          </div>
        </div>
        <div className="text-xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 tabular-nums">
          {dailyAvg.toLocaleString('id-ID')}
          <span className="text-xs font-normal text-zinc-400 dark:text-zinc-500 ml-1">pkt/hari</span>
        </div>
        <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5">
          Stabil di {daysInMonth} hari
        </p>
      </div>

      {/* 3. Hari Tersibuk (Peak Day) */}
      <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200/80 dark:border-zinc-800 p-3.5 shadow-2xs hover:border-zinc-300 dark:hover:border-zinc-700 transition-colors">
        <div className="flex items-center justify-between mb-1.5">
          <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
            Hari Puncak (Peak)
          </span>
          <div className="p-1.5 rounded-lg bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-400">
            <Flame className="w-3.5 h-3.5" />
          </div>
        </div>
        <div className="text-xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 tabular-nums">
          {peakDay.date}
        </div>
        <p className="text-[11px] text-amber-700 dark:text-amber-400 font-medium mt-0.5 tabular-nums">
          {peakDay.volume.toLocaleString('id-ID')} paket (Promo/Payday)
        </p>
      </div>

      {/* 4. Top Ekspedisi */}
      <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200/80 dark:border-zinc-800 p-3.5 shadow-2xs hover:border-zinc-300 dark:hover:border-zinc-700 transition-colors">
        <div className="flex items-center justify-between mb-1.5">
          <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
            Kurir Terbanyak
          </span>
          <div className="p-1.5 rounded-lg bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400">
            <Truck className="w-3.5 h-3.5" />
          </div>
        </div>
        <div className="text-xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 truncate">
          {topCourier.name}
        </div>
        <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5 tabular-nums">
          {topCourier.total.toLocaleString('id-ID')} pkt ({topCourier.share}%)
        </p>
      </div>

      {/* 5. Top Staff */}
      <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200/80 dark:border-zinc-800 p-3.5 shadow-2xs hover:border-zinc-300 dark:hover:border-zinc-700 transition-colors">
        <div className="flex items-center justify-between mb-1.5">
          <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
            Top Staff Inti
          </span>
          <div className="p-1.5 rounded-lg bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-400">
            <Award className="w-3.5 h-3.5" />
          </div>
        </div>
        <div className="text-xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 truncate">
          {topStaff.name}
        </div>
        <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5 tabular-nums">
          {topStaff.total.toLocaleString('id-ID')} pkt ({topStaff.share}%)
        </p>
      </div>

      {/* 6. Leader Status */}
      <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200/80 dark:border-zinc-800 p-3.5 shadow-2xs hover:border-zinc-300 dark:hover:border-zinc-700 transition-colors">
        <div className="flex items-center justify-between mb-1.5">
          <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
            {isNovOrLater ? 'Team Leader' : 'Leader Backup'}
          </span>
          <div className="p-1.5 rounded-lg bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
            <UserCheck className="w-3.5 h-3.5" />
          </div>
        </div>
        <div className="text-xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
          Hambali
        </div>
        <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5 tabular-nums">
          {leaderStats.daysActive} hari {isNovOrLater ? 'aktif' : 'backup'} (
          {leaderStats.total.toLocaleString('id-ID')} pkt)
        </p>
      </div>
    </div>
  );
};
