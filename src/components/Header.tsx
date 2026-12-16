import React, { useState, useRef, useEffect, useMemo } from 'react';
import {
  FileSpreadsheet,
  PlusCircle,
  BookOpen,
  Download,
  Trash2,
  Calendar,
  ChevronDown,
  Plus,
  Check,
  Clock,
  X,
  Cloud,
  RefreshCw,
  Sun,
  Moon,
  Monitor,
} from 'lucide-react';
import scentpackLogo from '../assets/logo.png';
import { MonthPeriod, INDONESIAN_MONTHS, getMonthInfo } from '../types/fulfillment';
import type { ThemeMode } from '../hooks/useTheme';

export interface HeaderProps {
  onOpenInput: () => void;
  onOpenUpload: () => void;
  onOpenSop: () => void;
  onExportData: () => void;
  onOpenClearModal: () => void;
  totalVolume: number;
  selectedPeriod: MonthPeriod;
  onPeriodChange: (period: MonthPeriod) => void;
  onRemovePeriod?: (period: MonthPeriod) => void;
  availablePeriods: MonthPeriod[];
  daysInMonth: number;
  cloudStatus?: 'local' | 'syncing' | 'synced' | 'error';
  theme?: ThemeMode;
  onCycleTheme?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  onOpenInput,
  onOpenUpload,
  onOpenSop,
  onExportData,
  onOpenClearModal,
  totalVolume,
  selectedPeriod,
  onPeriodChange,
  onRemovePeriod,
  availablePeriods,
  daysInMonth,
  cloudStatus = 'local',
  theme = 'system',
  onCycleTheme,
}) => {
  const [isPeriodMenuOpen, setIsPeriodMenuOpen] = useState<boolean>(false);
  const [pickerMonth, setPickerMonth] = useState<number>(selectedPeriod.month);
  const [pickerYear, setPickerYear] = useState<number>(selectedPeriod.year);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setPickerMonth(selectedPeriod.month);
    setPickerYear(selectedPeriod.year);
  }, [selectedPeriod]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setIsPeriodMenuOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsPeriodMenuOpen(false);
    };
    if (isPeriodMenuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('keydown', handleEsc);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [isPeriodMenuOpen]);

  const currentMonthInfo = getMonthInfo(selectedPeriod.month);

  const handleApplyCustomPeriod = () => {
    onPeriodChange({ year: pickerYear, month: pickerMonth });
    setIsPeriodMenuOpen(false);
  };

  const yearsList = useMemo<number[]>(() => {
    const list: number[] = [2024, 2025, 2026, 2027, 2028, 2029, 2030];
    availablePeriods.forEach((p) => {
      if (!list.includes(p.year)) list.push(p.year);
    });
    return list.sort((a, b) => a - b);
  }, [availablePeriods]);

  const themeLabel =
    theme === 'dark' ? 'Mode Gelap' : theme === 'light' ? 'Mode Terang' : 'Ikuti Sistem';

  return (
    <header className="border-b border-zinc-200 dark:border-zinc-800 bg-white/95 dark:bg-zinc-900/95 backdrop-blur-sm sticky top-0 z-30 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between py-3 gap-3">
          {/* Brand & Context */}
          <div className="flex items-center gap-3 min-w-0">
            <img
              src={scentpackLogo}
              alt="ScentPack Logo"
              className="h-10 w-10 rounded-xl object-contain bg-white p-0.5 border border-zinc-200 dark:border-zinc-700 shadow-xs shrink-0"
            />
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-base sm:text-lg font-bold text-zinc-900 dark:text-zinc-50 tracking-tight">
                  ScentPack
                </h1>
                <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-medium bg-emerald-50 text-emerald-800 border border-emerald-200/80 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800/70">
                  Fulfillment & Ekspedisi
                </span>

                {/* Period Selector Dropdown Trigger */}
                <div className="relative" ref={menuRef}>
                  <button
                    type="button"
                    onClick={() => setIsPeriodMenuOpen(!isPeriodMenuOpen)}
                    aria-expanded={isPeriodMenuOpen}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold text-emerald-900 dark:text-emerald-200 bg-emerald-50 dark:bg-emerald-950/70 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 border border-emerald-300/80 dark:border-emerald-800 rounded-lg transition-colors cursor-pointer"
                    title="Klik untuk memilih bulan & tahun laporan"
                  >
                    <Calendar className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
                    <span>
                      {currentMonthInfo.name} {selectedPeriod.year}
                    </span>
                    <ChevronDown
                      className={`w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400 transition-transform ${
                        isPeriodMenuOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  {isPeriodMenuOpen && (
                    <div className="absolute left-0 mt-2 w-80 bg-white dark:bg-zinc-900 rounded-xl shadow-xl border border-zinc-200 dark:border-zinc-800 p-4 z-50 space-y-3">
                      <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-2">
                        <span className="text-xs font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-1.5">
                          <Calendar className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
                          Pilih Periode Dashboard
                        </span>
                        <span className="text-[10px] text-zinc-400 dark:text-zinc-500">
                          Multi-Bulan & Tahun
                        </span>
                      </div>

                      <div>
                        <span className="text-[10px] font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider block mb-1.5">
                          Periode Aktif Tersimpan:
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {availablePeriods.map((p) => {
                            const isCurrent =
                              p.year === selectedPeriod.year && p.month === selectedPeriod.month;
                            const m = getMonthInfo(p.month);
                            const isBasePeriod = p.year === 2026 && p.month === 10;
                            return (
                              <div
                                key={`${p.year}-${p.month}`}
                                className={`group flex items-center rounded-md font-medium text-xs transition-colors ${
                                  isCurrent
                                    ? 'bg-emerald-700 text-white'
                                    : 'bg-zinc-100 hover:bg-zinc-200 text-zinc-700 dark:bg-zinc-800 dark:hover:bg-zinc-700 dark:text-zinc-200'
                                }`}
                              >
                                <button
                                  type="button"
                                  onClick={() => {
                                    onPeriodChange(p);
                                    setIsPeriodMenuOpen(false);
                                  }}
                                  className="px-2.5 py-1 flex items-center gap-1 cursor-pointer"
                                >
                                  {isCurrent && <Check className="w-3 h-3" />}
                                  <span>
                                    {m.short} {p.year}
                                  </span>
                                </button>
                                {onRemovePeriod && !isBasePeriod && !isCurrent && (
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      onRemovePeriod(p);
                                    }}
                                    className="pr-1.5 pl-0.5 text-zinc-400 hover:text-rose-500 transition-colors cursor-pointer"
                                    title={`Hapus periode ${m.name} ${p.year}`}
                                  >
                                    <X className="w-3 h-3" />
                                  </button>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      <div className="pt-2 border-t border-zinc-100 dark:border-zinc-800 space-y-2">
                        <span className="text-[10px] font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider block">
                          Pilih / Tambah Bulan Baru:
                        </span>

                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="text-[10px] text-zinc-500 dark:text-zinc-400 block mb-0.5">
                              Bulan:
                            </label>
                            <select
                              value={pickerMonth}
                              onChange={(e) => setPickerMonth(Number(e.target.value))}
                              className="w-full text-xs bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-md px-2 py-1.5 text-zinc-800 dark:text-zinc-100 font-medium cursor-pointer focus:outline-none focus:ring-2 focus:ring-emerald-600"
                            >
                              {INDONESIAN_MONTHS.map((m) => (
                                <option key={m.number} value={m.number}>
                                  {m.name}
                                </option>
                              ))}
                            </select>
                          </div>

                          <div>
                            <label className="text-[10px] text-zinc-500 dark:text-zinc-400 block mb-0.5">
                              Tahun:
                            </label>
                            <select
                              value={pickerYear}
                              onChange={(e) => setPickerYear(Number(e.target.value))}
                              className="w-full text-xs bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-md px-2 py-1.5 text-zinc-800 dark:text-zinc-100 font-medium cursor-pointer focus:outline-none focus:ring-2 focus:ring-emerald-600"
                            >
                              {yearsList.map((y) => (
                                <option key={y} value={y}>
                                  {y}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={handleApplyCustomPeriod}
                          className="w-full mt-2 py-1.5 bg-emerald-700 hover:bg-emerald-600 text-white rounded-md text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Tampilkan / Buka Periode Ini</span>
                        </button>
                      </div>

                      <div className="text-[10px] text-zinc-500 dark:text-zinc-400 bg-zinc-50 dark:bg-zinc-800/60 p-2 rounded-md border border-zinc-100 dark:border-zinc-800 flex items-start gap-1.5">
                        <Clock className="w-3 h-3 text-zinc-400 mt-0.5 shrink-0" />
                        <span>
                          Data antar-bulan tersimpan terpisah dan tidak akan saling timpa atau hilang.
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <p className="text-xs text-zinc-500 dark:text-zinc-400 flex items-center gap-1.5 flex-wrap mt-0.5">
                <Calendar className="w-3.5 h-3.5 text-zinc-400 dark:text-zinc-500 shrink-0" />
                <span>
                  Periode: 1 – {daysInMonth} {currentMonthInfo.name} {selectedPeriod.year} •{' '}
                  <strong className="text-zinc-800 dark:text-zinc-200 font-semibold tabular-nums">
                    {totalVolume.toLocaleString('id-ID')} Total Paket
                  </strong>
                </span>
                <span className="text-zinc-300 dark:text-zinc-700">•</span>
                {cloudStatus === 'synced' ? (
                  <span
                    className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700 dark:text-emerald-400"
                    title="Data tersimpan & sinkron otomatis di Server Supabase"
                  >
                    <Cloud className="w-3 h-3" />
                    <span>Cloud Sync</span>
                  </span>
                ) : cloudStatus === 'syncing' ? (
                  <span
                    className="inline-flex items-center gap-1 text-[11px] font-medium text-amber-700 dark:text-amber-400"
                    title="Menyimpan ke Server Supabase..."
                  >
                    <RefreshCw className="w-3 h-3 animate-spin" />
                    <span>Syncing...</span>
                  </span>
                ) : cloudStatus === 'error' ? (
                  <span
                    className="inline-flex items-center gap-1 text-[11px] font-medium text-rose-600 dark:text-rose-400"
                    title="Koneksi Supabase bermasalah, tersimpan di browser sementara"
                  >
                    <Cloud className="w-3 h-3" />
                    <span>Sync Offline</span>
                  </span>
                ) : (
                  <span
                    className="inline-flex items-center gap-1 text-[11px] font-medium text-zinc-400 dark:text-zinc-500"
                    title="Database Cloud belum dihubungkan"
                  >
                    <Cloud className="w-3 h-3" />
                    <span>Lokal</span>
                  </span>
                )}
              </p>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="flex items-center flex-wrap gap-1.5 sm:gap-2">
            {onCycleTheme && (
              <button
                type="button"
                onClick={onCycleTheme}
                aria-label={`Ubah tema (${themeLabel})`}
                title={`Tema: ${themeLabel} (klik untuk ganti)`}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-zinc-600 dark:text-zinc-300 bg-zinc-100/80 dark:bg-zinc-800 hover:bg-zinc-200/80 dark:hover:bg-zinc-700 border border-zinc-200 dark:border-zinc-700 rounded-lg transition-colors cursor-pointer"
              >
                {theme === 'dark' ? (
                  <Moon className="w-3.5 h-3.5 text-indigo-400" />
                ) : theme === 'light' ? (
                  <Sun className="w-3.5 h-3.5 text-amber-500" />
                ) : (
                  <Monitor className="w-3.5 h-3.5 text-zinc-500 dark:text-zinc-400" />
                )}
                <span className="hidden xl:inline">{themeLabel}</span>
              </button>
            )}

            <button
              type="button"
              onClick={onOpenSop}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-amber-900 dark:text-amber-200 bg-amber-50 dark:bg-amber-950/50 hover:bg-amber-100 dark:hover:bg-amber-900/50 border border-amber-200/80 dark:border-amber-800/70 rounded-lg transition-colors cursor-pointer"
              title="Lihat Standar Operasional Prosedur"
            >
              <BookOpen className="w-3.5 h-3.5 text-amber-700 dark:text-amber-400" />
              <span>SOP</span>
            </button>

            <button
              type="button"
              onClick={onOpenUpload}
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 text-xs font-medium text-zinc-700 dark:text-zinc-200 bg-white dark:bg-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-700 border border-zinc-200 dark:border-zinc-700 rounded-lg transition-colors cursor-pointer"
            >
              <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
              <span className="hidden sm:inline">Upload Excel</span>
              <span className="sm:hidden">Upload</span>
            </button>

            <button
              type="button"
              onClick={onOpenInput}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-600 dark:bg-emerald-600 dark:hover:bg-emerald-500 rounded-lg shadow-xs transition-colors cursor-pointer"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              <span>Input Data Harian</span>
            </button>

            <button
              type="button"
              onClick={onExportData}
              className="inline-flex items-center justify-center p-1.5 text-xs font-medium text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg border border-zinc-200 dark:border-zinc-700 transition-colors cursor-pointer"
              title="Export CSV / Laporan"
              aria-label="Export CSV"
            >
              <Download className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={onOpenClearModal}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-zinc-500 dark:text-zinc-400 hover:text-rose-700 dark:hover:text-rose-300 hover:bg-rose-50 dark:hover:bg-rose-950/50 rounded-lg border border-zinc-200 dark:border-zinc-700 hover:border-rose-200 dark:hover:border-rose-800 transition-colors cursor-pointer"
              title="Hapus / Kosongkan Seluruh Data"
            >
              <Trash2 className="w-3.5 h-3.5 text-rose-500 dark:text-rose-400" />
              <span className="hidden md:inline">Hapus Data</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};
