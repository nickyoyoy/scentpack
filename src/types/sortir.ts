export interface SortirExpedisi {
  id: number;
  courier_key: string;
  name: string;
  code_prefix: string;
  marketplace: string;
  description?: string;
  is_active: boolean;
}

export interface SortirMejaSlot {
  id?: number;
  pos_index: number;
  row_index: number;
  station_code: string;
  staff_name: string;
}

export interface SortirTransaction {
  id: number;
  resi: string;
  meja_code: string;
  pos_number: number;
  staff_name: string;
  expedisi_id: number | null;
  expedisi_name: string;
  scan_mode: 'normal' | 'auto';
  status: 'active' | 'cancelled';
  scanned_at: string;
  wib_date: string;
  created_by: string;
}

export interface SortirMonitoringRow {
  expedisi_id: number;
  name: string;
  code_prefix: string;
  marketplace: string;
  is_active: boolean;
  sisa_awal: number;
  scan_hari_ini: number;
  total_tersedia: number;
  pickup_1: number | null;
  pickup_1_time: string | null;
  pickup_2: number | null;
  pickup_2_time: string | null;
  total_pickup: number;
  sisa_akhir: number;
  status: 'BELUM' | 'MENUNGGU' | 'LENGKAP';
  last_finalized_tx_id: number;
}

export interface SortirMonitoringSnapshot {
  operationalDate: string;
  isAlreadyFinalized: boolean;
  summary: {
    totalSisaAwal: number;
    totalScanHariIni: number;
    totalPaketTerkumpul: number;
    totalPickup1: number;
    totalPickup2: number;
    totalSudahDiPickup: number;
    totalSisaPaketGudang: number;
    ekspedisiLengkap: number;
    ekspedisiMenunggu: number;
    ekspedisiBelum: number;
  };
  rows: SortirMonitoringRow[];
}
