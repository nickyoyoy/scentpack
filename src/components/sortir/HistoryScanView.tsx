import React, { useEffect, useMemo, useState } from 'react';
import { History, Search, Trash2, Download, Ban, RotateCcw, Calendar, ChevronLeft, ChevronRight } from 'lucide-react';
import { getWibDateIso, resolveTxWibDate, type SortirState } from '../../services/sortirStorage';
import { deleteTransactionById, setTransactionStatusById } from '../../services/sortirActions';

const HISTORY_PAGE_SIZE = 100;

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
  const todayIso = getWibDateIso(0);
  const yesterdayIso = getWibDateIso(1);

  const [search, setSearch] = useState('');
  const [dateFilter, setDateFilter] = useState<string>(todayIso);
  const [filterExp, setFilterExp] = useState('ALL');
  const [filterStatus, setFilterStatus] = useState<'ALL' | 'active' | 'cancelled'>('ALL');
  const [sortOrder, setSortOrder] = useState<'desc' | 'asc'>('desc');
  const [page, setPage] = useState(1);

  const dateCounts = useMemo(() => {
    let today = 0;
    let yesterday = 0;
    for (const t of state.transactions) {
      const d = resolveTxWibDate(t);
      if (d === todayIso) today += 1;
      else if (d === yesterdayIso) yesterday += 1;
    }
    return { today, yesterday, all: state.transactions.length };
  }, [state.transactions, todayIso, yesterdayIso]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = state.transactions.filter((t) => {
      const txDate = resolveTxWibDate(t);
      const matchDate = dateFilter === 'ALL' || txDate === dateFilter;
      const matchSearch =
        !q ||
        t.resi.toLowerCase().includes(q) ||
        t.staff_name.toLowerCase().includes(q) ||
        t.meja_code.toLowerCase().includes(q);
      const matchExp = filterExp === 'ALL' || t.expedisi_name === filterExp;
      const matchStatus = filterStatus === 'ALL' || t.status === filterStatus;
      return matchDate && matchSearch && matchExp && matchStatus;
    });
    return sortOrder === 'desc' ? list : [...list].reverse();
  }, [state.transactions, dateFilter, search, filterExp, filterStatus, sortOrder]);

  useEffect(() => {
    setPage(1);
  }, [dateFilter, search, filterExp, filterStatus, sortOrder]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / HISTORY_PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const visibleRows = filtered.slice(
    (safePage - 1) * HISTORY_PAGE_SIZE,
    safePage * HISTORY_PAGE_SIZE,
  );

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
      resolveTxWibDate(t),
    ]);
    const csv = [header, ...rows]
      .map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    const suffix = dateFilter === 'ALL' ? `Semua_${todayIso}` : dateFilter;
    a.download = `History_Scan_Sortir_${suffix}.csv`;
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

      <div className="bg-white dark:bg-zinc-900 p-4 rounded-xl border border-zinc-200/80 dark:border-zinc-800 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-zinc-100 dark:border-zinc-800">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setDateFilter(todayIso)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                dateFilter === todayIso
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700'
              }`}
            >
              Hari Ini ({dateCounts.today.toLocaleString('id-ID')})
            </button>
            <button
              type="button"
              onClick={() => setDateFilter(yesterdayIso)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                dateFilter === yesterdayIso
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700'
              }`}
            >
              Kemarin ({dateCounts.yesterday.toLocaleString('id-ID')})
            </button>
            <button
              type="button"
              onClick={() => setDateFilter('ALL')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                dateFilter === 'ALL'
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700'
              }`}
            >
              Semua Tanggal ({dateCounts.all.toLocaleString('id-ID')})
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

        <div className="flex flex-col sm:flex-row gap-2.5">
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
                visibleRows.map((t) => {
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
                      {resolveTxWibDate(t)}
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
        {filtered.length > HISTORY_PAGE_SIZE && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-zinc-100 dark:border-zinc-800 text-xs text-zinc-600 dark:text-zinc-400 tabular-nums">
            <span>
              Menampilkan {(safePage - 1) * HISTORY_PAGE_SIZE + 1}–{Math.min(safePage * HISTORY_PAGE_SIZE, filtered.length)} dari {filtered.length.toLocaleString('id-ID')} transaksi
            </span>
            <div className="inline-flex items-center gap-1.5">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-zinc-200 dark:border-zinc-700 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                <span>Sebelumnya</span>
              </button>
              <span className="font-mono px-2">
                {safePage} / {totalPages}
              </span>
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-zinc-200 dark:border-zinc-700 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
              >
                <span>Berikutnya</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
