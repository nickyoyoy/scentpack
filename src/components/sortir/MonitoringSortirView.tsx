import React, { useMemo, useState } from 'react';
import { ClipboardList, CheckCircle2, Lock } from 'lucide-react';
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
  const snap = useMemo(() => buildMonitoringSnapshot(state), [state]);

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

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-zinc-900 p-5 rounded-xl border border-zinc-200/80 dark:border-zinc-800 shadow-2xs">
        <div>
          <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-50 flex items-center gap-2">
            <ClipboardList className="w-5 h-5 text-emerald-700 dark:text-emerald-400" />
            Monitoring Pickup &amp; Sisa Paket ({snap.operationalDate})
          </h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
            Pantau stok paket per ekspedisi, catat serah terima Pickup 1 &amp; 2, dan tutup hari operasional.
          </p>
        </div>

        <button
          type="button"
          onClick={handleFinalize}
          disabled={finalizing || snap.isAlreadyFinalized}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-600 disabled:opacity-50 transition-colors cursor-pointer shrink-0"
        >
          {snap.isAlreadyFinalized ? (
            <>
              <Lock className="w-3.5 h-3.5" />
              Sudah Difinalisasi
            </>
          ) : (
            <>
              <CheckCircle2 className="w-3.5 h-3.5" />
              {finalizing ? 'Menyimpan...' : 'Finalisasi & Tutup Hari'}
            </>
          )}
        </button>
      </div>

      {/* Summary Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        {[
          { label: 'Sisa Awal', val: snap.summary.totalSisaAwal },
          { label: 'Scan Hari Ini', val: snap.summary.totalScanHariIni },
          { label: 'Total Terkumpul', val: snap.summary.totalPaketTerkumpul },
          { label: 'Sudah Di-Pickup', val: snap.summary.totalSudahDiPickup },
          { label: 'Sisa Gudang', val: snap.summary.totalSisaPaketGudang },
        ].map((item) => (
          <div
            key={item.label}
            className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200/80 dark:border-zinc-800 p-3.5"
          >
            <span className="text-[11px] text-zinc-500 dark:text-zinc-400 block">{item.label}</span>
            <span className="text-lg font-bold font-mono text-zinc-900 dark:text-zinc-50 tabular-nums">
              {item.val.toLocaleString('id-ID')}
            </span>
          </div>
        ))}
      </div>

      {/* Table */}
      <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200/80 dark:border-zinc-800 shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left tabular-nums">
            <thead className="bg-zinc-50 dark:bg-zinc-800/80 text-zinc-600 dark:text-zinc-300 border-b border-zinc-200 dark:border-zinc-800">
              <tr>
                <th className="py-3 px-3 font-semibold">Ekspedisi</th>
                <th className="py-3 px-3 font-semibold text-right">Sisa Awal</th>
                <th className="py-3 px-3 font-semibold text-right">Scan Baru</th>
                <th className="py-3 px-3 font-semibold text-right">Terkumpul</th>
                <th className="py-3 px-3 font-semibold text-right">Pickup 1</th>
                <th className="py-3 px-3 font-semibold text-right">Pickup 2</th>
                <th className="py-3 px-3 font-semibold text-right">Sisa Akhir</th>
                <th className="py-3 px-3 font-semibold text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
              {snap.rows.map((r) => (
                <tr key={r.expedisi_id} className="hover:bg-zinc-50/70 dark:hover:bg-zinc-800/40">
                  <td className="py-2.5 px-3 font-semibold text-zinc-900 dark:text-zinc-100">
                    {r.name}
                  </td>
                  <td className="py-2.5 px-3 text-right">
                    <input
                      type="number"
                      min={0}
                      value={r.sisa_awal}
                      onChange={(e) => handleNumberChange(r.expedisi_id, 'sisa_awal', e.target.value)}
                      className="w-16 px-2 py-1 text-right font-mono rounded border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100"
                    />
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono font-semibold text-emerald-700 dark:text-emerald-400">
                    {r.scan_hari_ini}
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono font-bold text-zinc-900 dark:text-zinc-100">
                    {r.total_tersedia}
                  </td>
                  <td className="py-2.5 px-3 text-right">
                    <input
                      type="number"
                      min={0}
                      placeholder="-"
                      value={r.pickup_1 ?? ''}
                      onChange={(e) => handleNumberChange(r.expedisi_id, 'pickup_1', e.target.value)}
                      className="w-16 px-2 py-1 text-right font-mono rounded border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100"
                    />
                  </td>
                  <td className="py-2.5 px-3 text-right">
                    <input
                      type="number"
                      min={0}
                      placeholder="-"
                      value={r.pickup_2 ?? ''}
                      onChange={(e) => handleNumberChange(r.expedisi_id, 'pickup_2', e.target.value)}
                      className="w-16 px-2 py-1 text-right font-mono rounded border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100"
                    />
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono font-bold text-zinc-900 dark:text-zinc-100">
                    {r.sisa_akhir}
                  </td>
                  <td className="py-2.5 px-3 text-center">
                    <span
                      className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-semibold ${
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
