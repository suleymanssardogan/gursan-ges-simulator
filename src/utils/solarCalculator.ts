import {
  CitySolarData,
  DAYS_IN_MONTH,
  MONTH_LABELS_TR,
  annualGhi,
} from '../data/cities';
import { CwPanelModel, annualDegradationPct, panelAreaM2 } from '../data/panels';
import {
  TARIFFS,
  TariffGroup,
  kwhFromGrossBill,
  monthlyEnergyCost,
  tierGrossPrice,
} from '../data/tariffs';
import {
  eastWestFillFactor,
  monthlyPoaAnchored,
  southRowFillFactor,
} from './transposition';

export type FacilityType = 'mesken' | 'ticarethane' | 'sanayi';
export type RoofType = 'egimli' | 'duz';
export type SizingMode = 'optimal' | 'max_roof';
export type ConsumptionMode = 'bill' | 'kwh';
export type Orientation = 'south' | 'se_sw' | 'east_west' | 'east_west_dual' | 'north';

export const ORIENTATION_LABELS: Record<Orientation, string> = {
  south: 'Güney',
  se_sw: 'Güneydoğu / Güneybatı',
  east_west: 'Doğu veya Batı',
  east_west_dual: 'Doğu-Batı çift yönlü',
  north: 'Kuzey',
};

const ORIENTATION_AZIMUTHS: Record<Orientation, number[]> = {
  south: [0],
  se_sw: [45],
  east_west: [90],
  east_west_dual: [-90, 90],
  north: [180],
};

/** ETKB EVÇED dağıtım hattı tüketim noktası emisyon faktörü (kg CO2-eşd./kWh) */
export const ETKB_EMISSION_FACTOR_KG_PER_KWH = 0.462;

/** Sistem kayıp bütçesi (PR hesabındaki sabit kayıplar). Termal kayıp ayrıca aylık hesaplanır. */
export const LOSS_BUDGET = [
  { key: 'iam', label: 'Yansıma / geliş açısı (IAM)', pct: 2.5 },
  { key: 'soiling', label: 'Kirlenme / toz', pct: 3.0 },
  { key: 'shading', label: 'Gölgelenme (baca, korkuluk vb.)', pct: 1.5 },
  { key: 'mismatch', label: 'Uyumsuzluk + DC kablo', pct: 1.8 },
  { key: 'inverter', label: 'İnverter dönüşümü', pct: 2.0 },
  { key: 'ac', label: 'AC kablo / trafo', pct: 0.8 },
  { key: 'availability', label: 'Arıza / kesinti', pct: 0.5 },
  { key: 'clipping', label: 'Kırpma (inverter clipping)', pct: 0.5 },
] as const;

const BOS_EFFICIENCY = LOSS_BUDGET.reduce((acc, l) => acc * (1 - l.pct / 100), 1);

/** Düz terasta bifacial modülün arka yüz kazancı (varsayım; datasheet %10 senaryosunun yarısı) */
export const BIFACIAL_REAR_GAIN = 0.05;
export const OM_RATE = 0.008; // yıllık O&M: yatırımın %0,8'i
export const INVERTER_REPLACEMENT_YEAR = 13;
export const INVERTER_REPLACEMENT_PCT = 6; // yatırımın %6'sı
const FLAT_ROOF_SETBACK = 0.85; // korkuluk, bakım yolu, ekipman payı
const SLOPED_ROOF_USABLE = 0.84;

export interface SimulationInput {
  city: CitySolarData;
  facilityType: FacilityType;
  roofAreaM2: number;
  roofType: RoofType;
  monthlyBillTl: number;
  panel: CwPanelModel;
  sizingMode: SizingMode;
  usdTryRate: number;
  consumptionMode?: ConsumptionMode;
  monthlyKwhInput?: number;
  customCostUsdPerKwp?: number | null;
  /** Kullanıcının kendi faturasındaki birim fiyat (₺/kWh). Ticari/sanayi: KDV hariç, mesken: KDV dahil */
  customUnitPriceTl?: number | null;
  daytimeSelfConsumptionPct?: number;
  tiltDeg?: number | null;
  orientation?: Orientation;
  /** Öz-tüketilen enerjide dağıtım bedelinin ne kadarının tasarruf sayıldığı (0-100) */
  distributionSavedPct?: number;
  connectionPowerKw?: number | null;
  discountRatePct?: number;
  usableRoofFractionPct?: number | null;
}

export interface MonthlyPoint {
  month: string;
  productionKwh: number;
  consumptionKwh: number;
  selfConsumedKwh: number;
  surplusKwh: number;
  savingsTl: number;
}

export interface YearlyCashflowPoint {
  year: number;
  productionKwh: number;
  annualSavingsTl: number;
  cumulativeCashflowTl: number;
  degradationPct: number;
}

export interface StringPlan {
  stringsTotal: number;
  longStrings: number;
  longLength: number;
  shortStrings: number;
  shortLength: number;
  modulesCovered: number;
  minPerString: number;
  maxPerString: number;
  vocColdV: number;
  vmpHotV: number;
  vmpColdV: number;
  coldestTempC: number;
  maxSystemVoltageV: number;
  withinLimits: boolean;
}

export interface InverterSizingInfo {
  recommendedInverterKw: number;
  inverterCount: number;
  unitInverterKw: number;
  dcAcRatio: number;
  stringsPerInverter: number;
  strings: StringPlan;
}

export interface ScenarioSummary {
  label: string;
  paybackYears: number;
  paybackFound: boolean;
  netProfit25YearsTl: number;
  annualSavingsTl: number;
  irrPct: number | null;
}

export interface SimulationResult {
  tiltDeg: number;
  orientation: Orientation;
  roofUtilizationFactor: number;
  usableRoofAreaM2: number;
  maxPanelsOnRoof: number;
  maxRoofPowerKwp: number;
  recommendedPanels: number;
  installedPowerKwp: number;
  isRoofLimited: boolean;
  isConnectionLimited: boolean;
  totalPanelAreaM2: number;
  totalPanelWeightKg: number;
  totalRoofLoadKgPerM2: number;

  annualGhiKwhPerM2: number;
  effectivePoaIrradiance: number;
  performanceRatioPct: number;
  thermalLossPct: number;
  bifacialGainPct: number;
  specificYieldKwhPerKwp: number;
  monthlyConsumptionKwh: number;
  annualConsumptionKwh: number;
  annualProductionKwh: number;
  selfSufficiencyPct: number;
  effectiveSelfConsumptionPct: number;
  nettingRegime: 'aylık' | 'saatlik';
  isAboveSkttThreshold: boolean;
  skttThresholdKwh: number | null;
  usedCustomUnitPrice: boolean;

  effectiveUnitPriceTl: number;
  surplusUnitPriceTl: number;
  grossUnitPriceTl: number;

  turnkeyCostUsdPerKwp: number;
  kdvAddedToCapexPct: number;
  totalInvestmentUsd: number;
  totalInvestmentTl: number;
  annualSavingsTl: number;
  annualOmTl: number;
  inverterReplacementTl: number;
  paybackYears: number;
  paybackFound: boolean;
  netProfit25YearsTl: number;
  roi25YearsPct: number;
  npvTl: number;
  irrPct: number | null;
  discountRatePct: number;
  range: {
    pessimistic: ScenarioSummary;
    base: ScenarioSummary;
    optimistic: ScenarioSummary;
  };

  inverter: InverterSizingInfo;

  emissionFactorKgPerKwh: number;
  annualCo2SavedTons: number;
  co2Saved25YearsTons: number;

  monthlyData: MonthlyPoint[];
  cashflowData: YearlyCashflowPoint[];
}

/* ------------------------------------------------------------------ */
/* Yardımcılar                                                         */
/* ------------------------------------------------------------------ */

/** Ölçek ekonomisine göre anahtar teslim çatı GES maliyeti (USD/kWp, KDV hariç) */
export function getDefaultTurnkeyCostUsdPerKwp(powerKwp: number): number {
  if (powerKwp <= 10) return 920;
  if (powerKwp <= 30) return 800;
  if (powerKwp <= 100) return 720;
  if (powerKwp <= 500) return 630;
  return 570;
}

const INVERTER_UNITS_KW = [
  3, 4, 5, 6, 8, 10, 12, 15, 20, 25, 30, 36, 40, 50, 60, 70, 80, 100, 110, 125,
];

export function chooseInverter(
  dcKwp: number,
  maxAcKw?: number | null,
): { unitKw: number; count: number; acKw: number; ratio: number } {
  type InvCandidate = { unitKw: number; count: number; acKw: number; ratio: number; score: number };
  let best: InvCandidate | null = null;
  let fallback: InvCandidate | null = null;

  for (const unit of INVERTER_UNITS_KW) {
    for (let n = 1; n <= 80; n++) {
      const ac = unit * n;
      if (maxAcKw && ac > maxAcKw) continue;
      const ratio = dcKwp / ac;
      const fbScore = Math.abs(ratio - 1.2) + 0.012 * n;
      if (!fallback || fbScore < fallback.score) {
        fallback = { unitKw: unit, count: n, acKw: ac, ratio, score: fbScore };
      }
      if (ratio < 1.05 || ratio > 1.35) continue;
      if (dcKwp >= 30 && unit < 20) continue;
      if (dcKwp < 30 && n > 2) continue;
      const score = Math.abs(ratio - 1.2) + 0.012 * n;
      if (!best || score < best.score) {
        best = { unitKw: unit, count: n, acKw: ac, ratio, score };
      }
    }
  }
  const pick = best ?? fallback ?? { unitKw: 3, count: 1, acKw: 3, ratio: dcKwp / 3 };
  return { unitKw: pick.unitKw, count: pick.count, acKw: pick.acKw, ratio: pick.ratio };
}

export function planStrings(
  panelCount: number,
  panel: CwPanelModel,
  city: Pick<CitySolarData, 't2mMinRecord'>,
  facilityType: FacilityType,
): StringPlan {
  const maxSystemVoltageV = facilityType === 'mesken' ? 1000 : 1100;
  const coldT = city.t2mMinRecord;
  const vocCold = panel.voc * (1 + (panel.tempCoeffVoc / 100) * (coldT - 25));
  const vmpCold = panel.vmp * (1 + (panel.tempCoeffVoc / 100) * (coldT - 25));
  const vmpHot = panel.vmp * (1 + (panel.tempCoeffPmax / 100) * (70 - 25));
  const mpptMin = facilityType === 'mesken' ? 120 : 200;
  const mpptMax = maxSystemVoltageV - 100;

  const maxPer = Math.max(1, Math.min(Math.floor(maxSystemVoltageV / vocCold), Math.floor(mpptMax / vmpCold)));
  const minPer = Math.max(1, Math.ceil(mpptMin / vmpHot));

  const base = {
    minPerString: minPer,
    maxPerString: maxPer,
    vocColdV: Number(vocCold.toFixed(1)),
    vmpHotV: Number(vmpHot.toFixed(1)),
    vmpColdV: Number(vmpCold.toFixed(1)),
    coldestTempC: coldT,
    maxSystemVoltageV,
  };

  if (panelCount <= 0) {
    return {
      ...base,
      stringsTotal: 0,
      longStrings: 0,
      longLength: 0,
      shortStrings: 0,
      shortLength: 0,
      modulesCovered: 0,
      withinLimits: true,
    };
  }

  const targetVoltage = facilityType === 'mesken' ? 420 : 720;
  const target = Math.max(minPer, Math.min(maxPer, Math.round(targetVoltage / panel.vmp)));
  let strings = Math.max(1, Math.round(panelCount / target));
  while (strings > 1 && Math.floor(panelCount / strings) < minPer) strings--;
  while (Math.ceil(panelCount / strings) > maxPer) strings++;

  const baseLen = Math.floor(panelCount / strings);
  const rem = panelCount - baseLen * strings;
  const longStrings = rem;
  const longLength = rem > 0 ? baseLen + 1 : 0;
  const shortStrings = strings - rem;
  const shortLength = baseLen;
  const shortest = shortStrings > 0 ? shortLength : longLength;
  const longest = longStrings > 0 ? longLength : shortLength;

  return {
    ...base,
    stringsTotal: strings,
    longStrings,
    longLength,
    shortStrings,
    shortLength,
    modulesCovered: longStrings * longLength + shortStrings * shortLength,
    withinLimits: shortest >= minPer && longest <= maxPer,
  };
}

function npv(rate: number, flows: number[]): number {
  let total = 0;
  for (let i = 0; i < flows.length; i++) total += flows[i] / Math.pow(1 + rate, i);
  return total;
}

export function computeIrr(flows: number[]): number | null {
  let lo = -0.95;
  let hi = 5;
  const fLo = npv(lo, flows);
  const fHi = npv(hi, flows);
  if (!Number.isFinite(fLo) || !Number.isFinite(fHi) || fLo * fHi > 0) return null;
  for (let i = 0; i < 200; i++) {
    const mid = (lo + hi) / 2;
    const f = npv(mid, flows);
    if (Math.abs(f) < 1e-6) return mid;
    if (fLo * f < 0) hi = mid;
    else lo = mid;
  }
  return (lo + hi) / 2;
}

function withScaledDistribution(group: TariffGroup, share: number): TariffGroup {
  return {
    ...group,
    tiers: group.tiers.map((t) => ({ ...t, distribution: t.distribution * share })),
  };
}

/* ------------------------------------------------------------------ */
/* 1. Sistem tasarımı (finansal varsayımlardan bağımsız)               */
/* ------------------------------------------------------------------ */

interface Design {
  tiltDeg: number;
  orientation: Orientation;
  roofUtilizationFactor: number;
  usableRoofAreaM2: number;
  maxPanelsOnRoof: number;
  recommendedPanels: number;
  installedPowerKwp: number;
  isRoofLimited: boolean;
  isConnectionLimited: boolean;
  monthlySpecificYield: number[]; // kWh/kWp/ay (bifacial dahil, 1. yıl çarpanı hariç)
  specificYield: number;
  poaAnnual: number;
  performanceRatioPct: number;
  thermalLossPct: number;
  bifacialGainPct: number;
  monthlyKwh: number;
  tariff: TariffGroup;
  inverter: InverterSizingInfo;
}

function designSystem(input: SimulationInput): Design {
  const { city, facilityType, roofAreaM2, roofType, panel, sizingMode } = input;
  const tariff = TARIFFS[facilityType];
  const pArea = panelAreaM2(panel);

  const tiltDeg = Math.max(0, Math.min(60, input.tiltDeg ?? (roofType === 'egimli' ? 20 : 15)));
  let orientation: Orientation = input.orientation ?? 'south';
  if (roofType === 'egimli' && orientation === 'east_west_dual') orientation = 'east_west';
  const azimuths = ORIENTATION_AZIMUTHS[orientation];

  // Çatı kullanılabilir alan
  let roofUtilizationFactor: number;
  if (input.usableRoofFractionPct && input.usableRoofFractionPct > 0) {
    roofUtilizationFactor = Math.min(1, input.usableRoofFractionPct / 100);
  } else if (roofType === 'egimli') {
    roofUtilizationFactor = SLOPED_ROOF_USABLE;
  } else {
    const slopeM = panel.lengthMm / 1000;
    const fill =
      orientation === 'east_west_dual'
        ? eastWestFillFactor(tiltDeg, slopeM)
        : southRowFillFactor(city.lat, tiltDeg);
    roofUtilizationFactor = FLAT_ROOF_SETBACK * fill;
  }
  const usableRoofAreaM2 = Math.max(0, roofAreaM2 * roofUtilizationFactor);
  const maxPanelsOnRoof = Math.floor(usableRoofAreaM2 / pArea);

  // Aylık eğimli yüzey ışınımı (NASA'ya çapalı transposition), yön ortalaması
  const poaPerDay: number[] = Array(12).fill(0);
  for (const az of azimuths) {
    const m = monthlyPoaAnchored(city, tiltDeg, az);
    for (let i = 0; i < 12; i++) poaPerDay[i] += m[i] / azimuths.length;
  }

  const bifacialGain = panel.bifacial && roofType === 'duz' ? BIFACIAL_REAR_GAIN : 0;
  const monthlyFront: number[] = [];
  const monthlySpecificYield: number[] = [];
  let poaAnnual = 0;
  let thermalNum = 0;
  for (let m = 0; m < 12; m++) {
    const monthPoa = poaPerDay[m] * DAYS_IN_MONTH[m];
    const dayAmbientC = city.t2m[m] + 0.3 * city.t2mRange[m];
    const cellTempC = dayAmbientC + 25;
    const lossPct = Math.abs(panel.tempCoeffPmax) * Math.max(0, cellTempC - 25);
    const front = monthPoa * BOS_EFFICIENCY * (1 - lossPct / 100);
    monthlyFront.push(front);
    monthlySpecificYield.push(front * (1 + bifacialGain));
    poaAnnual += monthPoa;
    thermalNum += monthPoa * lossPct;
  }
  const frontYield = monthlyFront.reduce((a, b) => a + b, 0);
  const specificYield = monthlySpecificYield.reduce((a, b) => a + b, 0);
  const performanceRatioPct = poaAnnual > 0 ? (frontYield / poaAnnual) * 100 : 0;
  const thermalLossPct = poaAnnual > 0 ? thermalNum / poaAnnual : 0;

  // Tüketim
  const mode = input.consumptionMode ?? 'bill';
  const monthlyKwh =
    mode === 'kwh'
      ? Math.max(0, input.monthlyKwhInput ?? 0)
      : kwhFromGrossBill(input.monthlyBillTl, tariff);
  const annualConsumption = monthlyKwh * 12;

  // Boyutlandırma
  const neededKwp = specificYield > 0 ? annualConsumption / specificYield : 0;
  const neededPanels = Math.max(1, Math.ceil((neededKwp * 1000) / panel.powerWp));

  let panelCap = maxPanelsOnRoof;
  let isConnectionLimited = false;
  if (input.connectionPowerKw && input.connectionPowerKw > 0) {
    const gridCapPanels = Math.floor((input.connectionPowerKw * 1.3 * 1000) / panel.powerWp);
    if (gridCapPanels < panelCap) {
      panelCap = gridCapPanels;
      isConnectionLimited = true;
    }
  }

  let recommendedPanels: number;
  let isRoofLimited = false;
  if (panelCap <= 0) {
    recommendedPanels = 0;
    isRoofLimited = !isConnectionLimited;
  } else if (sizingMode === 'max_roof') {
    recommendedPanels = panelCap;
  } else if (neededPanels > panelCap) {
    recommendedPanels = panelCap;
    isRoofLimited = !isConnectionLimited;
  } else {
    recommendedPanels = neededPanels;
    isConnectionLimited = false;
  }

  const installedPowerKwp = (recommendedPanels * panel.powerWp) / 1000;

  // İnverter + string
  const inv = chooseInverter(installedPowerKwp, input.connectionPowerKw);
  const strings = planStrings(recommendedPanels, panel, city, facilityType);
  const inverter: InverterSizingInfo = {
    recommendedInverterKw: inv.acKw,
    inverterCount: inv.count,
    unitInverterKw: inv.unitKw,
    dcAcRatio: Number(inv.ratio.toFixed(2)),
    stringsPerInverter: strings.stringsTotal > 0 ? Number((strings.stringsTotal / inv.count).toFixed(1)) : 0,
    strings,
  };

  return {
    tiltDeg,
    orientation,
    roofUtilizationFactor,
    usableRoofAreaM2,
    maxPanelsOnRoof,
    recommendedPanels,
    installedPowerKwp,
    isRoofLimited,
    isConnectionLimited,
    monthlySpecificYield,
    specificYield,
    poaAnnual,
    performanceRatioPct,
    thermalLossPct,
    bifacialGainPct: bifacialGain * 100,
    monthlyKwh,
    tariff,
    inverter,
  };
}

/* ------------------------------------------------------------------ */
/* 2. Finansal model (senaryo parametreleriyle yeniden çalıştırılabilir) */
/* ------------------------------------------------------------------ */

interface Overrides {
  yieldFactor: number;
  selfShareDeltaPts: number;
  capexFactor: number;
  distributionSavedPct: number;
}

interface Financials {
  annualProductionKwh: number;
  monthlyData: MonthlyPoint[];
  effectiveSelfConsumptionPct: number;
  firstYearSavingsTl: number;
  avgSelfPriceTl: number;
  turnkeyCostUsdPerKwp: number;
  kdvAddedToCapexPct: number;
  totalInvestmentUsd: number;
  totalInvestmentTl: number;
  annualOmTl: number;
  inverterReplacementTl: number;
  cashflowData: YearlyCashflowPoint[];
  paybackYears: number;
  paybackFound: boolean;
  netProfit25YearsTl: number;
  npvTl: number;
  irr: number | null;
}

function financials(input: SimulationInput, d: Design, ov: Overrides): Financials {
  const { panel, usdTryRate } = input;
  const tariff = d.tariff;
  const kWp = d.installedPowerKwp;
  const year1Factor = panel.warrantyYear1Pct / 100;
  const cons = d.monthlyKwh;
  const annualConsumption = cons * 12;

  const isHourly = tariff.netting === 'saatlik';
  const share = Math.min(0.95, Math.max(0.2, ((input.daytimeSelfConsumptionPct ?? 68) + ov.selfShareDeltaPts) / 100));
  const customPrice = input.customUnitPriceTl && input.customUnitPriceTl > 0 ? input.customUnitPriceTl : null;
  const savingTariff = withScaledDistribution(tariff, Math.min(1, Math.max(0, ov.distributionSavedPct / 100)));
  const surplusPrice = tariff.defaultSurplusPrice;

  const paidCapKwh = annualConsumption * 2; // bedelli değerlendirilen üretim üst sınırı
  let cumulativeProd = 0;
  let totalSelf = 0;
  let totalProd = 0;
  let selfSavingsTotal = 0;
  let firstYearSavings = 0;

  const monthlyData: MonthlyPoint[] = MONTH_LABELS_TR.map((month, idx) => {
    const prod = kWp * d.monthlySpecificYield[idx] * year1Factor * ov.yieldFactor;
    const self = isHourly ? Math.min(prod * share, cons) : Math.min(prod, cons);
    const surplus = Math.max(0, prod - self);

    const paidRemaining = Math.max(0, paidCapKwh - cumulativeProd);
    const paidThisMonth = Math.min(prod, paidRemaining);
    const paidSurplus = Math.max(0, Math.min(surplus, paidThisMonth - self));
    cumulativeProd += prod;

    const selfSavings = customPrice
      ? self * customPrice
      : monthlyEnergyCost(cons, savingTariff) - monthlyEnergyCost(Math.max(0, cons - self), savingTariff);
    const savings = selfSavings + paidSurplus * surplusPrice;

    totalSelf += self;
    totalProd += prod;
    selfSavingsTotal += selfSavings;
    firstYearSavings += savings;

    return {
      month,
      productionKwh: Math.round(prod),
      consumptionKwh: Math.round(cons),
      selfConsumedKwh: Math.round(self),
      surplusKwh: Math.round(surplus),
      savingsTl: Math.round(savings),
    };
  });

  const turnkeyCostUsdPerKwp =
    input.customCostUsdPerKwp && input.customCostUsdPerKwp > 0
      ? input.customCostUsdPerKwp
      : getDefaultTurnkeyCostUsdPerKwp(kWp);
  const kdvAddedToCapexPct = tariff.kdvRecoverable ? 0 : 20;
  const totalInvestmentUsd = kWp * turnkeyCostUsdPerKwp * ov.capexFactor * (1 + kdvAddedToCapexPct / 100);
  const totalInvestmentTl = totalInvestmentUsd * usdTryRate;
  const annualOmTl = totalInvestmentTl * OM_RATE;
  const inverterReplacementTl = totalInvestmentTl * (INVERTER_REPLACEMENT_PCT / 100);

  const annualDeg = annualDegradationPct(panel);
  const nominalAnnual = kWp * d.specificYield * ov.yieldFactor;
  const cashflowData: YearlyCashflowPoint[] = [
    { year: 0, productionKwh: 0, annualSavingsTl: 0, cumulativeCashflowTl: Math.round(-totalInvestmentTl), degradationPct: 100 },
  ];
  const flows: number[] = [-totalInvestmentTl];
  let cumulative = -totalInvestmentTl;
  let paybackYears = 0;
  let paybackFound = false;
  const ret1 = panel.warrantyYear1Pct;

  for (let year = 1; year <= 25; year++) {
    const ret = year === 1 ? ret1 : ret1 - (year - 1) * annualDeg;
    const prodY = nominalAnnual * (ret / 100);
    const savingsY = firstYearSavings * (ret / ret1);
    const net = savingsY - annualOmTl - (year === INVERTER_REPLACEMENT_YEAR ? inverterReplacementTl : 0);
    const prev = cumulative;
    cumulative += net;
    flows.push(net);
    if (!paybackFound && cumulative >= 0 && net > 0) {
      paybackYears = year - 1 + Math.abs(prev) / net;
      paybackFound = true;
    }
    cashflowData.push({
      year,
      productionKwh: Math.round(prodY),
      annualSavingsTl: Math.round(net),
      cumulativeCashflowTl: Math.round(cumulative),
      degradationPct: Number(ret.toFixed(1)),
    });
  }
  if (!paybackFound) {
    const net1 = firstYearSavings - annualOmTl;
    paybackYears = net1 > 0 ? totalInvestmentTl / net1 : 99;
  }

  const rate = (input.discountRatePct ?? 8) / 100;
  return {
    annualProductionKwh: totalProd,
    monthlyData,
    effectiveSelfConsumptionPct: totalProd > 0 ? (totalSelf / totalProd) * 100 : 0,
    firstYearSavingsTl: firstYearSavings,
    avgSelfPriceTl: totalSelf > 0 ? selfSavingsTotal / totalSelf : 0,
    turnkeyCostUsdPerKwp,
    kdvAddedToCapexPct,
    totalInvestmentUsd,
    totalInvestmentTl,
    annualOmTl,
    inverterReplacementTl,
    cashflowData,
    paybackYears,
    paybackFound,
    netProfit25YearsTl: cumulative,
    npvTl: npv(rate, flows),
    irr: computeIrr(flows),
  };
}

function summarize(label: string, f: Financials): ScenarioSummary {
  return {
    label,
    paybackYears: Number(f.paybackYears.toFixed(1)),
    paybackFound: f.paybackFound,
    netProfit25YearsTl: Math.round(f.netProfit25YearsTl),
    annualSavingsTl: Math.round(f.firstYearSavingsTl),
    irrPct: f.irr === null ? null : Number((f.irr * 100).toFixed(1)),
  };
}

/* ------------------------------------------------------------------ */
/* 3. Ana giriş                                                        */
/* ------------------------------------------------------------------ */

export function runSolarSimulation(input: SimulationInput): SimulationResult {
  const d = designSystem(input);
  const { panel, city } = input;
  const baseDist = Math.min(100, Math.max(0, input.distributionSavedPct ?? 100));

  const base = financials(input, d, {
    yieldFactor: 1,
    selfShareDeltaPts: 0,
    capexFactor: 1,
    distributionSavedPct: baseDist,
  });
  const pess = financials(input, d, {
    yieldFactor: 0.95,
    selfShareDeltaPts: -15,
    capexFactor: 1.15,
    distributionSavedPct: 0,
  });
  const opt = financials(input, d, {
    yieldFactor: 1.05,
    selfShareDeltaPts: 10,
    capexFactor: 0.92,
    distributionSavedPct: 100,
  });

  const annualConsumption = d.monthlyKwh * 12;
  const totalPanelAreaM2 = d.recommendedPanels * panelAreaM2(panel);
  const totalPanelWeightKg = d.recommendedPanels * panel.weightKg;
  const totalRoofLoad = totalPanelAreaM2 > 0 ? totalPanelWeightKg / totalPanelAreaM2 + 3.5 : 0;

  const tariff = d.tariff;
  const customPrice = input.customUnitPriceTl && input.customUnitPriceTl > 0 ? input.customUnitPriceTl : null;
  const grossUnit =
    d.monthlyKwh > 0
      ? (input.consumptionMode === 'kwh'
          ? monthlyEnergyCost(d.monthlyKwh, tariff) * (tariff.kdvRecoverable ? 1 + tariff.kdvRate : 1) / d.monthlyKwh
          : input.monthlyBillTl / d.monthlyKwh)
      : tierGrossPrice(tariff.tiers[0], tariff);

  const prod25 = base.cashflowData.reduce((a, r) => a + r.productionKwh, 0);
  const annualProd = base.annualProductionKwh;

  return {
    tiltDeg: d.tiltDeg,
    orientation: d.orientation,
    roofUtilizationFactor: Number(d.roofUtilizationFactor.toFixed(3)),
    usableRoofAreaM2: d.usableRoofAreaM2,
    maxPanelsOnRoof: d.maxPanelsOnRoof,
    maxRoofPowerKwp: (d.maxPanelsOnRoof * panel.powerWp) / 1000,
    recommendedPanels: d.recommendedPanels,
    installedPowerKwp: d.installedPowerKwp,
    isRoofLimited: d.isRoofLimited,
    isConnectionLimited: d.isConnectionLimited,
    totalPanelAreaM2,
    totalPanelWeightKg,
    totalRoofLoadKgPerM2: Number(totalRoofLoad.toFixed(1)),

    annualGhiKwhPerM2: Math.round(annualGhi(city)),
    effectivePoaIrradiance: Math.round(d.poaAnnual),
    performanceRatioPct: Number(d.performanceRatioPct.toFixed(1)),
    thermalLossPct: Number(d.thermalLossPct.toFixed(1)),
    bifacialGainPct: d.bifacialGainPct,
    specificYieldKwhPerKwp: Math.round(d.specificYield),
    monthlyConsumptionKwh: Math.round(d.monthlyKwh),
    annualConsumptionKwh: Math.round(annualConsumption),
    annualProductionKwh: Math.round(annualProd),
    selfSufficiencyPct: Number((annualConsumption > 0 ? (annualProd / annualConsumption) * 100 : 0).toFixed(1)),
    effectiveSelfConsumptionPct: Number(base.effectiveSelfConsumptionPct.toFixed(1)),
    nettingRegime: tariff.netting,
    isAboveSkttThreshold:
      tariff.skttThresholdKwhPerYear !== null && annualConsumption > tariff.skttThresholdKwhPerYear,
    skttThresholdKwh: tariff.skttThresholdKwhPerYear,
    usedCustomUnitPrice: customPrice !== null,

    effectiveUnitPriceTl: Number((customPrice ?? base.avgSelfPriceTl).toFixed(2)),
    surplusUnitPriceTl: Number(tariff.defaultSurplusPrice.toFixed(2)),
    grossUnitPriceTl: Number(grossUnit.toFixed(2)),

    turnkeyCostUsdPerKwp: base.turnkeyCostUsdPerKwp,
    kdvAddedToCapexPct: base.kdvAddedToCapexPct,
    totalInvestmentUsd: Math.round(base.totalInvestmentUsd),
    totalInvestmentTl: Math.round(base.totalInvestmentTl),
    annualSavingsTl: Math.round(base.firstYearSavingsTl),
    annualOmTl: Math.round(base.annualOmTl),
    inverterReplacementTl: Math.round(base.inverterReplacementTl),
    paybackYears: Number(base.paybackYears.toFixed(1)),
    paybackFound: base.paybackFound,
    netProfit25YearsTl: Math.round(base.netProfit25YearsTl),
    roi25YearsPct: Math.round(
      base.totalInvestmentTl > 0 ? (base.netProfit25YearsTl / base.totalInvestmentTl) * 100 : 0,
    ),
    npvTl: Math.round(base.npvTl),
    irrPct: base.irr === null ? null : Number((base.irr * 100).toFixed(1)),
    discountRatePct: input.discountRatePct ?? 8,
    range: {
      pessimistic: summarize('Kötümser', pess),
      base: summarize('Baz', base),
      optimistic: summarize('İyimser', opt),
    },

    inverter: d.inverter,

    emissionFactorKgPerKwh: ETKB_EMISSION_FACTOR_KG_PER_KWH,
    annualCo2SavedTons: Number(((annualProd * ETKB_EMISSION_FACTOR_KG_PER_KWH) / 1000).toFixed(2)),
    co2Saved25YearsTons: Number(((prod25 * ETKB_EMISSION_FACTOR_KG_PER_KWH) / 1000).toFixed(1)),

    monthlyData: base.monthlyData,
    cashflowData: base.cashflowData,
  };
}

export function formatTl(value: number): string {
  return new Intl.NumberFormat('tr-TR', {
    style: 'currency',
    currency: 'TRY',
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatNumber(value: number, decimals = 0): string {
  return new Intl.NumberFormat('tr-TR', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
}
