import React, { useMemo, useState } from 'react';
import { History, Search, Trash2, Download, Ban, RotateCcw } from 'lucide-react';
import type { SortirState } from '../../services/sortirStorage';
import { deleteTransactionById, setTransactionStatusById } from '../../services/sortirActions';

export interface HistoryScanViewProps {
  state: SortirState;
  onStateChange: (next: SortirState) => void;
  onNotify: (msg: string) => void;
}

export const HistoryScanView: React.FC<HistoryScanViewProps> = ({
  state,
  onStateChange,
  onNotify,
}) => {
  const [search, setSearch] = useState('');
  const [filterExp, setFilterExp] = useState('ALL');
  const [filterStatus, setFilterStatus] = useState<'ALL' | 'active' | 'cancelled'>('ALL');
  const [sortOrder, setSortOrder] = useState<'desc' | 'asc'>('desc');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = state.transactions.filter((t) => {
      const matchSearch =
        !q ||
        t.resi.toLowerCase().includes(q) ||
        t.staff_name.toLowerCase().includes(q) ||
        t.meja_code.toLowerCase().includes(q);
      const matchExp = filterExp === 'ALL' || t.expedisi_name === filterExp;
      const matchStatus = filterStatus === 'ALL' || t.status === filterStatus;
      return matchSearch && matchExp && matchStatus;
    });
    return sortOrder === 'desc' ? list : [...list].reverse();
  }, [state.transactions, search, filterExp, filterStatus, sortOrder]);

  const handleToggleCancel = async (id: number, resi: string, currentStatus: 'active' | 'cancelled') => {
    const nextStatus = currentStatus === 'active' ? 'cancelled' : 'active';
    const next = await setTransactionStatusById(state, id, nextStatus);
    onStateChange(next);
    onNotify(
      nextStatus === 'cancelled'
        ? `Resi ${resi} ditandai Cancelled (otomatis dikurangi dari Analitik).`
        : `Resi ${resi} dipulihkan ke Aktif.`,
    );
  };

  const handleDelete = async (id: number, resi: string) => {
    const next = await deleteTransactionById(state, id);
    onStateChange(next);
    onNotify(`Transaksi ${resi} dihapus permanen dari riwayat.`);
  };

  const handleExportCsv = () => {
    const header = ['Resi', 'Ekspedisi', 'Meja', 'Staff', 'Mode', 'Status', 'Tanggal WIB'];
    const rows = filtered.map((t) => [
      t.resi,
      t.expedisi_name,
      t.meja_code,
      t.staff_name,
      t.scan_mode,
      t.status === 'cancelled' ? 'Cancelled' : 'Aktif',
      t.wib_date,
    ]);
    const csv = [header, ...rows]
      .map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `History_Scan_Sortir_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 bg-white dark:bg-zinc-900 p-5 rounded-xl border border-zinc-200/80 dark:border-zinc-800 shadow-2xs">
        <div>
          <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-50 flex items-center gap-2">
            <History className="w-5 h-5 text-emerald-700 dark:text-emerald-400" />
            Riwayat Scan Resi ({filtered.length} Transaksi)
          </h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
            Cari nomor resi, filter ekspedisi, atau export ke CSV.
          </p>
        </div>

        <button
          type="button"
          onClick={handleExportCsv}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-zinc-700 dark:text-zinc-200 bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 rounded-lg cursor-pointer shrink-0"
        >
          <Download className="w-3.5 h-3.5" />
          Export CSV
        </button>
      </div>

      <div className="flex flex-col sm:flex-row gap-2.5 bg-white dark:bg-zinc-900 p-4 rounded-xl border border-zinc-200/80 dark:border-zinc-800">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari nomor resi, meja, atau nama staff..."
            className="w-full pl-9 pr-3 py-1.5 text-xs rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100"
          />
        </div>
        <select
          value={filterExp}
          onChange={(e) => setFilterExp(e.target.value)}
          className="px-3 py-1.5 text-xs rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100"
        >
          <option value="ALL">Semua Ekspedisi</option>
          {state.expedisi.map((e) => (
            <option key={e.id} value={e.name}>
              {e.name}
            </option>
          ))}
        </select>
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value as 'ALL' | 'active' | 'cancelled')}
          className="px-3 py-1.5 text-xs rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100"
        >
          <option value="ALL">Semua Status</option>
          <option value="active">Aktif</option>
          <option value="cancelled">Cancelled</option>
        </select>
        <select
          value={sortOrder}
          onChange={(e) => setSortOrder(e.target.value as 'desc' | 'asc')}
          className="px-3 py-1.5 text-xs rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100"
        >
          <option value="desc">Terbaru</option>
          <option value="asc">Terlama</option>
        </select>
      </div>

      <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200/80 dark:border-zinc-800 shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left tabular-nums">
            <thead className="bg-zinc-50 dark:bg-zinc-800/80 text-zinc-600 dark:text-zinc-300 border-b border-zinc-200 dark:border-zinc-800">
              <tr>
                <th className="py-3 px-3 font-semibold">Resi</th>
                <th className="py-3 px-3 font-semibold">Ekspedisi</th>
                <th className="py-3 px-3 font-semibold">Meja</th>
                <th className="py-3 px-3 font-semibold">Staff</th>
                <th className="py-3 px-3 font-semibold">Tanggal WIB</th>
                <th className="py-3 px-3 font-semibold">Status</th>
                <th className="py-3 px-3 font-semibold text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-zinc-400 dark:text-zinc-500">
                    Tidak ada transaksi yang cocok.
                  </td>
                </tr>
              ) : (
                filtered.slice(0, 200).map((t) => {
                  const isCancelled = t.status === 'cancelled';
                  return (
                  <tr
                    key={t.id}
                    className={`hover:bg-zinc-50/70 dark:hover:bg-zinc-800/40 ${isCancelled ? 'opacity-65' : ''}`}
                  >
                    <td className={`py-2.5 px-3 font-mono font-semibold text-zinc-900 dark:text-zinc-100 ${isCancelled ? 'line-through' : ''}`}>
                      {t.resi}
                    </td>
                    <td className="py-2.5 px-3 text-emerald-700 dark:text-emerald-400 font-medium">
                      {t.expedisi_name}
                    </td>
                    <td className="py-2.5 px-3 text-zinc-600 dark:text-zinc-400">{t.meja_code}</td>
                    <td className="py-2.5 px-3 text-zinc-700 dark:text-zinc-300">{t.staff_name}</td>
                    <td className="py-2.5 px-3 font-mono text-zinc-500 dark:text-zinc-400">
                      {t.wib_date}
                    </td>
                    <td className="py-2.5 px-3">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                          isCancelled
                            ? 'bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300'
                            : 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300'
                        }`}
                      >
                        {isCancelled ? 'Cancelled' : 'Aktif'}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => handleToggleCancel(t.id, t.resi, t.status)}
                          className={`p-1 rounded cursor-pointer ${
                            isCancelled
                              ? 'text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-500/10'
                              : 'text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-500/10'
                          }`}
                          title={isCancelled ? `Pulihkan ${t.resi} ke Aktif` : `Tandai ${t.resi} Cancelled`}
                        >
                          {isCancelled ? <RotateCcw className="w-3.5 h-3.5" /> : <Ban className="w-3.5 h-3.5" />}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(t.id, t.resi)}
                          className="p-1 rounded text-zinc-400 hover:text-rose-600 cursor-pointer"
                          title={`Hapus permanen ${t.resi}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
