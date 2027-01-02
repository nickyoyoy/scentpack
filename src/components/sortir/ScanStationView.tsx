import React, { useMemo, useRef, useState } from 'react';
import {
  QrCode,
  Lock,
  LockOpen,
  XCircle,
  ShoppingCart,
  PieChart,
  Package,
  Download,
  CheckCircle2,
  AlertTriangle,
  Info,
  Camera,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { getWibDateIso, resolveTxWibDate, type SortirState } from '../../services/sortirStorage';
import { performCancelScan, performScan } from '../../services/sortirActions';
import { triggerScanFeedback, unlockScanAudio } from '../../utils/scanFeedback';
import { CameraBarcodeScanner } from './CameraBarcodeScanner';

const MEJA_STORAGE_KEY = 'scentpack_last_meja_v1';
const LOCK_STORAGE_KEY = 'scentpack_meja_locked_v1';
const SOUND_STORAGE_KEY = 'scentpack_sound_enabled_v1';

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
  const [resiInput, setResiInput] = useState('');
  const [isAutoMode, setIsAutoMode] = useState(() => {
    try {
      return localStorage.getItem(LOCK_STORAGE_KEY) === '1';
    } catch {
      return false;
    }
  });
  const [mejaInput, setMejaInput] = useState(() => {
    try {
      if (localStorage.getItem(LOCK_STORAGE_KEY) === '1') {
        const saved = localStorage.getItem(MEJA_STORAGE_KEY);
        if (saved && ['1', '2', '3', '4'].includes(saved)) return saved;
      }
      return '';
    } catch {
      return '';
    }
  });
  const [cancelInput, setCancelInput] = useState('');
  const [soundEnabled, setSoundEnabled] = useState(() => {
    try {
      return localStorage.getItem(SOUND_STORAGE_KEY) !== '0';
    } catch {
      return true;
    }
  });
  const [cameraOpen, setCameraOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  const stateRef = useRef(state);
  stateRef.current = state;

  const resiRef = useRef<HTMLInputElement>(null);
  const mejaRef = useRef<HTMLInputElement>(null);
  const cancelRef = useRef<HTMLInputElement>(null);

  const todayIso = getWibDateIso();

  const todayScans = useMemo(
    () => state.transactions.filter((t) => t.status === 'active' && resolveTxWibDate(t) === todayIso),
    [state.transactions, todayIso],
  );

  const byExpedisi = useMemo(() => {
    const map = new Map<string, number>();
    for (const tx of todayScans) {
      map.set(tx.expedisi_name, (map.get(tx.expedisi_name) ?? 0) + 1);
    }
    return [...map.entries()].sort((a, b) => b[1] - a[1]);
  }, [todayScans]);

  const handleToggleAuto = () => {
    unlockScanAudio();
    if (!isAutoMode) {
      const m = parseInt(mejaInput.trim(), 10);
      if (![1, 2, 3, 4].includes(m)) {
        setFeedback({ ok: false, text: 'Isi nomor meja (1, 2, 3, atau 4) sebelum mengunci mode Auto.' });
        mejaRef.current?.focus();
        return;
      }
      setIsAutoMode(true);
      try {
        localStorage.setItem(MEJA_STORAGE_KEY, String(m));
        localStorage.setItem(LOCK_STORAGE_KEY, '1');
      } catch {
        // ignore
      }
      resiRef.current?.focus();
    } else {
      setIsAutoMode(false);
      try {
        localStorage.setItem(LOCK_STORAGE_KEY, '0');
        localStorage.removeItem(MEJA_STORAGE_KEY);
      } catch {
        // ignore
      }
    }
  };

  const handleToggleSound = () => {
    unlockScanAudio();
    setSoundEnabled((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(SOUND_STORAGE_KEY, next ? '1' : '0');
      } catch {
        // ignore
      }
      return next;
    });
  };

  const handleScanSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    unlockScanAudio();
    if (busy || !resiInput.trim()) return;
    const pos = parseInt(mejaInput.trim(), 10);
    if (![1, 2, 3, 4].includes(pos)) {
      setFeedback({ ok: false, text: 'Nomor meja tidak valid. Masukkan angka 1, 2, 3, atau 4.' });
      mejaRef.current?.focus();
      return;
    }

    if (isAutoMode) {
      try {
        localStorage.setItem(MEJA_STORAGE_KEY, String(pos));
      } catch {
        // ignore
      }
    }

    setBusy(true);
    try {
      const result = await performScan(state, resiInput, pos, isAutoMode ? 'auto' : 'normal');
      triggerScanFeedback(result.ok, soundEnabled);
      setFeedback({ ok: result.ok, text: result.message });
      if (result.ok && result.nextState) {
        onStateChange(result.nextState);
        onNotify(result.message);
      }
      setResiInput('');
      if (!isAutoMode) {
        setMejaInput('');
        resiRef.current?.focus();
      } else {
        resiRef.current?.focus();
      }
    } finally {
      setBusy(false);
    }
  };

  const handleCameraDetected = async (code: string) => {
    const pos = parseInt(mejaInput.trim(), 10);
    if (![1, 2, 3, 4].includes(pos)) {
      triggerScanFeedback(false, soundEnabled);
      setFeedback({ ok: false, text: 'Nomor meja tidak valid. Masukkan angka 1, 2, 3, atau 4.' });
      return;
    }
    if (isAutoMode) {
      try {
        localStorage.setItem(MEJA_STORAGE_KEY, String(pos));
      } catch {
        // ignore
      }
    }
    const result = await performScan(stateRef.current, code, pos, 'auto');
    triggerScanFeedback(result.ok, soundEnabled);
    setFeedback({ ok: result.ok, text: result.message });
    if (result.ok && result.nextState) {
      stateRef.current = result.nextState;
      onStateChange(result.nextState);
      onNotify(result.message);
    }
  };

  const handleCancelSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy || !cancelInput.trim()) return;
    setBusy(true);
    try {
      const result = await performCancelScan(state, cancelInput);
      setFeedback({ ok: result.ok, text: result.message });
      if (result.ok && result.nextState) {
        onStateChange(result.nextState);
        onNotify(result.message);
      }
      setCancelInput('');
      resiRef.current?.focus();
    } finally {
      setBusy(false);
    }
  };

  const handleDownloadReport = () => {
    const header = ['#', 'Nomor Resi', 'Nomor Meja', 'Staff', 'Ekspedisi', 'Tanggal WIB'];
    const rows = todayScans.map((t, idx) => [
      idx + 1,
      t.resi,
      t.meja_code,
      t.staff_name,
      t.expedisi_name,
      resolveTxWibDate(t),
    ]);
    const csv = [header, ...rows]
      .map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Sortir_Paket_${todayIso}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Top 3-Column Scan Paket Card (matching gudang-sortir) */}
      <section className="bg-white dark:bg-zinc-900 p-6 rounded-2xl shadow-sm border border-zinc-200 dark:border-zinc-800">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <div className="flex items-center gap-2.5">
            <QrCode className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
            <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-50">Scan Paket</h2>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={handleToggleSound}
              title={soundEnabled ? 'Suara beep scan aktif' : 'Suara beep scan dimatikan'}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium border transition-colors cursor-pointer ${
                soundEnabled
                  ? 'bg-zinc-50 text-zinc-700 border-zinc-200 hover:bg-zinc-100 dark:bg-zinc-800 dark:text-zinc-200 dark:border-zinc-700'
                  : 'bg-zinc-100 text-zinc-400 border-zinc-200 dark:bg-zinc-800/60 dark:text-zinc-500 dark:border-zinc-700'
              }`}
            >
              {soundEnabled ? <Volume2 className="w-3.5 h-3.5 text-emerald-600" /> : <VolumeX className="w-3.5 h-3.5" />}
              <span>{soundEnabled ? 'Beep ON' : 'Mute'}</span>
            </button>
            <span
              className={`text-xs px-2.5 py-1 rounded-md font-medium border ${
                isAutoMode
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800'
                  : 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/50 dark:text-blue-300 dark:border-blue-800'
              }`}
            >
              Mode: {isAutoMode ? `Auto Scan (Meja ${mejaInput})` : 'Normal Scan'}
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              Scanner Ready
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-start">
          {/* 1. Nomor Resi Input */}
          <form onSubmit={handleScanSubmit} className="w-full">
            <label
              className="text-xs font-semibold text-zinc-600 dark:text-zinc-400 mb-2 block uppercase tracking-wider"
              htmlFor="sp-input-resi"
            >
              Nomor Resi / Paket
            </label>
            <div className="relative">
              <input
                ref={resiRef}
                id="sp-input-resi"
                type="text"
                value={resiInput}
                onChange={(e) => setResiInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !isAutoMode) {
                    e.preventDefault();
                    mejaRef.current?.focus();
                    mejaRef.current?.select();
                  }
                }}
                placeholder="Scan Barcode Resi..."
                autoComplete="off"
                autoFocus
                className="w-full h-12 bg-zinc-50 dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-700 rounded-xl px-4 pr-10 text-sm font-mono font-medium text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-indigo-600/30 focus:border-indigo-600 transition-all"
              />
              <QrCode className="w-5 h-5 text-indigo-600 dark:text-indigo-400 absolute right-3.5 top-3.5 pointer-events-none" />
            </div>
            <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-1.5 flex items-center gap-1">
              <Info className="w-3.5 h-3.5 shrink-0" />
              Arahkan barcode scanner ke input resi
            </p>
          </form>

          {/* 2. Nomor Meja Input + Auto Toggle + Kamera HP */}
          <form onSubmit={handleScanSubmit} className="w-full">
            <label
              className="text-xs font-semibold text-zinc-600 dark:text-zinc-400 mb-2 block uppercase tracking-wider"
              htmlFor="sp-input-meja"
            >
              Nomor Meja (1 - 4)
            </label>
            <div className="flex items-center gap-2">
              <input
                ref={mejaRef}
                id="sp-input-meja"
                type="text"
                inputMode="numeric"
                maxLength={2}
                value={mejaInput}
                disabled={isAutoMode}
                onChange={(e) => setMejaInput(e.target.value)}
                placeholder="1-4"
                autoComplete="off"
                className="w-16 shrink-0 h-12 text-center bg-zinc-50 dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-700 rounded-xl px-2 text-sm font-mono font-bold text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-indigo-600/30 focus:border-indigo-600 disabled:opacity-60 transition-all"
              />
              <button
                type="button"
                onClick={handleToggleAuto}
                className={`flex-1 px-3 h-12 rounded-xl text-xs sm:text-sm font-semibold border transition-all cursor-pointer select-none shadow-xs flex items-center justify-center gap-1.5 ${
                  isAutoMode
                    ? 'bg-indigo-600 text-white border-indigo-600 hover:bg-indigo-700'
                    : 'bg-white dark:bg-zinc-800 text-zinc-800 dark:text-zinc-100 border-zinc-300 dark:border-zinc-700 hover:bg-zinc-50 dark:hover:bg-zinc-700'
                }`}
              >
                {isAutoMode ? <Lock className="w-4 h-4 shrink-0" /> : <LockOpen className="w-4 h-4 shrink-0" />}
                <span>Auto</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  unlockScanAudio();
                  setCameraOpen((v) => !v);
                }}
                className={`flex-1 px-3 h-12 rounded-xl text-xs sm:text-sm font-semibold border transition-all cursor-pointer select-none shadow-xs flex items-center justify-center gap-1.5 ${
                  cameraOpen
                    ? 'bg-blue-600 text-white border-blue-600 hover:bg-blue-700'
                    : 'bg-white dark:bg-zinc-800 text-zinc-800 dark:text-zinc-100 border-zinc-300 dark:border-zinc-700 hover:bg-zinc-50 dark:hover:bg-zinc-700'
                }`}
                title="Scan Barcode / QR menggunakan Kamera HP"
              >
                <Camera className="w-4 h-4 shrink-0" />
                <span>Kamera</span>
              </button>
            </div>
            <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-1.5 flex items-center gap-1">
              <Info className="w-3.5 h-3.5 shrink-0" />
              {isAutoMode
                ? `Meja ${mejaInput} terkunci otomatis`
                : 'Isi meja 1–4, lalu klik Auto atau Kamera HP'}
            </p>
          </form>

          {/* 3. Scan Paket Cancel */}
          <form onSubmit={handleCancelSubmit} className="w-full">
            <label
              className="text-xs font-semibold text-rose-600 dark:text-rose-400 mb-2 flex items-center gap-1 uppercase tracking-wider"
              htmlFor="sp-input-cancel"
            >
              <XCircle className="w-3.5 h-3.5" />
              Scan Paket Cancel
            </label>
            <div className="relative">
              <input
                ref={cancelRef}
                id="sp-input-cancel"
                type="text"
                value={cancelInput}
                onChange={(e) => setCancelInput(e.target.value)}
                placeholder="Nomor Resi Paket Cancel..."
                autoComplete="off"
                className="w-full h-12 bg-zinc-50 dark:bg-zinc-800 border border-rose-300 dark:border-rose-800 rounded-xl px-4 pr-10 text-sm font-mono font-medium text-rose-700 dark:text-rose-300 focus:outline-none focus:ring-2 focus:ring-rose-500/30 focus:border-rose-500 transition-all"
              />
              <ShoppingCart className="w-5 h-5 text-rose-500 absolute right-3.5 top-3.5 pointer-events-none" />
            </div>
            <p className="text-[11px] text-rose-600/80 dark:text-rose-400/80 mt-1.5 flex items-center gap-1">
              <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
              Scan resi di sini untuk langsung membatalkan
            </p>
          </form>
        </div>

        {cameraOpen && (
          <CameraBarcodeScanner
            mejaLabel={`Meja ${mejaInput}`}
            lastFeedback={feedback}
            onDetected={handleCameraDetected}
            onClose={() => setCameraOpen(false)}
          />
        )}

        {feedback && (
          <div
            className={`mt-4 p-3 rounded-xl border text-xs font-medium flex items-center gap-2 ${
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
      </section>

      {/* Two-Column Status Cards */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Left: Scan Saat Ini (Per Ekspedisi) */}
        <section className="bg-white dark:bg-zinc-900 rounded-2xl shadow-sm border border-zinc-200 dark:border-zinc-800 flex flex-col min-h-[420px] overflow-hidden">
          <div className="p-5 border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-800/40 flex justify-between items-center">
            <div className="flex items-center gap-2.5">
              <PieChart className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
              <h3 className="text-base font-bold text-zinc-900 dark:text-zinc-50">Scan Saat Ini</h3>
            </div>
            <span className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">
              Per Ekspedisi
            </span>
          </div>

          <div className="flex-1 flex flex-col">
            <table className="w-full text-left">
              <thead className="bg-zinc-50 dark:bg-zinc-800/70 text-xs text-zinc-500 dark:text-zinc-400 uppercase tracking-wider font-semibold">
                <tr>
                  <th className="px-6 py-3.5">Nama Expedisi</th>
                  <th className="px-6 py-3.5 text-center">Jumlah Paket</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800 text-sm">
                {byExpedisi.map(([name, count]) => (
                  <tr key={name} className="hover:bg-zinc-50 dark:hover:bg-zinc-800/40">
                    <td className="px-6 py-3 font-semibold text-zinc-900 dark:text-zinc-100">
                      {name}
                    </td>
                    <td className="px-6 py-3 text-center font-mono font-bold text-indigo-600 dark:text-indigo-400 tabular-nums">
                      {count}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {byExpedisi.length === 0 && (
              <div className="py-16 text-center flex-1 flex flex-col items-center justify-center">
                <div className="w-16 h-16 bg-zinc-100 dark:bg-zinc-800 rounded-full flex items-center justify-center mb-3">
                  <Package className="w-8 h-8 text-zinc-400 dark:text-zinc-500" />
                </div>
                <h4 className="text-base font-semibold text-zinc-600 dark:text-zinc-300">
                  Tidak Ada Riwayat Scan
                </h4>
                <p className="text-xs text-zinc-400 dark:text-zinc-500 px-10 mt-1 max-w-sm">
                  Hubungkan Scanner ke Komputer &amp; Scan Paket terlebih dahulu untuk mulai memproses sortir.
                </p>
              </div>
            )}
          </div>
        </section>

        {/* Right: Riwayat Pemeriksaan */}
        <section className="bg-white dark:bg-zinc-900 rounded-2xl shadow-sm border border-zinc-200 dark:border-zinc-800 flex flex-col min-h-[420px] overflow-hidden">
          <div className="p-5 border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-800/40 flex justify-between items-center">
            <div>
              <div className="flex items-center gap-2 mb-0.5">
                <span className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">
                  Sudah Di scan
                </span>
                <span className="text-[11px] font-mono px-2 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 font-semibold">
                  Shift {todayIso}
                </span>
              </div>
              <div className="flex items-baseline gap-2">
                <p className="text-2xl font-bold text-indigo-600 dark:text-indigo-400 font-mono tabular-nums">
                  {todayScans.length}
                </p>
                <span className="text-xs text-zinc-500 dark:text-zinc-400">paket aktif</span>
              </div>
            </div>
            <button
              type="button"
              onClick={handleDownloadReport}
              className="bg-zinc-200/80 dark:bg-zinc-800 hover:bg-zinc-300 dark:hover:bg-zinc-700 px-3.5 py-2 rounded-xl text-zinc-800 dark:text-zinc-100 font-semibold text-xs transition-colors flex items-center gap-1.5 shadow-xs cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Download Report</span>
            </button>
          </div>

          <div className="flex-1 flex flex-col overflow-y-auto max-h-[380px]">
            <table className="w-full text-left tabular-nums">
              <thead className="bg-zinc-50 dark:bg-zinc-800/70 text-xs text-zinc-500 dark:text-zinc-400 uppercase tracking-wider font-semibold sticky top-0">
                <tr>
                  <th className="px-4 py-3.5 w-12 text-center">#</th>
                  <th className="px-4 py-3.5">Nomor Resi</th>
                  <th className="px-4 py-3.5 text-center">Nomor Meja</th>
                  <th className="px-4 py-3.5">Ekspedisi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800 text-sm">
                {todayScans.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-4 py-10 text-center text-xs text-zinc-400 dark:text-zinc-500">
                      Belum ada paket di-scan untuk shift hari ini ({todayIso}). Data hari sebelumnya tetap tersimpan aman di History Scan.
                    </td>
                  </tr>
                ) : (
                  todayScans.slice(0, 100).map((tx, idx) => (
                    <tr key={tx.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-800/40">
                      <td className="px-4 py-2.5 text-center font-mono text-xs text-zinc-400">
                        {todayScans.length - idx}
                      </td>
                      <td className="px-4 py-2.5 font-mono font-semibold text-zinc-900 dark:text-zinc-100">
                        {tx.resi}
                      </td>
                      <td className="px-4 py-2.5 text-center text-zinc-600 dark:text-zinc-400">
                        {tx.meja_code}
                      </td>
                      <td className="px-4 py-2.5 font-medium text-indigo-600 dark:text-indigo-400">
                        {tx.expedisi_name}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
};
