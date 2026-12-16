import React, { useState } from 'react';
import { Table, RotateCcw, Save, Info } from 'lucide-react';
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
      onNotify('Konfigurasi Daftar Meja berhasil disimpan.');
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
    <div className="bg-white dark:bg-zinc-900 rounded-2xl shadow-sm p-6 border border-zinc-200 dark:border-zinc-800">
      {/* Card Top Header (matching gudang-sortir) */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 mb-6 border-b border-zinc-200 dark:border-zinc-800 gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-indigo-100 dark:bg-indigo-950/70 rounded-xl text-indigo-600 dark:text-indigo-400">
            <Table className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-50">
              Tabel Konfigurasi Daftar Meja
            </h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
              Penugasan staf untuk 4 meja kerja (1 meja = 1 kelompok berisi 4 orang)
            </p>
          </div>
        </div>
      </div>

      {/* 4 Columns Container */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
        {[1, 2, 3, 4].map((pos) => (
          <div
            key={pos}
            className="bg-zinc-50/70 dark:bg-zinc-800/40 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-4 flex flex-col"
          >
            <div className="flex items-center justify-between pb-3 mb-3 border-b border-zinc-200/70 dark:border-zinc-700/70">
              <div>
                <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100 uppercase tracking-wide">
                  Meja {pos}
                </h3>
                <p className="text-[11px] text-zinc-500 dark:text-zinc-400">Kelompok {pos}</p>
              </div>
              <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 border border-indigo-200/60 dark:border-indigo-800/60">
                4 Orang
              </span>
            </div>

            <div className="space-y-2.5">
              {[1, 2, 3, 4].map((row) => {
                const slot = draftSlots.find((s) => s.pos_index === pos && s.row_index === row);
                return (
                  <div key={row}>
                    <label className="text-[10px] font-medium text-zinc-500 dark:text-zinc-400 block mb-1">
                      Staf {row}
                    </label>
                    <input
                      type="text"
                      value={slot?.staff_name ?? ''}
                      onChange={(e) => handleChangeStaff(pos, row, e.target.value)}
                      placeholder={`Nama staf ${row}...`}
                      className="w-full px-3 py-2 text-xs rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-indigo-600/30 focus:border-indigo-600"
                    />
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Action Buttons Panel */}
      <div className="mt-8 pt-6 border-t border-zinc-200 dark:border-zinc-800 flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-2 text-zinc-500 dark:text-zinc-400 text-xs">
          <Info className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
          <span>
            Setiap meja (1, 2, 3, 4) adalah satu kelompok berisi 4 orang staf. Saat Scan Station, cukup masukkan angka 1, 2, 3, atau 4.
          </span>
        </div>
        <div className="flex items-center justify-end gap-3 shrink-0">
          <button
            type="button"
            onClick={handleReset}
            disabled={saving}
            className="cursor-pointer px-4 py-2.5 rounded-xl bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-200 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-xs font-semibold flex items-center gap-2 transition-all"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Reset Default</span>
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="cursor-pointer px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold flex items-center gap-2 shadow-sm transition-all"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'Menyimpan...' : 'Save Konfigurasi'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
