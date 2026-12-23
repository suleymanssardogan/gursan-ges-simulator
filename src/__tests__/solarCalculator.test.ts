import { describe, expect, it } from 'vitest';
import { TURKEY_CITIES } from '../data/cities';
import { CW_PANELS } from '../data/panels';
import {
  ETKB_EMISSION_FACTOR_KG_PER_KWH,
  INVERTER_REPLACEMENT_YEAR,
  chooseInverter,
  computeIrr,
  planStrings,
  runSolarSimulation,
} from '../utils/solarCalculator';

const antalya = TURKEY_CITIES.find((c) => c.plate === '07')!;
const istanbul = TURKEY_CITIES.find((c) => c.plate === '34')!;
const konya = TURKEY_CITIES.find((c) => c.plate === '42')!;
const ankara = TURKEY_CITIES.find((c) => c.plate === '06')!;
const izmir = TURKEY_CITIES.find((c) => c.plate === '35')!;

describe('inverter ve string boyutlandırma', () => {
  it('DC/AC oranı tüm tipik güçlerde 1.05 - 1.35 aralığında kalır', () => {
    for (const kwp of [5, 10, 25, 60, 120, 181.8, 242.8, 450, 800]) {
      const inv = chooseInverter(kwp);
      expect(inv.ratio).toBeGreaterThanOrEqual(1.05);
      expect(inv.ratio).toBeLessThanOrEqual(1.35);
    }
  });

  it('string planı tüm modülleri eksiksiz ve fazla olmadan kapsar', () => {
    for (const count of [15, 126, 198, 303, 445, 460]) {
      for (const [city, fac, panel] of [
        [antalya, 'sanayi', CW_PANELS[1]],
        [istanbul, 'ticarethane', CW_PANELS[2]],
        [ankara, 'sanayi', CW_PANELS[1]],
        [izmir, 'mesken', CW_PANELS[0]],
      ] as const) {
        const plan = planStrings(count, panel, city, fac);
        expect(plan.modulesCovered).toBe(count);
        expect(plan.withinLimits).toBe(true);
      }
    }
    const single = planStrings(1, CW_PANELS[0], izmir, 'mesken');
    expect(single.modulesCovered).toBe(1);
    expect(single.withinLimits).toBe(false);
  });
});

describe('mühendislik, KDV, mahsuplaşma ve finansal tutarlılık', () => {
  it('1. yıl üretimi KPI ve nakit akışında birebir aynıdır; 13. yılda inverter değişimi düşülür', () => {
    const r = runSolarSimulation({
      city: antalya,
      facilityType: 'sanayi',
      roofAreaM2: 1200,
      roofType: 'egimli',
      monthlyBillTl: 145000,
      panel: CW_PANELS[1],
      sizingMode: 'optimal',
      usdTryRate: 51.47,
    });

    expect(r.kdvAddedToCapexPct).toBe(0);
    expect(Math.abs(r.annualProductionKwh - r.cashflowData[1].productionKwh)).toBeLessThanOrEqual(2);
    expect(r.performanceRatioPct).toBeGreaterThan(75);
    expect(r.performanceRatioPct).toBeLessThan(86);

    const expectedCo2 = Number(((r.annualProductionKwh * ETKB_EMISSION_FACTOR_KG_PER_KWH) / 1000).toFixed(2));
    expect(Math.abs(r.annualCo2SavedTons - expectedCo2)).toBeLessThanOrEqual(0.02);

    // 13. yılda inverter değişimi nedeniyle net nakit akışı 12. ve 14. yıllardan belirgin düşük olmalı
    const y12 = r.cashflowData[INVERTER_REPLACEMENT_YEAR - 1].annualSavingsTl;
    const y13 = r.cashflowData[INVERTER_REPLACEMENT_YEAR].annualSavingsTl;
    const y14 = r.cashflowData[INVERTER_REPLACEMENT_YEAR + 1].annualSavingsTl;
    expect(y13).toBeLessThan(y12 - r.inverterReplacementTl * 0.8);
    expect(y13).toBeLessThan(y14 - r.inverterReplacementTl * 0.8);
  });

  it('mesken abonesinde %20 KDV yatırıma eklenir ve aylık mahsuplaşma uygulanır', () => {
    const r = runSolarSimulation({
      city: izmir,
      facilityType: 'mesken',
      roofAreaM2: 95,
      roofType: 'egimli',
      monthlyBillTl: 3800,
      panel: CW_PANELS[0],
      sizingMode: 'optimal',
      usdTryRate: 51.47,
    });
    expect(r.kdvAddedToCapexPct).toBe(20);
    expect(r.nettingRegime).toBe('aylık');
    expect(r.isAboveSkttThreshold).toBe(false);
  });

  it('kötümser <= baz <= iyimser senaryo sıralaması her zaman korunur', () => {
    const r = runSolarSimulation({
      city: konya,
      facilityType: 'sanayi',
      roofAreaM2: 2000,
      roofType: 'egimli',
      monthlyBillTl: 220000,
      panel: CW_PANELS[1],
      sizingMode: 'optimal',
      usdTryRate: 51.47,
    });
    expect(r.range.pessimistic.netProfit25YearsTl).toBeLessThan(r.range.base.netProfit25YearsTl);
    expect(r.range.base.netProfit25YearsTl).toBeLessThan(r.range.optimistic.netProfit25YearsTl);
    expect(r.range.pessimistic.paybackYears).toBeGreaterThanOrEqual(r.range.base.paybackYears);
    expect(r.range.base.paybackYears).toBeGreaterThanOrEqual(r.range.optimistic.paybackYears);
  });

  it('dağıtım bedeli kurtarılmadığında (%0) tasarruf düşer ve geri dönüş uzar', () => {
    const base = {
      city: antalya,
      facilityType: 'sanayi' as const,
      roofAreaM2: 1200,
      roofType: 'egimli' as const,
      monthlyBillTl: 145000,
      panel: CW_PANELS[1],
      sizingMode: 'optimal' as const,
      usdTryRate: 51.47,
    };
    const r100 = runSolarSimulation({ ...base, distributionSavedPct: 100 });
    const r0 = runSolarSimulation({ ...base, distributionSavedPct: 0 });
    expect(r0.annualSavingsTl).toBeLessThan(r100.annualSavingsTl);
    expect(r0.paybackYears).toBeGreaterThan(r100.paybackYears);
  });

  it('doğrudan kWh girişi (consumptionMode: kwh) ile fatura girişi tutarlıdır', () => {
    const rBill = runSolarSimulation({
      city: antalya,
      facilityType: 'sanayi',
      roofAreaM2: 1200,
      roofType: 'egimli',
      monthlyBillTl: 145000,
      panel: CW_PANELS[1],
      sizingMode: 'optimal',
      usdTryRate: 51.47,
    });
    const rKwh = runSolarSimulation({
      city: antalya,
      facilityType: 'sanayi',
      roofAreaM2: 1200,
      roofType: 'egimli',
      monthlyBillTl: 0,
      consumptionMode: 'kwh',
      monthlyKwhInput: rBill.monthlyConsumptionKwh,
      panel: CW_PANELS[1],
      sizingMode: 'optimal',
      usdTryRate: 51.47,
    });
    expect(Math.abs(rBill.installedPowerKwp - rKwh.installedPowerKwp)).toBeLessThan(1);
  });

  it('bağlantı gücü sınırı kurulu gücü kısıtlar', () => {
    const r = runSolarSimulation({
      city: antalya,
      facilityType: 'sanayi',
      roofAreaM2: 3000,
      roofType: 'egimli',
      monthlyBillTl: 400000,
      panel: CW_PANELS[1],
      sizingMode: 'max_roof',
      usdTryRate: 51.47,
      connectionPowerKw: 100,
    });
    expect(r.isConnectionLimited).toBe(true);
    expect(r.inverter.recommendedInverterKw).toBeLessThanOrEqual(100);
  });

  it('kuzey veya doğu-batı yönü güneyden düşük spesifik verim üretir', () => {
    const base = {
      city: antalya,
      facilityType: 'sanayi' as const,
      roofAreaM2: 1200,
      roofType: 'egimli' as const,
      monthlyBillTl: 145000,
      panel: CW_PANELS[1],
      sizingMode: 'optimal' as const,
      usdTryRate: 51.47,
      tiltDeg: 20,
    };
    const rSouth = runSolarSimulation({ ...base, orientation: 'south' });
    const rEW = runSolarSimulation({ ...base, orientation: 'east_west' });
    const rNorth = runSolarSimulation({ ...base, orientation: 'north' });
    expect(rSouth.specificYieldKwhPerKwp).toBeGreaterThan(rEW.specificYieldKwhPerKwp);
    expect(rEW.specificYieldKwhPerKwp).toBeGreaterThan(rNorth.specificYieldKwhPerKwp);
  });

  it('computeIrr basit nakit akışında beklenen IRR değerini verir', () => {
    const irr = computeIrr([-100, 30, 30, 30, 30, 30]);
    expect(irr).not.toBeNull();
    expect(irr!).toBeCloseTo(0.1524, 3);
  });
});
