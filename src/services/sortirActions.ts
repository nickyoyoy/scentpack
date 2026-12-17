import { supabase } from '../lib/supabase';
import type { SortirExpedisi, SortirMejaSlot, SortirTransaction } from '../types/sortir';
import {
  buildMonitoringSnapshot,
  DEFAULT_MEJA_SLOTS,
  getStaffForMeja,
  getWibDateIso,
  getWibTimeLabel,
  matchExpedisiByResi,
  saveLocalSortirState,
  type SortirState,
} from './sortirStorage';

export interface ScanActionResult {
  ok: boolean;
  message: string;
  nextState?: SortirState;
  transaction?: SortirTransaction;
}

export async function performScan(
  state: SortirState,
  rawResi: string,
  posIndex: number,
  mode: 'normal' | 'auto',
): Promise<ScanActionResult> {
  const cleanResi = rawResi.trim().toUpperCase();
  if (!cleanResi) return { ok: false, message: 'Nomor resi tidak boleh kosong.' };

  const exp = matchExpedisiByResi(cleanResi, state.expedisi);
  if (!exp) {
    return {
      ok: false,
      message: `Prefix resi "${cleanResi}" tidak cocok dengan ekspedisi aktif manapun.`,
    };
  }

  const dup = state.transactions.find(
    (t) => t.status === 'active' && t.resi.toUpperCase() === cleanResi,
  );
  if (dup) {
    return {
      ok: false,
      message: `Duplikat! Resi sudah di-scan di ${dup.meja_code} (${dup.expedisi_name}).`,
    };
  }

  const staffList = getStaffForMeja(posIndex, state.mejaSlots);
  const staffName = staffList.length > 0 ? staffList.join(', ') : `Meja ${posIndex}`;
  const mejaCode = `Meja ${posIndex}`;
  const wibDate = getWibDateIso();
  const nowIso = new Date().toISOString();

  let newTx: SortirTransaction = {
    id: Date.now(),
    resi: cleanResi,
    meja_code: mejaCode,
    pos_number: posIndex,
    staff_name: staffName,
    expedisi_id: exp.id,
    expedisi_name: exp.name,
    scan_mode: mode,
    status: 'active',
    scanned_at: nowIso,
    wib_date: wibDate,
    created_by: 'operator',
  };

  if (state.storageMode === 'supabase' && supabase) {
    const { data, error } = await supabase
      .from('sortir_transactions')
      .insert({
        resi: newTx.resi,
        meja_code: newTx.meja_code,
        pos_number: newTx.pos_number,
        staff_name: newTx.staff_name,
        expedisi_id: newTx.expedisi_id,
        expedisi_name: newTx.expedisi_name,
        scan_mode: newTx.scan_mode,
        status: 'active',
        wib_date: wibDate,
        created_by: 'operator',
      })
      .select('*')
      .single();

    if (error) {
      if (error.message.toLowerCase().includes('duplicate') || error.code === '23505') {
        return { ok: false, message: `Resi "${cleanResi}" sudah pernah di-scan sebelumnya.` };
      }
      return { ok: false, message: `Gagal simpan ke Supabase: ${error.message}` };
    }
    if (data) newTx = data as SortirTransaction;
  }

  const nextState: SortirState = {
    ...state,
    transactions: [newTx, ...state.transactions],
  };
  if (state.storageMode === 'local') saveLocalSortirState(nextState);

  return {
    ok: true,
    message: `Berhasil: ${cleanResi} → ${exp.name} (${mejaCode})`,
    nextState,
    transaction: newTx,
  };
}

export async function performCancelScan(
  state: SortirState,
  rawResi: string,
): Promise<ScanActionResult> {
  const cleanResi = rawResi.trim().toUpperCase();
  if (!cleanResi) return { ok: false, message: 'Masukkan nomor resi yang ingin dibatalkan.' };

  const target = state.transactions.find(
    (t) => t.status === 'active' && t.resi.toUpperCase() === cleanResi,
  );
  if (!target) {
    return { ok: false, message: `Resi "${cleanResi}" tidak ditemukan di transaksi aktif.` };
  }

  if (state.storageMode === 'supabase' && supabase) {
    const { error } = await supabase
      .from('sortir_transactions')
      .update({ status: 'cancelled' })
      .eq('id', target.id);
    if (error) return { ok: false, message: `Gagal membatalkan di Supabase: ${error.message}` };
  }

  const nextState: SortirState = {
    ...state,
    transactions: state.transactions.map((t) =>
      t.id === target.id ? { ...t, status: 'cancelled' } : t,
    ),
  };
  if (state.storageMode === 'local') saveLocalSortirState(nextState);

  return {
    ok: true,
    message: `Resi ${cleanResi} (${target.expedisi_name}) ditandai Cancelled.`,
    nextState,
  };
}

export async function setTransactionStatusById(
  state: SortirState,
  txId: number,
  status: 'active' | 'cancelled',
): Promise<SortirState> {
  if (state.storageMode === 'supabase' && supabase) {
    await supabase.from('sortir_transactions').update({ status }).eq('id', txId);
  }
  const nextState: SortirState = {
    ...state,
    transactions: state.transactions.map((t) => (t.id === txId ? { ...t, status } : t)),
  };
  if (state.storageMode === 'local') saveLocalSortirState(nextState);
  return nextState;
}

export async function deleteTransactionById(
  state: SortirState,
  txId: number,
): Promise<SortirState> {
  if (state.storageMode === 'supabase' && supabase) {
    await supabase.from('sortir_transactions').delete().eq('id', txId);
  }
  const nextState: SortirState = {
    ...state,
    transactions: state.transactions.filter((t) => t.id !== txId),
  };
  if (state.storageMode === 'local') saveLocalSortirState(nextState);
  return nextState;
}

export async function saveMejaSlots(
  state: SortirState,
  slots: SortirMejaSlot[],
): Promise<SortirState> {
  const normalized = slots.map((s) => ({
    pos_index: s.pos_index,
    row_index: s.row_index,
    station_code: s.station_code.trim() || `Meja ${s.pos_index}`,
    staff_name: s.staff_name.trim(),
  }));

  if (state.storageMode === 'supabase' && supabase) {
    await supabase
      .from('sortir_meja_slots')
      .upsert(normalized, { onConflict: 'pos_index,row_index' });
  }

  const nextState: SortirState = { ...state, mejaSlots: normalized };
  if (state.storageMode === 'local') saveLocalSortirState(nextState);
  return nextState;
}

export async function resetMejaSlotsDefault(state: SortirState): Promise<SortirState> {
  return saveMejaSlots(
    state,
    DEFAULT_MEJA_SLOTS.map((s) => ({ ...s })),
  );
}

export async function saveExpedisiItem(
  state: SortirState,
  item: Omit<SortirExpedisi, 'id'> & { id?: number },
): Promise<SortirState> {
  if (item.id) {
    if (state.storageMode === 'supabase' && supabase) {
      await supabase
        .from('sortir_expedisi')
        .update({
          name: item.name,
          code_prefix: item.code_prefix,
          marketplace: item.marketplace,
          is_active: item.is_active,
        })
        .eq('id', item.id);
    }
    const nextState: SortirState = {
      ...state,
      expedisi: state.expedisi.map((e) => (e.id === item.id ? { ...e, ...item, id: e.id } : e)),
    };
    if (state.storageMode === 'local') saveLocalSortirState(nextState);
    return nextState;
  }

  let created: SortirExpedisi = {
    id: Math.max(0, ...state.expedisi.map((e) => e.id)) + 1,
    courier_key: item.courier_key || item.name.toLowerCase().replace(/[^a-z0-9]+/g, '_'),
    name: item.name,
    code_prefix: item.code_prefix,
    marketplace: item.marketplace || 'Multi-channel',
    is_active: item.is_active,
  };

  if (state.storageMode === 'supabase' && supabase) {
    const { data } = await supabase
      .from('sortir_expedisi')
      .insert({
        courier_key: created.courier_key,
        name: created.name,
        code_prefix: created.code_prefix,
        marketplace: created.marketplace,
        is_active: created.is_active,
      })
      .select('*')
      .single();
    if (data) created = data as SortirExpedisi;
  }

  const nextState: SortirState = {
    ...state,
    expedisi: [...state.expedisi, created],
  };
  if (state.storageMode === 'local') saveLocalSortirState(nextState);
  return nextState;
}

export async function updateMonitoringField(
  state: SortirState,
  expedisiId: number,
  patch: Partial<{ sisa_awal: number; pickup_1: number | null; pickup_2: number | null }>,
): Promise<SortirState> {
  const existing = state.monitoring.find((m) => m.expedisi_id === expedisiId) ?? {
    expedisi_id: expedisiId,
    sisa_awal: 0,
    pickup_1: null,
    pickup_1_time: null,
    pickup_2: null,
    pickup_2_time: null,
    last_finalized_tx_id: 0,
  };

  const nowTime = getWibTimeLabel();
  const updated = {
    ...existing,
    ...patch,
    ...(patch.pickup_1 !== undefined
      ? { pickup_1_time: patch.pickup_1 === null ? null : nowTime }
      : {}),
    ...(patch.pickup_2 !== undefined
      ? { pickup_2_time: patch.pickup_2 === null ? null : nowTime }
      : {}),
  };

  if (state.storageMode === 'supabase' && supabase) {
    await supabase.from('sortir_monitoring').upsert(updated, { onConflict: 'expedisi_id' });
  }

  const others = state.monitoring.filter((m) => m.expedisi_id !== expedisiId);
  const nextState: SortirState = { ...state, monitoring: [...others, updated] };
  if (state.storageMode === 'local') saveLocalSortirState(nextState);
  return nextState;
}

export async function finalizeMonitoringDay(state: SortirState): Promise<{
  ok: boolean;
  message: string;
  nextState?: SortirState;
}> {
  const snap = buildMonitoringSnapshot(state);
  if (snap.isAlreadyFinalized) {
    return { ok: false, message: 'Operasional hari ini sudah difinalisasi.' };
  }

  const maxTxId = Math.max(0, ...state.transactions.map((t) => t.id));
  const nextMonitoring = snap.rows.map((r) => ({
    expedisi_id: r.expedisi_id,
    sisa_awal: r.sisa_akhir,
    pickup_1: null,
    pickup_1_time: null,
    pickup_2: null,
    pickup_2_time: null,
    last_finalized_tx_id: maxTxId,
  }));

  const newSig = snap.rows
    .map((r) => `${r.expedisi_id}:${r.sisa_akhir}:0:N:N:${maxTxId}`)
    .join('|');

  if (state.storageMode === 'supabase' && supabase) {
    await supabase.from('sortir_monitoring').upsert(nextMonitoring, { onConflict: 'expedisi_id' });
    await supabase.from('sortir_closures').insert({
      operational_date: snap.operationalDate,
      total_terkumpul: snap.summary.totalPaketTerkumpul,
      total_pickup: snap.summary.totalSudahDiPickup,
      total_sisa_akhir: snap.summary.totalSisaPaketGudang,
      state_signature: newSig,
      details_json: snap.rows,
      closed_by: 'operator',
    });
  }

  const nextState: SortirState = {
    ...state,
    monitoring: nextMonitoring,
    lastClosureSignature: newSig,
  };
  if (state.storageMode === 'local') saveLocalSortirState(nextState);

  return {
    ok: true,
    message: `Operasional ${snap.operationalDate} difinalisasi. Sisa ${snap.summary.totalSisaPaketGudang} paket dibawa ke hari berikutnya.`,
    nextState,
  };
}
