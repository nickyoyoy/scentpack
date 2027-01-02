import React, { useMemo, useState } from 'react';
import { RefreshCw, FileSpreadsheet, Calendar } from 'lucide-react';
import * as XLSX from 'xlsx';
import { getStaffForMeja, getWibDateIso, resolveTxWibDate, type SortirState } from '../../services/sortirStorage';

export interface LaporanPackingViewProps {
  state: SortirState;
  onRefresh: () => void;
  onNotify: (msg: string) => void;
}

export const LaporanPackingView: React.FC<LaporanPackingViewProps> = ({
  state,
  onRefresh,
  onNotify,
}) => {
  const todayIso = getWibDateIso(0);
  const yesterdayIso = getWibDateIso(1);
  const [dateFilter, setDateFilter] = useState<string>(todayIso);

  const report = useMemo(() => {
    const active = state.transactions.filter(
      (t) => t.status === 'active' && (dateFilter === 'ALL' || resolveTxWibDate(t) === dateFilter),
    );
    const totalPacking = active.length;

    let sampleJnt = 0;
    let sampleJne = 0;
    let cssCount = 0;

    for (const tx of active) {
      const r = tx.resi.toUpperCase();
      const exp = tx.expedisi_name.toUpperCase();
      if ((exp.includes('J&T') || exp.includes('JNT')) && r.startsWith('113')) {
        sampleJnt += 1;
      } else if (r.startsWith('1CSS')) {
        sampleJne += 1;
      } else if (r.startsWith('CSS') || r.startsWith('256') || r.startsWith('259')) {
        cssCount += 1;
      }
    }

    const totalSample = sampleJnt + sampleJne;
    const privilegeCards = Math.max(0, totalPacking - (totalSample + cssCount));

    const posReports = [1, 2, 3, 4].map((pos) => {
      const staff = getStaffForMeja(pos, state.mejaSlots);
      const count = active.filter((t) => t.pos_number === pos).length;
      return {
        pos,
        name: `Meja ${pos}`,
        code: `M${pos}`,
        staff,
        staffCount: staff.length,
        totalPacking: count,
      };
    });

    return {
      totalPacking,
      sampleJnt,
      sampleJne,
      totalSample,
      cssCount,
      privilegeCards,
      posReports,
    };
  }, [state.transactions, state.mejaSlots, dateFilter]);

  const handleExportExcel = () => {
    const wb = XLSX.utils.book_new();
    const periodLabel = dateFilter === 'ALL' ? 'Semua Tanggal' : dateFilter;
    const summaryRows = [
      ['Laporan Packing & Kinerja Meja', periodLabel],
      ['Pesanan Selesai', report.totalPacking],
      ['Total Sample', report.totalSample],
      ['Sample JNT (113)', report.sampleJnt],
      ['Sample JNE (1CSS)', report.sampleJne],
      ['CSS / SCLUB (JNE)', report.cssCount],
      ['Total Packing', report.totalPacking],
      ['Total Privilege Card', report.privilegeCards],
    ];
    const mejaRows = [
      ['No', 'Meja', 'Daftar Staf', 'Jumlah Staf', 'Total Packing'],
      ...report.posReports.map((p, idx) => [
        idx + 1,
        p.name,
        p.staff.join(', ') || '-',
        p.staffCount,
        p.totalPacking,
      ]),
    ];

    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(summaryRows), 'Ringkasan');
    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(mejaRows), 'Kinerja Meja');
    const fileDate = dateFilter === 'ALL' ? `Semua_${todayIso}` : dateFilter;
    XLSX.writeFile(wb, `Laporan_Packing_ScentPack_${fileDate}.xlsx`);
    onNotify('Laporan Excel berhasil diunduh.');
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50 tracking-tight">
            Laporan Packing &amp; Kinerja Meja
          </h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
            Rekapitulasi beban pos operasional berdasarkan penugasan staf aktif
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              onRefresh();
              onNotify('Data laporan diperbarui.');
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-800 dark:text-zinc-100 text-xs font-semibold transition-colors cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Perbarui</span>
          </button>

          <button
            type="button"
            onClick={handleExportExcel}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-sm transition-colors cursor-pointer"
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span>Export Excel</span>
          </button>
        </div>
      </div>

      {/* Filter Tanggal Laporan */}
      <div className="bg-white dark:bg-zinc-900 p-3.5 rounded-2xl border border-zinc-200/80 dark:border-zinc-800 shadow-2xs flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setDateFilter(todayIso)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
              dateFilter === todayIso
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700'
            }`}
          >
            Hari Ini ({todayIso})
          </button>
          <button
            type="button"
            onClick={() => setDateFilter(yesterdayIso)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
              dateFilter === yesterdayIso
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700'
            }`}
          >
            Kemarin ({yesterdayIso})
          </button>
          <button
            type="button"
            onClick={() => setDateFilter('ALL')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
              dateFilter === 'ALL'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700'
            }`}
          >
            Semua Tanggal
          </button>
        </div>

        <label className="inline-flex items-center gap-1.5 text-xs text-zinc-600 dark:text-zinc-400">
          <Calendar className="w-3.5 h-3.5" />
          <span>Pilih Tanggal:</span>
          <input
            type="date"
            value={dateFilter === 'ALL' ? '' : dateFilter}
            onChange={(e) => setDateFilter(e.target.value || 'ALL')}
            className="px-2.5 py-1 text-xs rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 font-mono"
          />
        </label>
      </div>

      {/* 5 Summary KPI Cards (matching gudang-sortir) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        <div className="bg-white dark:bg-zinc-900 p-5 rounded-2xl border border-zinc-200/80 dark:border-zinc-800 shadow-2xs flex flex-col justify-between">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            Pesanan Selesai
          </span>
          <div className="text-3xl font-bold text-zinc-900 dark:text-zinc-50 mt-3 tabular-nums">
            {report.totalPacking.toLocaleString('id-ID')}
          </div>
        </div>

        <div className="bg-white dark:bg-zinc-900 p-5 rounded-2xl border border-zinc-200/80 dark:border-zinc-800 shadow-2xs flex flex-col justify-between">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            Total Sample
          </span>
          <div className="mt-2">
            <div className="text-3xl font-bold text-zinc-900 dark:text-zinc-50 tabular-nums">
              {report.totalSample.toLocaleString('id-ID')}
            </div>
            <p className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400 mt-1 tabular-nums">
              JNT: <strong>{report.sampleJnt}</strong> • JNE: <strong>{report.sampleJne}</strong>
            </p>
          </div>
        </div>

        <div className="bg-white dark:bg-zinc-900 p-5 rounded-2xl border border-zinc-200/80 dark:border-zinc-800 shadow-2xs flex flex-col justify-between">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            CSS / SCLUB (JNE)
          </span>
          <div className="text-3xl font-bold text-zinc-900 dark:text-zinc-50 mt-3 tabular-nums">
            {report.cssCount.toLocaleString('id-ID')}
          </div>
        </div>

        <div className="bg-gradient-to-br from-indigo-600 to-blue-700 p-5 rounded-2xl shadow-md text-white flex flex-col justify-between">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-indigo-100">
            Total Packing
          </span>
          <div className="text-3xl font-bold mt-3 tabular-nums">
            {report.totalPacking.toLocaleString('id-ID')}
          </div>
        </div>

        <div className="bg-white dark:bg-zinc-900 p-5 rounded-2xl border border-zinc-200/80 dark:border-zinc-800 shadow-2xs flex flex-col justify-between col-span-2 sm:col-span-1">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            Total Privilege Card
          </span>
          <div className="text-3xl font-bold text-zinc-900 dark:text-zinc-50 mt-3 tabular-nums">
            {report.privilegeCards.toLocaleString('id-ID')}
          </div>
        </div>
      </div>

      {/* Table: Laporan Kinerja Meja / Pos Kerja */}
      <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200/80 dark:border-zinc-800 shadow-2xs overflow-hidden">
        <div className="p-5 border-b border-zinc-200 dark:border-zinc-800">
          <h3 className="text-base font-bold text-zinc-900 dark:text-zinc-50">
            Laporan Kinerja Meja / Pos Kerja
          </h3>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
            Rekapitulasi output sortir paket per meja dan staf aktif
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left tabular-nums">
            <thead className="bg-zinc-50 dark:bg-zinc-800/70 text-zinc-500 dark:text-zinc-400 uppercase tracking-wider border-b border-zinc-200 dark:border-zinc-800">
              <tr>
                <th className="py-3 px-4 font-semibold w-14 text-center">No</th>
                <th className="py-3 px-4 font-semibold">Meja</th>
                <th className="py-3 px-4 font-semibold">Daftar Staf</th>
                <th className="py-3 px-4 font-semibold text-center">Jumlah Staf</th>
                <th className="py-3 px-4 font-semibold text-right">Total Packing</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
              {report.posReports.map((p, idx) => (
                <tr key={p.pos} className="hover:bg-zinc-50/70 dark:hover:bg-zinc-800/40">
                  <td className="py-3.5 px-4 text-center font-mono text-zinc-500">{idx + 1}</td>
                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-2.5">
                      <span className="w-7 h-7 rounded-lg bg-indigo-600 text-white font-bold text-[11px] flex items-center justify-center shrink-0">
                        {p.code}
                      </span>
                      <span className="font-semibold text-zinc-900 dark:text-zinc-100">
                        {p.name}
                      </span>
                    </div>
                  </td>
                  <td className="py-3.5 px-4 text-zinc-700 dark:text-zinc-300">
                    {p.staff.length > 0 ? (
                      p.staff.join(', ')
                    ) : (
                      <span className="italic text-zinc-400 dark:text-zinc-500">
                        Belum ada staf ditugaskan
                      </span>
                    )}
                  </td>
                  <td className="py-3.5 px-4 text-center">
                    <span className="inline-flex items-center justify-center min-w-[28px] px-2 py-0.5 rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 font-semibold">
                      {p.staffCount}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <span className="inline-flex items-center justify-center min-w-[44px] px-2.5 py-1 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 font-mono font-bold">
                      {p.totalPacking.toLocaleString('id-ID')}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
