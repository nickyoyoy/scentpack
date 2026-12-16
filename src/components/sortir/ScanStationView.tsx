import React, { useMemo, useRef, useState } from 'react';
import { ScanBarcode, Zap, XCircle, CheckCircle2, AlertTriangle, Package } from 'lucide-react';
import { getStaffForMeja, getWibDateIso, type SortirState } from '../../services/sortirStorage';
import { performCancelScan, performScan } from '../../services/sortirActions';

export interface ScanStationViewProps {
  state: SortirState;
  onStateChange: (next: SortirState) => void;
  onNotify: (msg: string) => void;
}

export const ScanStationView: React.FC<ScanStationViewProps> = ({
  state,
  onStateChange,
  onNotify,
}) => {
  const [scanMode, setScanMode] = useState<'normal' | 'auto' | 'cancel'>('normal');
  const [selectedMeja, setSelectedMeja] = useState<number>(1);
  const [resiInput, setResiInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const todayIso = getWibDateIso();

  const todayScans = useMemo(
    () => state.transactions.filter((t) => t.status === 'active' && t.wib_date === todayIso),
    [state.transactions, todayIso],
  );

  const byExpedisi = useMemo(() => {
    const map = new Map<string, number>();
    for (const tx of todayScans) {
      map.set(tx.expedisi_name, (map.get(tx.expedisi_name) ?? 0) + 1);
    }
    return [...map.entries()].sort((a, b) => b[1] - a[1]);
  }, [todayScans]);

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (busy || !resiInput.trim()) return;
    setBusy(true);
    try {
      const result =
        scanMode === 'cancel'
          ? await performCancelScan(state, resiInput)
          : await performScan(state, resiInput, selectedMeja, scanMode);

      setFeedback({ ok: result.ok, text: result.message });
      if (result.ok && result.nextState) {
        onStateChange(result.nextState);
        onNotify(result.message);
        setResiInput('');
      } else if (!result.ok) {
        setResiInput('');
      }
    } finally {
      setBusy(false);
      setTimeout(() => inputRef.current?.focus(), 20);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Card: Scanner Input */}
      <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200/80 dark:border-zinc-800 p-5 shadow-2xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-zinc-100 dark:border-zinc-800 pb-4">
          <div>
            <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-50 flex items-center gap-2">
              <ScanBarcode className="w-5 h-5 text-emerald-700 dark:text-emerald-400" />
              Scan Station Paket Keluar
            </h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
              Pilih meja &amp; scan resi — otomatis mendeteksi 18 ekspedisi dan masuk ke analitik ScentPack.
            </p>
          </div>

          <div className="flex items-center bg-zinc-100 dark:bg-zinc-800 p-1 rounded-lg text-xs">
            <button
              type="button"
              onClick={() => setScanMode('normal')}
              className={`px-3 py-1.5 rounded-md font-medium transition-colors cursor-pointer ${
                scanMode === 'normal'
                  ? 'bg-white dark:bg-zinc-700 text-zinc-900 dark:text-zinc-50 shadow-2xs'
                  : 'text-zinc-600 dark:text-zinc-400'
              }`}
            >
              Normal
            </button>
            <button
              type="button"
              onClick={() => setScanMode('auto')}
              className={`px-3 py-1.5 rounded-md font-medium transition-colors cursor-pointer flex items-center gap-1 ${
                scanMode === 'auto'
                  ? 'bg-emerald-700 text-white shadow-2xs'
                  : 'text-zinc-600 dark:text-zinc-400'
              }`}
            >
              <Zap className="w-3.5 h-3.5" />
              Auto-Scan
            </button>
            <button
              type="button"
              onClick={() => setScanMode('cancel')}
              className={`px-3 py-1.5 rounded-md font-medium transition-colors cursor-pointer flex items-center gap-1 ${
                scanMode === 'cancel'
                  ? 'bg-rose-600 text-white shadow-2xs'
                  : 'text-zinc-600 dark:text-zinc-400'
              }`}
            >
              <XCircle className="w-3.5 h-3.5" />
              Batal Resi
            </button>
          </div>
        </div>

        {/* Meja Selector */}
        {scanMode !== 'cancel' && (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
            {[1, 2, 3, 4].map((pos) => {
              const staff = getStaffForMeja(pos, state.mejaSlots);
              const active = selectedMeja === pos;
              return (
                <button
                  key={pos}
                  type="button"
                  onClick={() => {
                    setSelectedMeja(pos);
                    inputRef.current?.focus();
                  }}
                  className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                    active
                      ? 'border-emerald-600 bg-emerald-50/70 dark:bg-emerald-950/40 ring-1 ring-emerald-600'
                      : 'border-zinc-200 dark:border-zinc-800 bg-zinc-50/60 dark:bg-zinc-800/40 hover:border-zinc-300 dark:hover:border-zinc-700'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-zinc-900 dark:text-zinc-100">
                      Meja {pos}
                    </span>
                    {active && (
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-700 text-white font-semibold">
                        Aktif
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-1 truncate">
                    {staff.length > 0 ? staff.join(', ') : 'Belum ada staff'}
                  </p>
                </button>
              );
            })}
          </div>
        )}

        {/* Scan Input Form */}
        <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2.5">
          <input
            ref={inputRef}
            type="text"
            value={resiInput}
            onChange={(e) => setResiInput(e.target.value)}
            autoFocus
            placeholder={
              scanMode === 'cancel'
                ? 'Scan atau ketik nomor resi yang ingin dibatalkan...'
                : `Scan barcode resi untuk Meja ${selectedMeja} (tekan Enter)...`
            }
            className={`flex-1 px-4 py-3 text-sm font-mono rounded-xl border bg-zinc-50 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 ${
              scanMode === 'cancel'
                ? 'border-rose-300 dark:border-rose-800 focus:ring-rose-500/30'
                : 'border-zinc-300 dark:border-zinc-700 focus:ring-emerald-600/30 focus:border-emerald-600'
            }`}
          />
          <button
            type="submit"
            disabled={busy || !resiInput.trim()}
            className={`px-5 py-3 rounded-xl text-xs font-semibold text-white transition-colors cursor-pointer disabled:opacity-50 ${
              scanMode === 'cancel'
                ? 'bg-rose-600 hover:bg-rose-500'
                : 'bg-emerald-700 hover:bg-emerald-600'
            }`}
          >
            {busy ? 'Memproses...' : scanMode === 'cancel' ? 'Batalkan Resi' : 'Simpan Scan'}
          </button>
        </form>

        {/* Feedback Alert */}
        {feedback && (
          <div
            className={`p-3 rounded-xl border text-xs font-medium flex items-center gap-2 ${
              feedback.ok
                ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300'
                : 'bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-300'
            }`}
          >
            {feedback.ok ? (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            ) : (
              <AlertTriangle className="w-4 h-4 shrink-0" />
            )}
            <span>{feedback.text}</span>
          </div>
        )}
      </div>

      {/* Bottom Grid: Live Summary & Recent Scans */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200/80 dark:border-zinc-800 p-5 shadow-2xs">
          <div className="flex items-center justify-between pb-3 border-b border-zinc-100 dark:border-zinc-800 mb-3">
            <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-50 flex items-center gap-2">
              <Package className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
              Scan Hari Ini ({todayIso})
            </h3>
            <span className="font-mono font-bold text-base text-emerald-700 dark:text-emerald-400 tabular-nums">
              {todayScans.length} pkt
            </span>
          </div>
          {byExpedisi.length === 0 ? (
            <p className="text-xs text-zinc-400 dark:text-zinc-500 py-6 text-center">
              Belum ada resi di-scan hari ini.
            </p>
          ) : (
            <div className="space-y-2">
              {byExpedisi.map(([name, count]) => (
                <div
                  key={name}
                  className="flex items-center justify-between px-3 py-2 rounded-lg bg-zinc-50 dark:bg-zinc-800/60 text-xs"
                >
                  <span className="font-semibold text-zinc-800 dark:text-zinc-200">{name}</span>
                  <span className="font-mono font-bold text-zinc-900 dark:text-zinc-100 tabular-nums">
                    {count}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-7 bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200/80 dark:border-zinc-800 p-5 shadow-2xs">
          <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-50 pb-3 border-b border-zinc-100 dark:border-zinc-800 mb-3">
            15 Scan Terakhir
          </h3>
          {state.transactions.length === 0 ? (
            <p className="text-xs text-zinc-400 dark:text-zinc-500 py-6 text-center">
              Riwayat scan masih kosong.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left tabular-nums">
                <thead className="text-zinc-500 dark:text-zinc-400 border-b border-zinc-200 dark:border-zinc-800">
                  <tr>
                    <th className="py-2 px-2">Resi</th>
                    <th className="py-2 px-2">Ekspedisi</th>
                    <th className="py-2 px-2">Meja</th>
                    <th className="py-2 px-2 text-right">Tanggal</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                  {state.transactions.slice(0, 15).map((tx) => (
                    <tr key={tx.id}>
                      <td className="py-2 px-2 font-mono font-semibold text-zinc-900 dark:text-zinc-100">
                        {tx.resi}
                      </td>
                      <td className="py-2 px-2 text-emerald-700 dark:text-emerald-400 font-medium">
                        {tx.expedisi_name}
                      </td>
                      <td className="py-2 px-2 text-zinc-600 dark:text-zinc-400">{tx.meja_code}</td>
                      <td className="py-2 px-2 text-right font-mono text-zinc-500 dark:text-zinc-400">
                        {tx.wib_date}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
