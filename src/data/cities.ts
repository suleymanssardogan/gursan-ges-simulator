import climate from './solarClimate.json';

export type TurkeyRegion =
  | 'Akdeniz'
  | 'Güneydoğu Anadolu'
  | 'Doğu Anadolu'
  | 'Ege'
  | 'İç Anadolu'
  | 'Marmara'
  | 'Karadeniz';

/**
 * NASA POWER klimatolojisi (2001-2025) — il merkezi koordinatı için aylık değerler.
 * Veri scripts/fetch-nasa-power.py ile çekilir; elle girilmiş değer yoktur.
 */
export interface CitySolarData {
  plate: string;
  name: string;
  region: TurkeyRegion;
  lat: number;
  lon: number;
  elevationM: number;
  /** Yatay global ışınım, kWh/m²/gün (12 ay) */
  ghi: number[];
  /** Yatay yayılı (diffuse) ışınım, kWh/m²/gün (12 ay) */
  dhi: number[];
  /** Güney yönlü, eğim = enlem − 15° yüzey ışınımı, kWh/m²/gün */
  poaLatMinus15: number[];
  /** Güney yönlü, eğim = enlem yüzey ışınımı, kWh/m²/gün */
  poaLatitude: number[];
  /** Aylık ortalama hava sıcaklığı, °C */
  t2m: number[];
  /** Aylık ortalama günlük sıcaklık genliği, °C */
  t2mRange: number[];
  /** 2001-2025 döneminin en düşük hava sıcaklığı, °C (string Voc tasarımı) */
  t2mMinRecord: number;
}

export const CLIMATE_SOURCE = {
  name: climate.source,
  url: climate.sourceUrl,
  period: climate.period,
  fetchedAt: climate.fetchedAt,
};

export const TURKEY_CITIES: CitySolarData[] = climate.cities as CitySolarData[];

export const DAYS_IN_MONTH = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

export const MONTH_LABELS_TR = [
  'Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz',
  'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara',
];

export function annualGhi(city: CitySolarData): number {
  return city.ghi.reduce((acc, v, i) => acc + v * DAYS_IN_MONTH[i], 0);
}
