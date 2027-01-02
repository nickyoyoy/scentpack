import { isSupabaseConfigured, supabase } from '../lib/supabase';
import type {
  SortirExpedisi,
  SortirMejaSlot,
  SortirMonitoringRow,
  SortirMonitoringSnapshot,
  SortirTransaction,
} from '../types/sortir';

const LOCAL_STORAGE_KEY = 'scentpack_sortir_state_v1';

export const DEFAULT_EXPEDISI_LIST: SortirExpedisi[] = [
  { id: 1, courier_key: 'spx', name: 'SPX', code_prefix: 'SPXID,SPX', marketplace: 'Shopee', is_active: true },
  { id: 2, courier_key: 'jne', name: 'JNE', code_prefix: '1CSS,CSS,256,259,JNE,TLJR,CM', marketplace: 'Multi-channel', is_active: true },
  { id: 3, courier_key: 'jnt', name: 'JNT', code_prefix: '113,JT,JX,JP', marketplace: 'Multi-channel', is_active: true },
  { id: 4, courier_key: 'anteraja', name: 'ANTER AJA', code_prefix: '1000,ANTER', marketplace: 'Multi-channel', is_active: true },
  { id: 5, courier_key: 'sicepat', name: 'SICEPAT', code_prefix: '00,SC', marketplace: 'Multi-channel', is_active: true },
  { id: 6, courier_key: 'lex_id', name: 'LEX ID', code_prefix: 'LXAD,LEX', marketplace: 'Lazada', is_active: true },
  { id: 7, courier_key: 'paxel', name: 'PAXEL', code_prefix: 'EM,PX', marketplace: 'Sameday', is_active: true },
  { id: 8, courier_key: 'pos_aja', name: 'POS AJA', code_prefix: 'P2,POS', marketplace: 'Multi-channel', is_active: true },
  { id: 9, courier_key: 'spx_instan', name: 'SPX INSTAN', code_prefix: 'SPXI', marketplace: 'Shopee Instant', is_active: true },
  { id: 10, courier_key: 'id_express', name: 'ID EXPRESS', code_prefix: 'IDE,ID', marketplace: 'Multi-channel', is_active: true },
  { id: 11, courier_key: 'gojek', name: 'GOJEK', code_prefix: 'GK', marketplace: 'Instant', is_active: true },
  { id: 12, courier_key: 'gosend', name: 'GOSEND', code_prefix: 'GS', marketplace: 'Instant', is_active: true },
  { id: 13, courier_key: 'jnt_cargo', name: 'JNT CARGO', code_prefix: '200,JC', marketplace: 'Cargo', is_active: true },
  { id: 14, courier_key: 'jnt_vip', name: 'JNT VIP', code_prefix: '113VIP', marketplace: 'Priority', is_active: true },
  { id: 15, courier_key: 'ninja_express', name: 'NINJA EXPRESS', code_prefix: 'NLID,NV', marketplace: 'Multi-channel', is_active: true },
  { id: 16, courier_key: 'grab_instan', name: 'GRAB INSTAN', code_prefix: 'GRAB', marketplace: 'Instant', is_active: true },
  { id: 17, courier_key: 'lion_express', name: 'LION EXPRESS', code_prefix: '11LP,LP', marketplace: 'Multi-channel', is_active: true },
  { id: 18, courier_key: 'sap', name: 'SAP', code_prefix: 'SAP', marketplace: 'Cargo', is_active: true },
];

export const DEFAULT_MEJA_SLOTS: SortirMejaSlot[] = [
  { pos_index: 1, row_index: 1, station_code: 'Meja 1', staff_name: 'Dina' },
  { pos_index: 1, row_index: 2, station_code: 'Meja 1', staff_name: 'Hambali' },
  { pos_index: 1, row_index: 3, station_code: 'Meja 1', staff_name: 'Windi' },
  { pos_index: 1, row_index: 4, station_code: 'Meja 1', staff_name: 'Wawan' },
  { pos_index: 2, row_index: 1, station_code: 'Meja 2', staff_name: 'Bagir' },
  { pos_index: 2, row_index: 2, station_code: 'Meja 2', staff_name: 'Dodi' },
  { pos_index: 2, row_index: 3, station_code: 'Meja 2', staff_name: 'Wirid' },
  { pos_index: 2, row_index: 4, station_code: 'Meja 2', staff_name: '' },
  { pos_index: 3, row_index: 1, station_code: 'Meja 3', staff_name: 'Fariz' },
  { pos_index: 3, row_index: 2, station_code: 'Meja 3', staff_name: 'Lola' },
  { pos_index: 3, row_index: 3, station_code: 'Meja 3', staff_name: 'Mitha' },
  { pos_index: 3, row_index: 4, station_code: 'Meja 3', staff_name: '' },
  { pos_index: 4, row_index: 1, station_code: 'Meja 4', staff_name: 'Suwandi' },
  { pos_index: 4, row_index: 2, station_code: 'Meja 4', staff_name: 'Vina' },
  { pos_index: 4, row_index: 3, station_code: 'Meja 4', staff_name: '' },
  { pos_index: 4, row_index: 4, station_code: 'Meja 4', staff_name: '' },
];

export interface SortirMonitoringRecord {
  expedisi_id: number;
  sisa_awal: number;
  pickup_1: number | null;
  pickup_1_time: string | null;
  pickup_2: number | null;
  pickup_2_time: string | null;
  last_finalized_tx_id: number;
}

export interface SortirState {
  storageMode: 'supabase' | 'local';
  expedisi: SortirExpedisi[];
  mejaSlots: SortirMejaSlot[];
  transactions: SortirTransaction[];
  monitoring: SortirMonitoringRecord[];
  lastClosureSignature: string | null;
}

export function getWibDateIso(daysAgo = 0): string {
  return new Date(Date.now() - daysAgo * 86_400_000 + 7 * 3600 * 1000)
    .toISOString()
    .slice(0, 10);
}

export function resolveTxWibDate(tx: { wib_date?: string | null; scanned_at?: string | null }): string {
  const raw = typeof tx.wib_date === 'string' ? tx.wib_date.trim() : '';
  if (/^\d{4}-\d{2}-\d{2}/.test(raw)) {
    return raw.slice(0, 10);
  }
  if (typeof tx.scanned_at === 'string' && tx.scanned_at.trim()) {
    const parsed = Date.parse(tx.scanned_at);
    if (!Number.isNaN(parsed)) {
      return new Date(parsed + 7 * 3600 * 1000).toISOString().slice(0, 10);
    }
  }
  return getWibDateIso();
}

export function getWibTimeLabel(): string {
  return new Date().toLocaleTimeString('id-ID', {
    timeZone: 'Asia/Jakarta',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
}

function createInitialLocalState(): SortirState {
  return {
    storageMode: 'local',
    expedisi: DEFAULT_EXPEDISI_LIST.map((e) => ({ ...e })),
    mejaSlots: DEFAULT_MEJA_SLOTS.map((m) => ({ ...m })),
    transactions: [],
    monitoring: DEFAULT_EXPEDISI_LIST.map((e) => ({
      expedisi_id: e.id,
      sisa_awal: 0,
      pickup_1: null,
      pickup_1_time: null,
      pickup_2: null,
      pickup_2_time: null,
      last_finalized_tx_id: 0,
    })),
    lastClosureSignature: null,
  };
}

export function saveLocalSortirState(state: SortirState): void {
  try {
    localStorage.setItem(
      LOCAL_STORAGE_KEY,
      JSON.stringify({
        expedisi: state.expedisi,
        mejaSlots: state.mejaSlots,
        transactions: state.transactions,
        monitoring: state.monitoring,
        lastClosureSignature: state.lastClosureSignature,
      }),
    );
  } catch {
    // ignore storage quota errors
  }
}

export function loadLocalSortirState(): SortirState {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<SortirState>;
      return {
        storageMode: 'local',
        expedisi:
          Array.isArray(parsed.expedisi) && parsed.expedisi.length > 0
            ? parsed.expedisi
            : DEFAULT_EXPEDISI_LIST.map((e) => ({ ...e })),
        mejaSlots:
          Array.isArray(parsed.mejaSlots) && parsed.mejaSlots.length > 0
            ? parsed.mejaSlots
            : DEFAULT_MEJA_SLOTS.map((m) => ({ ...m })),
        transactions: Array.isArray(parsed.transactions) ? parsed.transactions : [],
        monitoring: Array.isArray(parsed.monitoring) ? parsed.monitoring : [],
        lastClosureSignature: parsed.lastClosureSignature ?? null,
      };
    }
  } catch {
    // fallback
  }
  const initial = createInitialLocalState();
  saveLocalSortirState(initial);
  return initial;
}

const TX_PAGE_SIZE = 1000;
const TX_MAX_PAGES = 50;

async function fetchAllSortirTransactions(): Promise<{
  data: SortirTransaction[];
  error: unknown;
}> {
  if (!supabase) return { data: [], error: null };

  const collected: SortirTransaction[] = [];
  for (let page = 0; page < TX_MAX_PAGES; page += 1) {
    const from = page * TX_PAGE_SIZE;
    const to = from + TX_PAGE_SIZE - 1;
    const { data, error } = await supabase
      .from('sortir_transactions')
      .select('*')
      .in('status', ['active', 'cancelled'])
      .order('id', { ascending: false })
      .range(from, to);

    if (error) {
      if (page === 0) return { data: [], error };
      break;
    }

    const batch = (data ?? []) as SortirTransaction[];
    for (const row of batch) {
      collected.push({
        ...row,
        wib_date: resolveTxWibDate(row),
      });
    }
    if (batch.length < TX_PAGE_SIZE) break;
  }

  return { data: collected, error: null };
}

export async function loadSortirState(): Promise<SortirState> {
  if (!isSupabaseConfigured || !supabase) {
    return loadLocalSortirState();
  }

  try {
    const [expRes, mejaRes, txRes, monRes, closureRes] = await Promise.all([
      supabase.from('sortir_expedisi').select('*').order('id', { ascending: true }),
      supabase
        .from('sortir_meja_slots')
        .select('*')
        .order('pos_index', { ascending: true })
        .order('row_index', { ascending: true }),
      fetchAllSortirTransactions(),
      supabase.from('sortir_monitoring').select('*'),
      supabase
        .from('sortir_closures')
        .select('state_signature')
        .order('id', { ascending: false })
        .limit(1),
    ]);

    if (expRes.error || mejaRes.error || txRes.error || monRes.error) {
      return loadLocalSortirState();
    }

    let expedisi = (expRes.data ?? []) as SortirExpedisi[];
    if (expedisi.length === 0) {
      const seedPayload = DEFAULT_EXPEDISI_LIST.map(({ id: _id, ...rest }) => rest);
      const seeded = await supabase.from('sortir_expedisi').insert(seedPayload).select('*');
      if (!seeded.error && seeded.data) {
        expedisi = seeded.data as SortirExpedisi[];
      }
    }

    let mejaSlots = (mejaRes.data ?? []) as SortirMejaSlot[];
    if (mejaSlots.length === 0) {
      const seeded = await supabase
        .from('sortir_meja_slots')
        .insert(DEFAULT_MEJA_SLOTS)
        .select('*');
      if (!seeded.error && seeded.data) {
        mejaSlots = seeded.data as SortirMejaSlot[];
      }
    }

    return {
      storageMode: 'supabase',
      expedisi,
      mejaSlots,
      transactions: (txRes.data ?? []) as SortirTransaction[],
      monitoring: (monRes.data ?? []) as SortirMonitoringRecord[],
      lastClosureSignature:
        closureRes.data && closureRes.data[0]
          ? String(closureRes.data[0].state_signature ?? '')
          : null,
    };
  } catch {
    return loadLocalSortirState();
  }
}

export function matchExpedisiByResi(
  rawResi: string,
  expedisiList: SortirExpedisi[],
): SortirExpedisi | null {
  const clean = rawResi.trim().toUpperCase();
  if (!clean) return null;

  const candidates: Array<{ prefix: string; exp: SortirExpedisi }> = [];
  for (const exp of expedisiList) {
    if (!exp.is_active) continue;
    const prefixes = exp.code_prefix
      .split(',')
      .map((p) => p.trim().toUpperCase())
      .filter(Boolean);
    for (const prefix of prefixes) {
      candidates.push({ prefix, exp });
    }
  }
  candidates.sort((a, b) => b.prefix.length - a.prefix.length);

  for (const c of candidates) {
    if (clean.startsWith(c.prefix)) {
      return c.exp;
    }
  }
  return null;
}

export function getStaffForMeja(posIndex: number, mejaSlots: SortirMejaSlot[]): string[] {
  return mejaSlots
    .filter((s) => s.pos_index === posIndex && s.staff_name.trim() !== '')
    .sort((a, b) => a.row_index - b.row_index)
    .map((s) => s.staff_name.trim());
}

export function buildMonitoringSnapshot(state: SortirState): SortirMonitoringSnapshot {
  const monMap = new Map(state.monitoring.map((m) => [m.expedisi_id, m]));
  let totalSisaAwal = 0;
  let totalScanHariIni = 0;
  let totalPaketTerkumpul = 0;
  let totalPickup1 = 0;
  let totalPickup2 = 0;
  let totalSudahDiPickup = 0;
  let totalSisaPaketGudang = 0;
  let ekspedisiLengkap = 0;
  let ekspedisiMenunggu = 0;
  let ekspedisiBelum = 0;

  const rows: SortirMonitoringRow[] = state.expedisi.map((exp) => {
    const mon = monMap.get(exp.id);
    const sisaAwal = Math.max(0, Number(mon?.sisa_awal ?? 0));
    const lastFinalizedTxId = Number(mon?.last_finalized_tx_id ?? 0);

    const scanHariIni = state.transactions.filter(
      (tx) =>
        tx.status === 'active' &&
        tx.id > lastFinalizedTxId &&
        (tx.expedisi_id === exp.id ||
          tx.expedisi_name.toUpperCase() === exp.name.toUpperCase()),
    ).length;

    const totalTersedia = sisaAwal + scanHariIni;
    const pickup1 = mon?.pickup_1 ?? null;
    const pickup2 = mon?.pickup_2 ?? null;
    const totalPickup = (pickup1 ?? 0) + (pickup2 ?? 0);
    const sisaAkhir = Math.max(0, totalTersedia - totalPickup);

    let status: SortirMonitoringRow['status'] = 'BELUM';
    if (pickup1 !== null && pickup2 !== null) {
      status = 'LENGKAP';
      ekspedisiLengkap += 1;
    } else if (pickup1 !== null) {
      status = 'MENUNGGU';
      ekspedisiMenunggu += 1;
    } else {
      ekspedisiBelum += 1;
    }

    totalSisaAwal += sisaAwal;
    totalScanHariIni += scanHariIni;
    totalPaketTerkumpul += totalTersedia;
    totalPickup1 += pickup1 ?? 0;
    totalPickup2 += pickup2 ?? 0;
    totalSudahDiPickup += totalPickup;
    totalSisaPaketGudang += sisaAkhir;

    return {
      expedisi_id: exp.id,
      name: exp.name,
      code_prefix: exp.code_prefix,
      marketplace: exp.marketplace,
      is_active: exp.is_active,
      sisa_awal: sisaAwal,
      scan_hari_ini: scanHariIni,
      total_tersedia: totalTersedia,
      pickup_1: pickup1,
      pickup_1_time: mon?.pickup_1_time ?? null,
      pickup_2: pickup2,
      pickup_2_time: mon?.pickup_2_time ?? null,
      total_pickup: totalPickup,
      sisa_akhir: sisaAkhir,
      status,
      last_finalized_tx_id: lastFinalizedTxId,
    };
  });

  const sig = rows
    .map(
      (r) =>
        `${r.expedisi_id}:${r.sisa_awal}:${r.scan_hari_ini}:${r.pickup_1 ?? 'N'}:${r.pickup_2 ?? 'N'}:${r.last_finalized_tx_id}`,
    )
    .join('|');

  return {
    operationalDate: getWibDateIso(),
    isAlreadyFinalized: Boolean(state.lastClosureSignature && state.lastClosureSignature === sig),
    summary: {
      totalSisaAwal,
      totalScanHariIni,
      totalPaketTerkumpul,
      totalPickup1,
      totalPickup2,
      totalSudahDiPickup,
      totalSisaPaketGudang,
      ekspedisiLengkap,
      ekspedisiMenunggu,
      ekspedisiBelum,
    },
    rows,
  };
}

export function subscribeToSortirCloud(onChange: () => void): () => void {
  if (!isSupabaseConfigured || !supabase) {
    return () => {};
  }

  const channel = supabase
    .channel('scentpack-sortir-realtime')
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'sortir_transactions' },
      () => onChange(),
    )
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'sortir_monitoring' },
      () => onChange(),
    )
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'sortir_meja_slots' },
      () => onChange(),
    )
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'sortir_expedisi' },
      () => onChange(),
    )
    .subscribe();

  return () => {
    void supabase?.removeChannel(channel);
  };
}
