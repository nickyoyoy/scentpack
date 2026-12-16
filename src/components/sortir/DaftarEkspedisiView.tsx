import React, { useMemo, useState } from 'react';
import { Truck, Search, Plus, X, Edit2 } from 'lucide-react';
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
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingExp, setEditingExp] = useState<SortirExpedisi | null>(null);
  const [formName, setFormName] = useState('');
  const [formPrefix, setFormPrefix] = useState('');
  const [formMarketplace, setFormMarketplace] = useState('Multi-channel');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return state.expedisi;
    return state.expedisi.filter(
      (e) =>
        e.name.toLowerCase().includes(q) ||
        e.code_prefix.toLowerCase().includes(q) ||
        e.marketplace.toLowerCase().includes(q),
    );
  }, [state.expedisi, search]);

  const openAddModal = () => {
    setEditingExp(null);
    setFormName('');
    setFormPrefix('');
    setFormMarketplace('Multi-channel');
    setModalOpen(true);
  };

  const openEditModal = (exp: SortirExpedisi) => {
    setEditingExp(exp);
    setFormName(exp.name);
    setFormPrefix(exp.code_prefix);
    setFormMarketplace(exp.marketplace);
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim() || !formPrefix.trim()) return;
    const next = await saveExpedisiItem(state, {
      ...(editingExp ? { id: editingExp.id, courier_key: editingExp.courier_key, is_active: editingExp.is_active } : { courier_key: formName.trim().toLowerCase().replace(/[^a-z0-9]+/g, '_'), is_active: true }),
      name: formName.trim().toUpperCase(),
      code_prefix: formPrefix.trim().toUpperCase(),
      marketplace: formMarketplace.trim() || 'Multi-channel',
    });
    onStateChange(next);
    onNotify(editingExp ? `Ekspedisi ${formName.toUpperCase()} diperbarui.` : `Ekspedisi ${formName.toUpperCase()} ditambahkan.`);
    setModalOpen(false);
  };

  const handleToggleActive = async (exp: SortirExpedisi) => {
    const next = await saveExpedisiItem(state, { ...exp, is_active: !exp.is_active });
    onStateChange(next);
    onNotify(`${exp.name} ${!exp.is_active ? 'diaktifkan' : 'dinonaktifkan'}.`);
  };

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-zinc-900 rounded-2xl shadow-sm border border-zinc-200 dark:border-zinc-800 overflow-hidden flex flex-col">
        {/* Card Toolbar Header (matching gudang-sortir) */}
        <div className="p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-zinc-200 dark:border-zinc-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-100 dark:bg-indigo-950/70 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
              <Truck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-50">
                Daftar Rekanan Ekspedisi &amp; Prefix
              </h2>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                Atur daftar kurir aktif dan prefix barcode untuk validasi scan sortir
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative min-w-[240px]">
              <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari expedisi atau prefix..."
                className="w-full pl-9 pr-4 py-2 bg-zinc-50 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 rounded-xl text-xs border border-zinc-200 dark:border-zinc-700 focus:outline-none focus:ring-2 focus:ring-indigo-600/30"
              />
            </div>
            <button
              type="button"
              onClick={openAddModal}
              className="h-10 px-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 shadow-sm cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Tambah Expedisi</span>
            </button>
          </div>
        </div>

        {/* Data Table */}
        <div className="w-full overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-zinc-50 dark:bg-zinc-800/70 text-zinc-500 dark:text-zinc-400 text-xs uppercase tracking-wider font-semibold border-b border-zinc-200 dark:border-zinc-800">
                <th className="py-3.5 px-4 w-12 text-center">No</th>
                <th className="py-3.5 px-4 min-w-[200px]">Nama Expedisi</th>
                <th className="py-3.5 px-4 min-w-[200px]">Kode Prefix Validasi</th>
                <th className="py-3.5 px-4 min-w-[150px]">Marketplace</th>
                <th className="py-3.5 px-4 text-center w-28">Status</th>
                <th className="py-3.5 pr-6 pl-4 w-28 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800 text-sm">
              {filtered.map((exp, idx) => (
                <tr key={exp.id} className="hover:bg-zinc-50/70 dark:hover:bg-zinc-800/40">
                  <td className="py-3 px-4 text-center font-mono text-xs text-zinc-400">
                    {idx + 1}
                  </td>
                  <td className="py-3 px-4 font-semibold text-zinc-900 dark:text-zinc-100">
                    {exp.name}
                  </td>
                  <td className="py-3 px-4 font-mono text-xs text-indigo-600 dark:text-indigo-400">
                    {exp.code_prefix}
                  </td>
                  <td className="py-3 px-4 text-xs text-zinc-500 dark:text-zinc-400">
                    {exp.marketplace}
                  </td>
                  <td className="py-3 px-4 text-center">
                    <button
                      type="button"
                      onClick={() => handleToggleActive(exp)}
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold cursor-pointer ${
                        exp.is_active
                          ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300'
                          : 'bg-zinc-200 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400'
                      }`}
                    >
                      {exp.is_active ? 'Aktif' : 'Nonaktif'}
                    </button>
                  </td>
                  <td className="py-3 pr-6 pl-4 text-right">
                    <button
                      type="button"
                      onClick={() => openEditModal(exp)}
                      className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                      Edit
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setModalOpen(false)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="bg-white dark:bg-zinc-900 rounded-2xl max-w-lg w-full p-6 shadow-xl border border-zinc-200 dark:border-zinc-800"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-4 mb-4 border-b border-zinc-200 dark:border-zinc-800">
              <div>
                <h3 className="text-base font-bold text-zinc-900 dark:text-zinc-50">
                  {editingExp ? `Edit ${editingExp.name}` : 'Tambah Rekanan Expedisi'}
                </h3>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  Konfigurasi kode prefix untuk deteksi otomatis resi
                </p>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400 mb-1">
                  Nama Expedisi
                </label>
                <input
                  type="text"
                  required
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  placeholder="Contoh: JNE"
                  className="w-full px-3 py-2 text-xs rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400 mb-1">
                  Kode Prefix Validasi (pisahkan dengan koma)
                </label>
                <input
                  type="text"
                  required
                  value={formPrefix}
                  onChange={(e) => setFormPrefix(e.target.value)}
                  placeholder="Contoh: 1CSS,CSS,256,259"
                  className="w-full px-3 py-2 text-xs font-mono rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400 mb-1">
                  Marketplace
                </label>
                <input
                  type="text"
                  value={formMarketplace}
                  onChange={(e) => setFormMarketplace(e.target.value)}
                  placeholder="Multi-channel"
                  className="w-full px-3 py-2 text-xs rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 text-xs font-medium text-zinc-600 dark:text-zinc-400 rounded-xl hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl cursor-pointer"
                >
                  Simpan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
