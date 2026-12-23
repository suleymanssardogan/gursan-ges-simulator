/**
 * EPDK Ulusal Tarife Tablosu — Alçak Gerilim, tek zamanlı, tek terimli
 * Yürürlük: 4 Nisan 2026. Bedeller vergiler hariç TL/kWh.
 *
 * NOT: Değerler kamuya açık ikincil kaynaklardan derlenmiştir; resmi EPDK
 * tarife tablosu ile teyit edilmelidir. Arayüzden birim fiyat girilerek
 * (ör. Son Kaynak Tedarik Tarifesi veya ikili anlaşma) geçersiz kılınabilir.
 *
 * Vergiler:
 *  - BTV (2464 s. Belediye Gelirleri Kanunu md. 34): sanayi %1, diğer %5 — yalnız aktif enerji bedeli üzerinden
 *  - KDV: mesken %10, ticarethane/sanayi %20 (ticari aboneler için indirilebilir)
 *
 * Mahsuplaşma (Lisanssız Üretim Yönetmeliği, 1 Mayıs 2026 sonrası):
 *  - Mesken: aylık mahsuplaşma
 *  - Mesken dışı: saatlik mahsuplaşma
 *  - Bedelli değerlendirilen üretim: önceki yıl tüketiminin en fazla 2 katı
 */
import type { FacilityType } from '../utils/solarCalculator';

export interface TariffTier {
  limitKwhPerMonth: number; // kademe üst sınırı (aylık)
  activeEnergy: number; // TL/kWh
  distribution: number; // TL/kWh
}

export interface TariffGroup {
  label: string;
  tiers: TariffTier[];
  btvRate: number;
  kdvRate: number;
  kdvRecoverable: boolean;
  netting: 'aylık' | 'saatlik';
  /** İhtiyaç fazlası için varsayılan alım fiyatı: grubun (1. kademe) tek zamanlı aktif enerji bedeli */
  defaultSurplusPrice: number;
  /** Bu tüketimin üzerinde SKTT uygulanabilir (yıllık kWh); null = doğrulanmadı, uyarı gösterilmez */
  skttThresholdKwhPerYear: number | null;
}

export const TARIFF_EFFECTIVE_DATE = '4 Nisan 2026';

export const TARIFFS: Record<FacilityType, TariffGroup> = {
  mesken: {
    label: 'Mesken',
    tiers: [
      { limitKwhPerMonth: 240, activeEnergy: 0.4941, distribution: 2.4249 },
      { limitKwhPerMonth: Infinity, activeEnergy: 1.8958, distribution: 2.4249 },
    ],
    btvRate: 0.05,
    kdvRate: 0.1,
    kdvRecoverable: false,
    netting: 'aylık',
    defaultSurplusPrice: 0.4941,
    skttThresholdKwhPerYear: null,
  },
  ticarethane: {
    label: 'Ticarethane',
    tiers: [
      { limitKwhPerMonth: 900, activeEnergy: 2.873087, distribution: 2.479368 },
      { limitKwhPerMonth: Infinity, activeEnergy: 3.454688, distribution: 2.479368 },
    ],
    btvRate: 0.05,
    kdvRate: 0.2,
    kdvRecoverable: true,
    netting: 'saatlik',
    defaultSurplusPrice: 2.873087,
    skttThresholdKwhPerYear: 15000,
  },
  sanayi: {
    label: 'Sanayi',
    tiers: [{ limitKwhPerMonth: Infinity, activeEnergy: 2.9853, distribution: 1.8295 }],
    btvRate: 0.01,
    kdvRate: 0.2,
    kdvRecoverable: true,
    netting: 'saatlik',
    defaultSurplusPrice: 2.9853,
    skttThresholdKwhPerYear: 15000,
  },
};

/** Bir kademenin vergiler dahil birim fiyatı */
export function tierGrossPrice(t: TariffTier, g: TariffGroup): number {
  return (t.activeEnergy * (1 + g.btvRate) + t.distribution) * (1 + g.kdvRate);
}

/**
 * Aylık tüketim için abonenin katlandığı gerçek maliyet.
 * Ticari abonede KDV indirilebildiği için KDV hariç; meskende KDV dahil.
 */
export function monthlyEnergyCost(kwh: number, g: TariffGroup): number {
  let remaining = Math.max(0, kwh);
  let prevLimit = 0;
  let cost = 0;
  for (const t of g.tiers) {
    const span = t.limitKwhPerMonth - prevLimit;
    const used = Math.min(remaining, span);
    cost += used * (t.activeEnergy * (1 + g.btvRate) + t.distribution);
    remaining -= used;
    prevLimit = t.limitKwhPerMonth;
    if (remaining <= 0) break;
  }
  return g.kdvRecoverable ? cost : cost * (1 + g.kdvRate);
}

/** Vergiler dahil fatura tutarından aylık kWh tüketimini kademe kademe geri hesaplar */
export function kwhFromGrossBill(billTl: number, g: TariffGroup): number {
  let remaining = Math.max(0, billTl);
  let prevLimit = 0;
  let kwh = 0;
  for (const t of g.tiers) {
    const price = tierGrossPrice(t, g);
    const span = t.limitKwhPerMonth - prevLimit;
    const spanCost = span * price;
    if (remaining <= spanCost) {
      kwh += remaining / price;
      return kwh;
    }
    kwh += span;
    remaining -= spanCost;
    prevLimit = t.limitKwhPerMonth;
  }
  return kwh;
}
