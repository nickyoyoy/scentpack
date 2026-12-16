import React, { useState } from 'react';
import { Settings2, Plus, Check } from 'lucide-react';
import type { SortirExpedisi } from '../../types/sortir';
import type { SortirState } from '../../services/sortirStorage';
import { saveExpedisiItem } from '../../services/sortirActions';

export interface DaftarEkspedisiViewProps {
  state: SortirState;
  onStateChange: (next: SortirState) => void;
  onNotify: (msg: string) => void;
}

export const DaftarEkspedisiView: React.FC<DaftarEkspedisiViewProps> = ({
  state,
  onStateChange,
  onNotify,
}) => {
  const [newName, setNewName] = useState('');
  const [newPrefix, setNewPrefix] = useState('');
  const [newMarketplace, setNewMarketplace] = useState('Multi-channel');
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editPrefix, setEditPrefix] = useState('');

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newPrefix.trim()) return;
    const next = await saveExpedisiItem(state, {
      courier_key: newName.trim().toLowerCase().replace(/[^a-z0-9]+/g, '_'),
      name: newName.trim().toUpperCase(),
      code_prefix: newPrefix.trim().toUpperCase(),
      marketplace: newMarketplace.trim() || 'Multi-channel',
      is_active: true,
    });
    onStateChange(next);
    onNotify(`Ekspedisi ${newName.trim().toUpperCase()} ditambahkan.`);
    setNewName('');
    setNewPrefix('');
  };

  const handleToggleActive = async (exp: SortirExpedisi) => {
    const next = await saveExpedisiItem(state, { ...exp, is_active: !exp.is_active });
    onStateChange(next);
    onNotify(`${exp.name} ${!exp.is_active ? 'diaktifkan' : 'dinonaktifkan'}.`);
  };

  const handleSavePrefix = async (exp: SortirExpedisi) => {
    const next = await saveExpedisiItem(state, {
      ...exp,
      code_prefix: editPrefix.trim().toUpperCase() || exp.code_prefix,
    });
    onStateChange(next);
    setEditingId(null);
    onNotify(`Prefix ${exp.name} diperbarui.`);
  };

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-zinc-900 p-5 rounded-xl border border-zinc-200/80 dark:border-zinc-800 shadow-2xs space-y-4">
        <div>
          <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-50 flex items-center gap-2">
            <Settings2 className="w-5 h-5 text-emerald-700 dark:text-emerald-400" />
            Daftar Ekspedisi &amp; Prefix Resi ({state.expedisi.length} Kurir)
          </h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
            Atur prefix resi (pisahkan dengan koma) untuk deteksi otomatis saat scan.
          </p>
        </div>

        <form onSubmit={handleAdd} className="grid grid-cols-1 sm:grid-cols-4 gap-2.5">
          <input
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="Nama Ekspedisi (cth: JNE)"
            className="px-3 py-2 text-xs rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100"
          />
          <input
            type="text"
            value={newPrefix}
            onChange={(e) => setNewPrefix(e.target.value)}
            placeholder="Prefix Resi (cth: 1CSS,CSS,256)"
            className="px-3 py-2 text-xs font-mono rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100"
          />
          <input
            type="text"
            value={newMarketplace}
            onChange={(e) => setNewMarketplace(e.target.value)}
            placeholder="Marketplace"
            className="px-3 py-2 text-xs rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100"
          />
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-600 rounded-lg cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Tambah Ekspedisi
          </button>
        </form>
      </div>

      <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200/80 dark:border-zinc-800 shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-zinc-50 dark:bg-zinc-800/80 text-zinc-600 dark:text-zinc-300 border-b border-zinc-200 dark:border-zinc-800">
              <tr>
                <th className="py-3 px-3 font-semibold">Nama</th>
                <th className="py-3 px-3 font-semibold">Prefix Resi</th>
                <th className="py-3 px-3 font-semibold">Marketplace</th>
                <th className="py-3 px-3 font-semibold text-center">Status</th>
                <th className="py-3 px-3 font-semibold text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
              {state.expedisi.map((exp) => (
                <tr key={exp.id} className="hover:bg-zinc-50/70 dark:hover:bg-zinc-800/40">
                  <td className="py-2.5 px-3 font-semibold text-zinc-900 dark:text-zinc-100">
                    {exp.name}
                  </td>
                  <td className="py-2.5 px-3 font-mono text-zinc-700 dark:text-zinc-300">
                    {editingId === exp.id ? (
                      <div className="flex items-center gap-1.5">
                        <input
                          type="text"
                          value={editPrefix}
                          onChange={(e) => setEditPrefix(e.target.value)}
                          className="px-2 py-1 text-xs font-mono rounded border border-emerald-500 bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100"
                        />
                        <button
                          type="button"
                          onClick={() => handleSavePrefix(exp)}
                          className="p-1 rounded bg-emerald-700 text-white cursor-pointer"
                        >
                          <Check className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ) : (
                      exp.code_prefix
                    )}
                  </td>
                  <td className="py-2.5 px-3 text-zinc-500 dark:text-zinc-400">{exp.marketplace}</td>
                  <td className="py-2.5 px-3 text-center">
                    <button
                      type="button"
                      onClick={() => handleToggleActive(exp)}
                      className={`px-2 py-0.5 rounded-full text-[10px] font-semibold cursor-pointer ${
                        exp.is_active
                          ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300'
                          : 'bg-zinc-200 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400'
                      }`}
                    >
                      {exp.is_active ? 'Aktif' : 'Nonaktif'}
                    </button>
                  </td>
                  <td className="py-2.5 px-3 text-right">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingId(exp.id);
                        setEditPrefix(exp.code_prefix);
                      }}
                      className="text-xs font-medium text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer"
                    >
                      Edit Prefix
                    </button>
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
