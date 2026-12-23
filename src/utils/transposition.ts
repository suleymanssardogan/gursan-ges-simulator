/**
 * Eğimli yüzey ışınımı (transposition) modeli.
 *
 * Girdi: NASA POWER aylık ortalama günlük yatay global (GHI) ve yayılı (DHI) ışınım.
 * Yöntem:
 *  - Her ay için Klein'ın temsilci günü (Duffie & Beckman).
 *  - Saatlik dağılım: Collares-Pereira & Rabl (global) + Liu & Jordan (yayılı).
 *  - Eğimli yüzeye dönüşüm: Hay-Davies anizotropik model + zemin yansıması (albedo 0,20).
 *
 * Mutlak değer NASA'nın kendi eğimli yüzey ürünüyle (enlem-15° eğim, güney) ÇAPALANIR:
 * model(β,γ) × [NASA(enlem-15°) / model(enlem-15°)]. Böylece modelin sistematik sapması
 * giderilir ve sadece eğim/yön DEĞİŞİMİ modelden gelir. Doğrulama: src/__tests__ içinde,
 * kalibrasyonda kullanılmayan iki NASA ürününe (enlem eğimi ve yatay) karşı 81 ilde test edilir.
 *
 * Azimut: 0 = güney, +90 = batı, -90 = doğu, 180 = kuzey.
 */
import type { CitySolarData } from '../data/cities';

const DEG = Math.PI / 180;
const REP_DAY = [17, 47, 75, 105, 135, 162, 198, 228, 258, 288, 318, 344];
const GSC_KW = 1.367;
export const GROUND_ALBEDO = 0.2;

function declinationRad(n: number): number {
  return 23.45 * DEG * Math.sin(DEG * (360 * (284 + n)) / 365);
}

/** Bir ay için günlük eğimli yüzey ışınımı, kWh/m²/gün (ham model, çapasız) */
export function monthlyPoaModel(
  city: Pick<CitySolarData, 'lat' | 'ghi' | 'dhi'>,
  tiltDeg: number,
  azimuthDeg: number,
  albedo = GROUND_ALBEDO,
): number[] {
  const phi = city.lat * DEG;
  const beta = tiltDeg * DEG;
  const gamma = azimuthDeg * DEG;
  const out: number[] = [];

  for (let m = 0; m < 12; m++) {
    const n = REP_DAY[m];
    const delta = declinationRad(n);
    const H = city.ghi[m];
    const Hd = Math.min(city.dhi[m], H);

    const cosWs = Math.max(-1, Math.min(1, -Math.tan(phi) * Math.tan(delta)));
    const ws = Math.acos(cosWs);
    const wsDeg = ws / DEG;
    const a = 0.409 + 0.5016 * Math.sin((wsDeg - 60) * DEG);
    const b = 0.6609 - 0.4767 * Math.sin((wsDeg - 60) * DEG);
    const denom = Math.sin(ws) - ws * Math.cos(ws);
    const e0 = 1 + 0.033 * Math.cos((DEG * 360 * n) / 365);

    const steps = 144;
    const dOmega = (2 * ws) / steps;
    const dtHours = dOmega / (15 * DEG);
    let total = 0;

    for (let k = 0; k < steps; k++) {
      const omega = -ws + (k + 0.5) * dOmega;
      const cosO = Math.cos(omega);
      const rt = ((Math.PI / 24) * (a + b * cosO) * (cosO - cosWs)) / denom;
      const rd = ((Math.PI / 24) * (cosO - cosWs)) / denom;
      const I = Math.max(0, rt * H); // kW/m² (saatlik ortalama)
      const Id = Math.min(I, Math.max(0, rd * Hd));
      const Ib = Math.max(0, I - Id);

      const cosZ = Math.sin(phi) * Math.sin(delta) + Math.cos(phi) * Math.cos(delta) * cosO;
      if (cosZ <= 0.02) continue;

      const cosT =
        Math.sin(delta) * Math.sin(phi) * Math.cos(beta) -
        Math.sin(delta) * Math.cos(phi) * Math.sin(beta) * Math.cos(gamma) +
        Math.cos(delta) * Math.cos(phi) * Math.cos(beta) * cosO +
        Math.cos(delta) * Math.sin(phi) * Math.sin(beta) * Math.cos(gamma) * cosO +
        Math.cos(delta) * Math.sin(beta) * Math.sin(gamma) * Math.sin(omega);

      const Rb = Math.max(0, cosT) / cosZ;
      const I0h = GSC_KW * e0 * cosZ;
      const Ai = Math.max(0, Math.min(1, Ib / I0h)); // anizotropi indeksi

      const It =
        (Ib + Id * Ai) * Math.min(Rb, 8) +
        Id * (1 - Ai) * ((1 + Math.cos(beta)) / 2) +
        I * albedo * ((1 - Math.cos(beta)) / 2);

      total += It * dtHours;
    }
    out.push(total);
  }
  return out;
}

/** NASA'nın enlem-15° güney yüzeyine çapalanmış aylık günlük POA (kWh/m²/gün) */
export function monthlyPoaAnchored(
  city: CitySolarData,
  tiltDeg: number,
  azimuthDeg: number,
): number[] {
  const refTilt = Math.max(0, city.lat - 15);
  const refModel = monthlyPoaModel(city, refTilt, 0);
  const target = monthlyPoaModel(city, tiltDeg, azimuthDeg);
  return target.map((v, m) => {
    const ratio = refModel[m] > 0 ? city.poaLatMinus15[m] / refModel[m] : 1;
    return v * Math.max(0.85, Math.min(1.15, ratio));
  });
}

/**
 * Düz teras: güneye bakan sıralarda gölgesiz aralık için panel alanı / çatı alanı oranı.
 * Kriter: 21 Aralık, güneş saati 10:00 (ve 14:00) gölgesiz.
 */
export function southRowFillFactor(latDeg: number, tiltDeg: number): number {
  if (tiltDeg <= 0.5) return 1;
  const phi = latDeg * DEG;
  const delta = -23.45 * DEG;
  const omega = -30 * DEG; // 10:00
  const sinAlt = Math.sin(phi) * Math.sin(delta) + Math.cos(phi) * Math.cos(delta) * Math.cos(omega);
  const alt = Math.asin(sinAlt);
  const cosAzFromSouth = (sinAlt * Math.sin(phi) - Math.sin(delta)) / (Math.cos(alt) * Math.cos(phi));
  const beta = tiltDeg * DEG;
  const pitchFactor = Math.cos(beta) + (Math.sin(beta) * Math.max(0, cosAzFromSouth)) / Math.tan(alt);
  return Math.min(1, 1 / pitchFactor);
}

/** Doğu-batı çift yönlü (sırt sırta) dizilim: panel alanı / çatı alanı */
export function eastWestFillFactor(tiltDeg: number, slopeLengthM: number): number {
  const beta = tiltDeg * DEG;
  const pitch = 2 * slopeLengthM * Math.cos(beta) + 0.4;
  return Math.min(0.95, (2 * slopeLengthM) / pitch);
}

/** Test/doğrulama için: yıllık toplam kWh/m² */
export function annualFromMonthlyPerDay(perDay: number[]): number {
  const dm = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  return perDay.reduce((s, v, i) => s + v * dm[i], 0);
}
