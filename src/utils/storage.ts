import { DEFAULT_IEC_FORM_DATA, SavedIecRecord } from '../types/iec';

const STORAGE_KEY = 'dgft_iec_saved_records_v1';

const INITIAL_SEED_RECORDS: SavedIecRecord[] = [
  {
    id: 'seed-gaurang-001',
    savedAt: '2026-12-17T10:00:00.000Z',
    tenderRef: 'GEM/2026/B/4891204',
    data: DEFAULT_IEC_FORM_DATA,
  },
];

export function loadSavedRecords(): SavedIecRecord[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_SEED_RECORDS));
      return INITIAL_SEED_RECORDS;
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed;
    }
    return INITIAL_SEED_RECORDS;
  } catch {
    return INITIAL_SEED_RECORDS;
  }
}

export function persistSavedRecords(records: SavedIecRecord[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
  } catch {
    // Ignore storage quota errors gracefully
  }
}
