import React, { useMemo, useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  Download,
  Lock,
  Package,
  Clock,
  Truck,
  Search,
} from 'lucide-react';
import { buildMonitoringSnapshot, type SortirState } from '../../services/sortirStorage';
import { finalizeMonitoringDay, updateMonitoringField } from '../../services/sortirActions';

export interface MonitoringSortirViewProps {
  state: SortirState;
  onStateChange: (next: SortirState) => void;
  onNotify: (msg: string) => void;
}

export const MonitoringSortirView: React.FC<MonitoringSortirViewProps> = ({
  state,
  onStateChange,
  onNotify,
}) => {
  const [finalizing, setFinalizing] = useState(false);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'LENGKAP' | 'MENUNGGU' | 'BELUM'>('ALL');
  const snap = useMemo(() => buildMonitoringSnapshot(state), [state]);

  const filteredRows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return snap.rows.filter((r) => {
      const matchName = !q || r.name.toLowerCase().includes(q);
      const matchStatus = statusFilter === 'ALL' || r.status === statusFilter;
      return matchName && matchStatus;
    });
  }, [snap.rows, search, statusFilter]);

  const pickupRate =
    snap.summary.totalPaketTerkumpul > 0
      ? ((snap.summary.totalSudahDiPickup / snap.summary.totalPaketTerkumpul) * 100).toFixed(1)
      : '0';
  const carryRate =
    snap.summary.totalPaketTerkumpul > 0
      ? ((snap.summary.totalSisaPaketGudang / snap.summary.totalPaketTerkumpul) * 100).toFixed(1)
      : '0';

  const handleNumberChange = async (
    expedisiId: number,
    field: 'sisa_awal' | 'pickup_1' | 'pickup_2',
    raw: string,
  ) => {
    const trimmed = raw.trim();
    if (field === 'sisa_awal') {
      const val = Math.max(0, parseInt(trimmed || '0', 10) || 0);
      const next = await updateMonitoringField(state, expedisiId, { sisa_awal: val });
      onStateChange(next);
    } else {
      const val = trimmed === '' ? null : Math.max(0, parseInt(trimmed, 10) || 0);
      const next = await updateMonitoringField(state, expedisiId, { [field]: val });
      onStateChange(next);
    }
  };

  const handleFinalize = async () => {
    if (finalizing || snap.isAlreadyFinalized) return;
    setFinalizing(true);
    try {
      const res = await finalizeMonitoringDay(state);
      onNotify(res.message);
      if (res.ok && res.nextState) {
        onStateChange(res.nextState);
      }
    } finally {
      setFinalizing(false);
    }
  };

  const handleExportCsv = () => {
    const header = ['Ekspedisi', 'Sisa Awal', 'Scan Hari Ini', 'Terkumpul', 'Pickup 1', 'Pickup 2', 'Sisa Akhir', 'Status'];
    const rows = snap.rows.map((r) => [
      r.name,
      r.sisa_awal,
      r.scan_hari_ini,
      r.total_tersedia,
      r.pickup_1 ?? '',
      r.pickup_2 ?? '',
      r.sisa_akhir,
      r.status,
    ]);
    const csv = [header, ...rows].map((r) => r.join(',')).join('\n');
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Monitoring_Sortir_${snap.operationalDate}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Page Header & Action Buttons (matching gudang-sortir) */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50 tracking-tight">
              Monitoring Sortir Station
            </h2>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-100 dark:bg-indigo-950/70 text-indigo-900 dark:text-indigo-200 text-xs font-semibold">
              <Calendar className="w-3.5 h-3.5" />
              <span>{snap.operationalDate}</span>
            </span>
          </div>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Kontrol real-time serah terima pick up kurir (Maks. 2x/hari) dan rekonsiliasi saldo sisa paket gudang
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleFinalize}
            disabled={finalizing || snap.isAlreadyFinalized}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 hover:bg-zinc-50 dark:hover:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 transition-all shadow-xs text-xs font-semibold disabled:opacity-50 cursor-pointer"
          >
            <Lock className="w-4 h-4" />
            <span>
              {snap.isAlreadyFinalized
                ? 'Operasional Sudah Difinalisasi'
                : finalizing
                  ? 'Menyimpan...'
                  : 'Finalisasi & Simpan Sisa Paket'}
            </span>
          </button>

          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white transition-all shadow-xs text-xs font-semibold cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Export Laporan</span>
          </button>
        </div>
      </div>

      {/* 4 Bento Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-zinc-900 p-5 rounded-xl shadow-xs border border-zinc-200/80 dark:border-zinc-800 flex flex-col justify-between overflow-hidden">
          <div className="flex items-start justify-between mb-3">
            <span className="text-[11px] uppercase tracking-wider text-zinc-500 dark:text-zinc-400 font-semibold">
              Total Paket Terkumpul
            </span>
            <div className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 flex items-center justify-center">
              <Package className="w-4 h-4" />
            </div>
          </div>
          <div>
            <div className="flex items-baseline gap-2 mb-1">
              <span className="text-3xl font-bold text-zinc-900 dark:text-zinc-50 tabular-nums">
                {snap.summary.totalPaketTerkumpul.toLocaleString('id-ID')}
              </span>
              <span className="text-xs text-zinc-500">Paket</span>
            </div>
            <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
              Akumulasi Sisa Awal + Scan Hari Ini
            </p>
          </div>
          <div className="mt-4 pt-3 bg-zinc-50 dark:bg-zinc-800/50 -mx-5 -mb-5 px-5 py-2.5 flex items-center justify-between text-[11px] text-zinc-500 dark:text-zinc-400 border-t border-zinc-100 dark:border-zinc-800">
            <span>
              Sisa Awal: <strong className="text-zinc-900 dark:text-zinc-100 tabular-nums">{snap.summary.totalSisaAwal}</strong>
            </span>
            <span>
              Scan Hari Ini: <strong className="text-zinc-900 dark:text-zinc-100 tabular-nums">{snap.summary.totalScanHariIni}</strong>
            </span>
          </div>
        </div>

        <div className="bg-white dark:bg-zinc-900 p-5 rounded-xl shadow-xs border border-zinc-200/80 dark:border-zinc-800 flex flex-col justify-between overflow-hidden">
          <div className="flex items-start justify-between mb-3">
            <span className="text-[11px] uppercase tracking-wider text-zinc-500 dark:text-zinc-400 font-semibold">
              Total Sudah Di-Pick Up
            </span>
            <div className="w-8 h-8 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div>
            <div className="flex items-baseline gap-2 mb-1">
              <span className="text-3xl font-bold text-indigo-600 dark:text-indigo-400 tabular-nums">
                {snap.summary.totalSudahDiPickup.toLocaleString('id-ID')}
              </span>
              <span className="text-xs text-zinc-500">Paket</span>
            </div>
            <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
              Akumulasi Pick Up 1 + Pick Up 2 hari ini
            </p>
          </div>
          <div className="mt-4 pt-3 bg-zinc-50 dark:bg-zinc-800/50 -mx-5 -mb-5 px-5 py-2.5 flex items-center justify-between text-[11px] text-zinc-500 dark:text-zinc-400 border-t border-zinc-100 dark:border-zinc-800">
            <span>Tingkat Serah Terima</span>
            <span className="font-semibold text-indigo-600 dark:text-indigo-400 tabular-nums">
              {pickupRate}% Selesai
            </span>
          </div>
        </div>

        <div className="bg-white dark:bg-zinc-900 p-5 rounded-xl shadow-xs border border-zinc-200/80 dark:border-zinc-800 flex flex-col justify-between overflow-hidden">
          <div className="flex items-start justify-between mb-3">
            <span className="text-[11px] uppercase tracking-wider text-zinc-500 dark:text-zinc-400 font-semibold">
              Total Sisa Paket di Gudang
            </span>
            <div className="w-8 h-8 rounded-lg bg-orange-50 dark:bg-orange-950/50 text-orange-700 dark:text-orange-400 flex items-center justify-center">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div>
            <div className="flex items-baseline gap-2 mb-1">
              <span className="text-3xl font-bold text-orange-700 dark:text-orange-400 tabular-nums">
                {snap.summary.totalSisaPaketGudang.toLocaleString('id-ID')}
              </span>
              <span className="text-xs text-zinc-500">Paket</span>
            </div>
            <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
              Siap dibawa ke operasional hari berikutnya
            </p>
          </div>
          <div className="mt-4 pt-3 bg-zinc-50 dark:bg-zinc-800/50 -mx-5 -mb-5 px-5 py-2.5 flex items-center justify-between text-[11px] text-zinc-500 dark:text-zinc-400 border-t border-zinc-100 dark:border-zinc-800">
            <span className="text-orange-700 dark:text-orange-400">Carry-over Besok</span>
            <span className="font-semibold text-orange-700 dark:text-orange-400 tabular-nums">
              {carryRate}% Volume
            </span>
          </div>
        </div>

        <div className="bg-white dark:bg-zinc-900 p-5 rounded-xl shadow-xs border border-zinc-200/80 dark:border-zinc-800 flex flex-col justify-between overflow-hidden">
          <div className="flex items-start justify-between mb-3">
            <span className="text-[11px] uppercase tracking-wider text-zinc-500 dark:text-zinc-400 font-semibold">
              Status Pick Up Ekspedisi
            </span>
            <div className="w-8 h-8 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
              <Truck className="w-4 h-4" />
            </div>
          </div>
          <div>
            <div className="flex items-baseline gap-2 mb-1">
              <span className="text-3xl font-bold text-zinc-900 dark:text-zinc-50 tabular-nums">
                {snap.summary.ekspedisiLengkap + snap.summary.ekspedisiMenunggu} / {snap.rows.length}
              </span>
              <span className="text-xs text-zinc-500">Ekspedisi</span>
            </div>
            <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
              Maksimal 2x Pick Up per ekspedisi / hari
            </p>
          </div>
          <div className="mt-4 pt-3 bg-zinc-50 dark:bg-zinc-800/50 -mx-5 -mb-5 px-5 py-2.5 flex items-center justify-between text-[11px] text-zinc-500 dark:text-zinc-400 border-t border-zinc-100 dark:border-zinc-800">
            <span>
              Lengkap (2/2): <strong className="text-zinc-900 dark:text-zinc-100 tabular-nums">{snap.summary.ekspedisiLengkap}</strong>
            </span>
            <span>
              Parsial/Belum: <strong className="text-zinc-900 dark:text-zinc-100 tabular-nums">{snap.summary.ekspedisiMenunggu + snap.summary.ekspedisiBelum}</strong>
            </span>
          </div>
        </div>
      </div>

      {/* Main Monitoring Table */}
      <div className="bg-white dark:bg-zinc-900 rounded-xl shadow-xs border border-zinc-200/80 dark:border-zinc-800 overflow-hidden">
        <div className="p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-zinc-200 dark:border-zinc-800">
          <div>
            <h3 className="text-base font-semibold text-zinc-900 dark:text-zinc-50">
              Monitoring Sortir Station - Kontrol Pick Up &amp; Sisa Paket
            </h3>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Rekapitulasi otomatis mutasi paket per mitra ekspedisi terdaftar.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative min-w-[200px]">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari ekspedisi..."
                className="w-full pl-9 pr-3 py-1.5 text-xs rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100"
              />
            </div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)}
              className="px-3 py-1.5 text-xs rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100"
            >
              <option value="ALL">Semua Status</option>
              <option value="LENGKAP">Lengkap (2/2)</option>
              <option value="MENUNGGU">Menunggu (1/2)</option>
              <option value="BELUM">Belum (0/2)</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left tabular-nums">
            <thead className="bg-zinc-50 dark:bg-zinc-800/80 text-zinc-600 dark:text-zinc-300 border-b border-zinc-200 dark:border-zinc-800 uppercase tracking-wider">
              <tr>
                <th className="py-3 px-4 font-semibold">Ekspedisi</th>
                <th className="py-3 px-4 font-semibold text-right">Sisa Awal</th>
                <th className="py-3 px-4 font-semibold text-right">Scan Baru</th>
                <th className="py-3 px-4 font-semibold text-right">Terkumpul</th>
                <th className="py-3 px-4 font-semibold text-right">Pickup 1</th>
                <th className="py-3 px-4 font-semibold text-right">Pickup 2</th>
                <th className="py-3 px-4 font-semibold text-right">Sisa Akhir</th>
                <th className="py-3 px-4 font-semibold text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
              {filteredRows.map((r) => (
                <tr key={r.expedisi_id} className="hover:bg-zinc-50/70 dark:hover:bg-zinc-800/40">
                  <td className="py-2.5 px-4 font-semibold text-zinc-900 dark:text-zinc-100">
                    {r.name}
                  </td>
                  <td className="py-2.5 px-4 text-right">
                    <input
                      type="number"
                      min={0}
                      value={r.sisa_awal}
                      onChange={(e) => handleNumberChange(r.expedisi_id, 'sisa_awal', e.target.value)}
                      className="w-16 px-2 py-1 text-right font-mono rounded border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100"
                    />
                  </td>
                  <td className="py-2.5 px-4 text-right font-mono font-semibold text-indigo-600 dark:text-indigo-400">
                    {r.scan_hari_ini}
                  </td>
                  <td className="py-2.5 px-4 text-right font-mono font-bold text-zinc-900 dark:text-zinc-100">
                    {r.total_tersedia}
                  </td>
                  <td className="py-2.5 px-4 text-right">
                    <input
                      type="number"
                      min={0}
                      placeholder="-"
                      value={r.pickup_1 ?? ''}
                      onChange={(e) => handleNumberChange(r.expedisi_id, 'pickup_1', e.target.value)}
                      className="w-16 px-2 py-1 text-right font-mono rounded border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100"
                    />
                  </td>
                  <td className="py-2.5 px-4 text-right">
                    <input
                      type="number"
                      min={0}
                      placeholder="-"
                      value={r.pickup_2 ?? ''}
                      onChange={(e) => handleNumberChange(r.expedisi_id, 'pickup_2', e.target.value)}
                      className="w-16 px-2 py-1 text-right font-mono rounded border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100"
                    />
                  </td>
                  <td className="py-2.5 px-4 text-right font-mono font-bold text-zinc-900 dark:text-zinc-100">
                    {r.sisa_akhir}
                  </td>
                  <td className="py-2.5 px-4 text-center">
                    <span
                      className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-semibold ${
                        r.status === 'LENGKAP'
                          ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300'
                          : r.status === 'MENUNGGU'
                            ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/70 dark:text-amber-300'
                            : 'bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400'
                      }`}
                    >
                      {r.status}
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
