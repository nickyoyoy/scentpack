import React, { useState } from 'react';
import { MonitorCheck, RotateCcw, Save } from 'lucide-react';
import type { SortirMejaSlot } from '../../types/sortir';
import type { SortirState } from '../../services/sortirStorage';
import { resetMejaSlotsDefault, saveMejaSlots } from '../../services/sortirActions';

export interface DaftarMejaViewProps {
  state: SortirState;
  onStateChange: (next: SortirState) => void;
  onNotify: (msg: string) => void;
}

export const DaftarMejaView: React.FC<DaftarMejaViewProps> = ({
  state,
  onStateChange,
  onNotify,
}) => {
  const [draftSlots, setDraftSlots] = useState<SortirMejaSlot[]>(() =>
    state.mejaSlots.map((s) => ({ ...s })),
  );
  const [saving, setSaving] = useState(false);

  const handleChangeStaff = (posIndex: number, rowIndex: number, value: string) => {
    setDraftSlots((prev) => {
      const exists = prev.some((s) => s.pos_index === posIndex && s.row_index === rowIndex);
      if (exists) {
        return prev.map((s) =>
          s.pos_index === posIndex && s.row_index === rowIndex
            ? { ...s, staff_name: value }
            : s,
        );
      }
      return [
        ...prev,
        { pos_index: posIndex, row_index: rowIndex, station_code: `Meja ${posIndex}`, staff_name: value },
      ];
    });
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const next = await saveMejaSlots(state, draftSlots);
      onStateChange(next);
      onNotify('Penugasan staff meja berhasil disimpan.');
    } finally {
      setSaving(false);
    }
  };

  const handleReset = async () => {
    setSaving(true);
    try {
      const next = await resetMejaSlotsDefault(state);
      setDraftSlots(next.mejaSlots.map((s) => ({ ...s })));
      onStateChange(next);
      onNotify('Data meja dikembalikan ke pengaturan default.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-zinc-900 p-5 rounded-xl border border-zinc-200/80 dark:border-zinc-800 shadow-2xs">
        <div>
          <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-50 flex items-center gap-2">
            <MonitorCheck className="w-5 h-5 text-emerald-700 dark:text-emerald-400" />
            Daftar Meja &amp; Penugasan Staff Packing
          </h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
            Atur staff yang bertugas di Meja 1 – Meja 4 agar atribusi scan resi &amp; produktivitas akurat.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleReset}
            disabled={saving}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-zinc-700 dark:text-zinc-200 bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 rounded-lg transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Default
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-600 rounded-lg transition-colors cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" />
            {saving ? 'Menyimpan...' : 'Simpan Meja'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((pos) => (
          <div
            key={pos}
            className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200/80 dark:border-zinc-800 p-4 space-y-3"
          >
            <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-2">
              <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">Meja {pos}</h3>
              <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 font-medium">
                Pos {pos}
              </span>
            </div>
            {[1, 2, 3, 4].map((row) => {
              const slot = draftSlots.find((s) => s.pos_index === pos && s.row_index === row);
              return (
                <div key={row}>
                  <label className="text-[10px] text-zinc-500 dark:text-zinc-400 block mb-1">
                    Slot Staff {row}
                  </label>
                  <input
                    type="text"
                    value={slot?.staff_name ?? ''}
                    onChange={(e) => handleChangeStaff(pos, row, e.target.value)}
                    placeholder={`Nama staff slot ${row}...`}
                    className="w-full px-3 py-1.5 text-xs rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-emerald-600/30"
                  />
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
};
