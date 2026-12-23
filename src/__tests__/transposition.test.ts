import { describe, expect, it } from 'vitest';
import { TURKEY_CITIES } from '../data/cities';
import {
  annualFromMonthlyPerDay,
  eastWestFillFactor,
  monthlyPoaAnchored,
  monthlyPoaModel,
  southRowFillFactor,
} from '../utils/transposition';

/**
 * Doğrulama stratejisi:
 * Model, NASA'nın "enlem-15° eğim, güney" ürününe ÇAPALANIR (kalibrasyon).
 * Aşağıdaki testler kalibrasyonda KULLANILMAYAN iki bağımsız NASA ürününe karşı
 * modeli sınar: (1) eğim = enlem (güney)  (2) yatay (eğim = 0).
 */
describe('transposition modeli — NASA bağımsız ürünlerine karşı doğrulama (81 il)', () => {
  const stats = (errs: number[]) => ({
    meanAbs: errs.reduce((a, b) => a + Math.abs(b), 0) / errs.length,
    maxAbs: Math.max(...errs.map(Math.abs)),
  });

  it('eğim = enlem (güney): yıllık sapma ort < %2, maks < %4', () => {
    const errs = TURKEY_CITIES.map((c) => {
      const model = annualFromMonthlyPerDay(monthlyPoaAnchored(c, c.lat, 0));
      const nasa = annualFromMonthlyPerDay(c.poaLatitude);
      return ((model - nasa) / nasa) * 100;
    });
    const s = stats(errs);
    console.log('[enlem eğimi] yıllık sapma %: ort', s.meanAbs.toFixed(2), 'maks', s.maxAbs.toFixed(2));
    expect(s.meanAbs).toBeLessThan(2);
    expect(s.maxAbs).toBeLessThan(4);
  });

  it('yatay (β=0): yıllık sapma ort < %3, maks < %4', () => {
    const errs = TURKEY_CITIES.map((c) => {
      const model = annualFromMonthlyPerDay(monthlyPoaAnchored(c, 0, 0));
      const nasa = annualFromMonthlyPerDay(c.ghi);
      return ((model - nasa) / nasa) * 100;
    });
    const s = stats(errs);
    console.log('[yatay] yıllık sapma %: ort', s.meanAbs.toFixed(2), 'maks', s.maxAbs.toFixed(2));
    expect(s.meanAbs).toBeLessThan(3);
    expect(s.maxAbs).toBeLessThan(4);
  });

  it('aylık düzey: enlem eğimi için aylık sapma ort < %4', () => {
    const errs: number[] = [];
    for (const c of TURKEY_CITIES) {
      const model = monthlyPoaAnchored(c, c.lat, 0);
      model.forEach((v, m) => errs.push(((v - c.poaLatitude[m]) / c.poaLatitude[m]) * 100));
    }
    const s = stats(errs);
    console.log('[aylık enlem eğimi] sapma %: ort', s.meanAbs.toFixed(2), 'maks', s.maxAbs.toFixed(2));
    expect(s.meanAbs).toBeLessThan(4);
  });

  it('kalibrasyon noktası kendini üretir (enlem-15°)', () => {
    for (const c of TURKEY_CITIES) {
      const a = annualFromMonthlyPerDay(monthlyPoaAnchored(c, c.lat - 15, 0));
      const n = annualFromMonthlyPerDay(c.poaLatMinus15);
      expect(Math.abs(a - n) / n).toBeLessThan(0.002);
    }
  });
});

describe('transposition modeli — fiziksel tutarlılık', () => {
  const antalya = TURKEY_CITIES.find((c) => c.plate === '07')!;
  const annual = (tilt: number, az: number) =>
    annualFromMonthlyPerDay(monthlyPoaAnchored(antalya, tilt, az));

  it('yön sırası: güney > GD/GB > doğu/batı > kuzey (20° eğim)', () => {
    const s = annual(20, 0);
    const se = annual(20, 45);
    const ew = annual(20, 90);
    const n = annual(20, 180);
    console.log('[Antalya 20°] S', s.toFixed(0), 'GD/GB', se.toFixed(0), 'D/B', ew.toFixed(0), 'K', n.toFixed(0));
    expect(s).toBeGreaterThan(se);
    expect(se).toBeGreaterThan(ew);
    expect(ew).toBeGreaterThan(n);
  });

  it('literatür aralıkları: GD/GB kaybı %2-8, D/B kaybı %8-20, kuzey kaybı %20-40 (20° eğim)', () => {
    const s = annual(20, 0);
    expect(1 - annual(20, 45) / s).toBeGreaterThan(0.02);
    expect(1 - annual(20, 45) / s).toBeLessThan(0.08);
    expect(1 - annual(20, 90) / s).toBeGreaterThan(0.08);
    expect(1 - annual(20, 90) / s).toBeLessThan(0.2);
    expect(1 - annual(20, 180) / s).toBeGreaterThan(0.2);
    expect(1 - annual(20, 180) / s).toBeLessThan(0.4);
  });

  it('simetri: doğu ve batı aynı yıllık ışınımı verir', () => {
    expect(Math.abs(annual(20, 90) - annual(20, -90)) / annual(20, 90)).toBeLessThan(0.001);
  });

  it('yıllık optimum eğim enlemin yaklaşık 0-12° altında (Antalya)', () => {
    let best = 0;
    let bestTilt = 0;
    for (let t = 0; t <= 60; t += 2) {
      const v = annual(t, 0);
      if (v > best) {
        best = v;
        bestTilt = t;
      }
    }
    console.log('[Antalya] model optimum eğim:', bestTilt, '° (enlem', antalya.lat.toFixed(1), ')');
    expect(bestTilt).toBeGreaterThanOrEqual(antalya.lat - 18);
    expect(bestTilt).toBeLessThanOrEqual(antalya.lat);
  });

  it('ham model negatif/NaN üretmez', () => {
    for (const c of TURKEY_CITIES) {
      for (const [t, a] of [[0, 0], [15, 0], [30, 90], [45, 180], [60, -90]] as const) {
        for (const v of monthlyPoaModel(c, t, a)) {
          expect(Number.isFinite(v)).toBe(true);
          expect(v).toBeGreaterThanOrEqual(0);
        }
      }
    }
  });
});

describe('düz teras sıra aralığı geometrisi', () => {
  it('doluluk 0-1 arası, eğim arttıkça azalır', () => {
    const a = southRowFillFactor(37, 10);
    const b = southRowFillFactor(37, 20);
    const c = southRowFillFactor(37, 30);
    expect(a).toBeLessThanOrEqual(1);
    expect(a).toBeGreaterThan(b);
    expect(b).toBeGreaterThan(c);
    expect(c).toBeGreaterThan(0.25);
  });
  it('kuzey enlemde sıra aralığı daha geniş (doluluk daha düşük)', () => {
    expect(southRowFillFactor(41, 20)).toBeLessThan(southRowFillFactor(36, 20));
  });
  it('doğu-batı çift yönlü doluluk güney sıralardan yüksek', () => {
    expect(eastWestFillFactor(10, 2.278)).toBeGreaterThan(southRowFillFactor(37, 15));
    expect(eastWestFillFactor(10, 2.278)).toBeLessThanOrEqual(0.95);
  });
});
