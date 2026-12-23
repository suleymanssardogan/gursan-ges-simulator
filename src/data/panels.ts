/**
 * CW Enerji resmi teknik veri kağıtlarından (datasheet) birebir alınmış değerler.
 *
 * Kaynak PDF'ler (cw-enerji.com, Aralık 2026'da indirildi):
 *  - 108TN10 450-420Wp TopCon N-Type      (Ver.2612.18) images/down_file/108tn10-450-420wp-topcon-n-type-gunes-panelleri-929-tr.pdf
 *  - 144TN10 620-590Wp TopCon N-Type      (Ver.2611.30) images/down_file/144tn10-620-590wp-topcon-n-type-gunes-panelleri-896-tr.pdf
 *  - 108TNB12R 535-510Wp TopCon N-Type G2G             images/down_file/108tnb12r-535-510wp-topcon-n-type-g2g-gunes-panelleri-1559-tr.pdf
 *
 * Tüm elektriksel değerler STC (1000 W/m², AM1.5, 25°C hücre) koşullarındadır.
 */
export interface CwPanelModel {
  id: string;
  code: string;
  series: string;
  cellType: string;
  cellLayout: string;
  bifacial: boolean;
  powerWp: number;
  efficiencyPct: number;
  vmp: number; // V
  imp: number; // A
  voc: number; // V
  isc: number; // A
  maxSystemVoltage: number; // V DC
  maxSeriesFuseA: number;
  lengthMm: number;
  widthMm: number;
  thicknessMm: number;
  weightKg: number;
  tempCoeffPmax: number; // %/°C
  tempCoeffVoc: number; // %/°C
  tempCoeffIsc: number; // %/°C
  /** Doğrusal performans garantisi: 1. yıl %99, 12. yıl %94,6, 30. yıl %87,4 */
  warrantyYear1Pct: number;
  warrantyYear30Pct: number;
  productWarrantyYears: number;
  performanceWarrantyYears: number;
  windSnowLoadPa: string;
  powerTolerance: string;
  datasheetUrl: string;
  datasheetVersion: string;
  recommendedFor: string;
}

export const CW_PANELS: CwPanelModel[] = [
  {
    id: 'cwt440',
    code: 'CWT440-108TN10',
    series: '108TN10 · M10 Half-Cut',
    cellType: 'N-Type TOPCon Monokristal, 16BB',
    cellLayout: '108 (6×18) · 182,2×91,8 mm',
    bifacial: false,
    powerWp: 440,
    efficiencyPct: 22.53,
    vmp: 32.74,
    imp: 13.44,
    voc: 38.91,
    isc: 14.24,
    maxSystemVoltage: 1500,
    maxSeriesFuseA: 25,
    lengthMm: 1722,
    widthMm: 1134,
    thicknessMm: 30,
    weightKg: 21.45,
    tempCoeffPmax: -0.3,
    tempCoeffVoc: -0.26,
    tempCoeffIsc: 0.04,
    warrantyYear1Pct: 99,
    warrantyYear30Pct: 87.4,
    productWarrantyYears: 12,
    performanceWarrantyYears: 30,
    windSnowLoadPa: '2400 / 5400 Pa',
    powerTolerance: '0 ~ +5 W',
    datasheetUrl:
      'https://cw-enerji.com/images/down_file/108tn10-450-420wp-topcon-n-type-gunes-panelleri-929-tr.pdf',
    datasheetVersion: 'Ver.2612.18',
    recommendedFor: 'Konut ve küçük ticari çatılar',
  },
  {
    id: 'cwt600',
    code: 'CWT600-144TN10',
    series: '144TN10 · M10 Half-Cut',
    cellType: 'N-Type TOPCon Monokristal, 16BB',
    cellLayout: '144 (6×24) · 182,2×91,8 mm',
    bifacial: false,
    powerWp: 600,
    efficiencyPct: 23.23,
    vmp: 43.75,
    imp: 13.72,
    voc: 52.38,
    isc: 14.42,
    maxSystemVoltage: 1500,
    maxSeriesFuseA: 30,
    lengthMm: 2278,
    widthMm: 1134,
    thicknessMm: 35,
    weightKg: 29.0,
    tempCoeffPmax: -0.3,
    tempCoeffVoc: -0.26,
    tempCoeffIsc: 0.04,
    warrantyYear1Pct: 99,
    warrantyYear30Pct: 87.4,
    productWarrantyYears: 12,
    performanceWarrantyYears: 30,
    windSnowLoadPa: '2400 / 5400 Pa',
    powerTolerance: '0 ~ +5 W',
    datasheetUrl:
      'https://cw-enerji.com/images/down_file/144tn10-620-590wp-topcon-n-type-gunes-panelleri-896-tr.pdf',
    datasheetVersion: 'Ver.2611.30',
    recommendedFor: 'Ticari ve sanayi çatıları',
  },
  {
    id: 'cwt520',
    code: 'CWT520-108TNB12R',
    series: '108TNB12R · G12R Bifacial G2G',
    cellType: 'N-Type TOPCon Bifacial, çift cam (2,0+2,0 mm)',
    cellLayout: '108 (6×18) · 182×105 mm',
    bifacial: true,
    powerWp: 520,
    efficiencyPct: 23.34,
    vmp: 34.15,
    imp: 15.23,
    voc: 40.35,
    isc: 16.07,
    maxSystemVoltage: 1500,
    maxSeriesFuseA: 25,
    lengthMm: 1965,
    widthMm: 1134,
    thicknessMm: 30,
    weightKg: 27.8,
    tempCoeffPmax: -0.29,
    tempCoeffVoc: -0.25,
    tempCoeffIsc: 0.041,
    warrantyYear1Pct: 99,
    warrantyYear30Pct: 87.4,
    productWarrantyYears: 12,
    performanceWarrantyYears: 30,
    windSnowLoadPa: '2400 / 5400 Pa',
    powerTolerance: '0 ~ +5 W',
    datasheetUrl:
      'https://cw-enerji.com/images/down_file/108tnb12r-535-510wp-topcon-n-type-g2g-gunes-panelleri-1559-tr.pdf',
    datasheetVersion: '2026',
    recommendedFor: 'Düz teras ve açık renkli membran çatılar',
  },
];

export function panelAreaM2(p: CwPanelModel): number {
  return (p.lengthMm * p.widthMm) / 1_000_000;
}

/** Datasheet doğrusal garantisinden yıllık degradasyon: (99 − 87,4) / 29 = %0,40 */
export function annualDegradationPct(p: CwPanelModel): number {
  return (p.warrantyYear1Pct - p.warrantyYear30Pct) / 29;
}
