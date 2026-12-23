import { forwardRef } from 'react';
import { CitySolarData } from '../data/cities';
import { CwPanelModel, panelAreaM2 } from '../data/panels';
import { TARIFFS, TARIFF_EFFECTIVE_DATE } from '../data/tariffs';
import {
  FacilityType,
  ORIENTATION_LABELS,
  RoofType,
  SimulationResult,
  formatNumber,
  formatTl,
} from '../utils/solarCalculator';

import { EpcProfile } from '../data/epcProfiles';

interface PdfQuoteTemplateProps {
  epc: EpcProfile;
  customerName: string;
  city: CitySolarData;
  facilityType: FacilityType;
  roofAreaM2: number;
  roofType: RoofType;
  monthlyBillTl: number;
  panel: CwPanelModel;
  result: SimulationResult;
}

function formatStringSummary(s: SimulationResult['inverter']['strings']): string {
  const parts: string[] = [];
  if (s.longStrings > 0) parts.push(`${s.longStrings}×${s.longLength}`);
  if (s.shortStrings > 0) parts.push(`${s.shortStrings}×${s.shortLength}`);
  return parts.length > 0 ? `${parts.join(' + ')} modül` : '—';
}

export const PdfQuoteTemplate = forwardRef<HTMLDivElement, PdfQuoteTemplateProps>(
  (
    {
      epc,
      customerName,
      city,
      facilityType,
      roofAreaM2,
      roofType,
      panel,
      result,
    },
    ref,
  ) => {
    const todayStr = new Date().toLocaleDateString('tr-TR', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
    });
    const quoteCode = `GES-${city.plate}-${Math.round(result.installedPowerKwp * 10)}`;
    const tariff = TARIFFS[facilityType];
    const pArea = panelAreaM2(panel);
    const s = result.inverter.strings;

    return (
      <div
        ref={ref}
        style={{
          width: '794px',
          minHeight: '1123px',
          backgroundColor: '#ffffff',
          color: '#0f172a',
          fontFamily: "'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif",
          padding: '38px 42px',
          boxSizing: 'border-box',
        }}
      >
        {/* Top Banner */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            borderBottom: '3px solid #E59500',
            paddingBottom: '16px',
            marginBottom: '20px',
          }}
        >
          <div>
            <div style={{ fontSize: '20px', fontWeight: 800, color: '#0B2545' }}>
              {epc.slug === 'generic' ? 'GES Çatı Fizibilite & Yatırım Özeti' : `${epc.name} — GES Ön Fizibilite Özeti`}
            </div>
            <div style={{ fontSize: '11.5px', color: '#475569', marginTop: '3px' }}>
              N-Type TOPCon Modüller ile Ön Mühendislik & Yatırım Analizi ({epc.location})
            </div>
          </div>

          <div style={{ textAlign: 'right', fontSize: '11px', color: '#475569' }}>
            <div style={{ fontWeight: 700, color: '#0B2545', fontSize: '12px' }}>
              Referans: {quoteCode}
            </div>
            <div style={{ marginTop: '2px' }}>Tarih: {todayStr}</div>
          </div>
        </div>

        {/* Customer & Site Info Box */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '16px',
            backgroundColor: '#f8fafc',
            border: '1px solid #e2e8f0',
            borderRadius: '8px',
            padding: '14px 18px',
            marginBottom: '18px',
            fontSize: '11.5px',
          }}
        >
          <div>
            <div style={{ fontSize: '10px', fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>
              Proje / Tesis Bilgileri
            </div>
            <div style={{ fontSize: '14px', fontWeight: 700, color: '#0B2545', marginTop: '4px' }}>
              {customerName.trim() || 'Ön Fizibilite Raporu'}
            </div>
            <div style={{ color: '#334155', marginTop: '4px' }}>
              Konum: <strong>{city.name}</strong> ({city.region}) · GHI: {formatNumber(result.annualGhiKwhPerM2)} kWh/m²·yıl
            </div>
            <div style={{ color: '#334155', marginTop: '2px' }}>
              Abone Grubu: <strong>{tariff.label}</strong> ({tariff.netting} mahsuplaşma)
            </div>
          </div>

          <div>
            <div style={{ fontSize: '10px', fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>
              Çatı & Mevcut Tüketim Özeti
            </div>
            <div style={{ color: '#334155', marginTop: '6px' }}>
              Çatı: <strong>{formatNumber(roofAreaM2)} m²</strong> ({roofType === 'egimli' ? 'Eğimli' : 'Düz Teras'}, {ORIENTATION_LABELS[result.orientation]}, {result.tiltDeg}°)
            </div>
            <div style={{ color: '#334155', marginTop: '3px' }}>
              Aylık Tüketim: <strong>{formatNumber(result.monthlyConsumptionKwh)} kWh/ay</strong>
            </div>
            <div style={{ color: '#334155', marginTop: '3px' }}>
              Yıllık Tüketim: <strong>{formatNumber(result.annualConsumptionKwh)} kWh/yıl</strong>
            </div>
          </div>
        </div>

        {/* 4 Highlight KPI Boxes */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(4, 1fr)',
            gap: '10px',
            marginBottom: '20px',
          }}
        >
          <div style={{ backgroundColor: '#0B2545', color: '#ffffff', borderRadius: '8px', padding: '12px' }}>
            <div style={{ fontSize: '9.5px', color: '#cbd5e1' }}>ÖNERİLEN KURULU GÜÇ</div>
            <div style={{ fontSize: '19px', fontWeight: 800, color: '#fbbf24', marginTop: '5px' }}>
              {formatNumber(result.installedPowerKwp, 2)} kWp
            </div>
            <div style={{ fontSize: '10.5px', color: '#e2e8f0', marginTop: '3px' }}>
              {formatNumber(result.recommendedPanels)} adet modül
            </div>
          </div>

          <div style={{ backgroundColor: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: '8px', padding: '12px' }}>
            <div style={{ fontSize: '9.5px', color: '#64748b', fontWeight: 700 }}>1. YIL ÜRETİM</div>
            <div style={{ fontSize: '19px', fontWeight: 800, color: '#0B2545', marginTop: '5px' }}>
              {formatNumber(result.annualProductionKwh)}
            </div>
            <div style={{ fontSize: '10.5px', color: '#475569', marginTop: '3px' }}>
              kWh/yıl (Öz-tüketim %{formatNumber(result.effectiveSelfConsumptionPct, 0)})
            </div>
          </div>

          <div style={{ backgroundColor: '#ecfdf5', border: '1px solid #6ee7b7', borderRadius: '8px', padding: '12px' }}>
            <div style={{ fontSize: '9.5px', color: '#047857', fontWeight: 700 }}>GERİ DÖNÜŞ (BAZ / ARALIK)</div>
            <div style={{ fontSize: '19px', fontWeight: 800, color: '#059669', marginTop: '5px' }}>
              {formatNumber(result.paybackYears, 1)} Yıl
            </div>
            <div style={{ fontSize: '10.5px', color: '#065f46', marginTop: '3px' }}>
              Aralık: {formatNumber(result.range.optimistic.paybackYears, 1)}–{formatNumber(result.range.pessimistic.paybackYears, 1)} yıl
            </div>
          </div>

          <div style={{ backgroundColor: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: '8px', padding: '12px' }}>
            <div style={{ fontSize: '9.5px', color: '#64748b', fontWeight: 700 }}>CO₂ AZALTIMI (EVÇED)</div>
            <div style={{ fontSize: '19px', fontWeight: 800, color: '#0B2545', marginTop: '5px' }}>
              {formatNumber(result.annualCo2SavedTons, 1)} ton
            </div>
            <div style={{ fontSize: '10.5px', color: '#475569', marginTop: '3px' }}>
              25Y: {formatNumber(result.co2Saved25YearsTons, 0)} ton CO₂
            </div>
          </div>
        </div>

        {/* Technical Panel Specs Table */}
        <div style={{ marginBottom: '18px' }}>
          <h3
            style={{
              fontSize: '12.5px',
              fontWeight: 800,
              color: '#0B2545',
              borderLeft: '4px solid #E59500',
              paddingLeft: '10px',
              marginBottom: '8px',
            }}
          >
            1. Seçilen CW Enerji Modül Teknik Özellikleri ({panel.datasheetVersion} Datasheet)
          </h3>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '11px' }}>
            <tbody>
              {[
                ['Panel Model Kodu', `${panel.code} (${panel.series})`],
                ['Hücre Teknolojisi', `${panel.cellType} — ${panel.cellLayout}`],
                ['Nominal Güç & Verim (STC)', `${panel.powerWp} Wp | %${panel.efficiencyPct} Verim | Tolerans: ${panel.powerTolerance}`],
                ['Elektriksel (Vmp / Voc / Isc)', `${panel.vmp} V / ${panel.voc} V / ${panel.isc} A | Maks. Sistem: ${panel.maxSystemVoltage}V DC`],
                ['Fiziksel Boyut & Ağırlık', `${panel.lengthMm} × ${panel.widthMm} × ${panel.thicknessMm} mm (${formatNumber(pArea, 2)} m²) | ${panel.weightKg} kg/panel`],
                ['Sıcaklık Katsayıları', `Pmax: ${panel.tempCoeffPmax}%/°C · Voc: ${panel.tempCoeffVoc}%/°C · ${panel.windSnowLoadPa}`],
                ['Garanti & Degradasyon', `${panel.productWarrantyYears} Yıl Ürün | ${panel.performanceWarrantyYears} Yıl Doğrusal (1.Yıl %${panel.warrantyYear1Pct}, 30.Yıl min. %${panel.warrantyYear30Pct})`],
              ].map(([k, v], i) => (
                <tr
                  key={k}
                  style={{
                    backgroundColor: i % 2 === 0 ? '#f8fafc' : '#ffffff',
                    borderBottom: '1px solid #e2e8f0',
                  }}
                >
                  <td style={{ padding: '6px 10px', fontWeight: 600, color: '#334155', width: '34%' }}>
                    {k}
                  </td>
                  <td style={{ padding: '6px 10px', color: '#0f172a' }}>{v}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Financial & Engineering Summary Table */}
        <div style={{ marginBottom: '18px' }}>
          <h3
            style={{
              fontSize: '12.5px',
              fontWeight: 800,
              color: '#0B2545',
              borderLeft: '4px solid #059669',
              paddingLeft: '10px',
              marginBottom: '8px',
            }}
          >
            2. İnverter, String Tasarımı & Finansal Fizibilite
          </h3>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '11px' }}>
            <tbody>
              {[
                ['Önerilen İnverter & DC/AC', `${result.inverter.inverterCount} × ${result.inverter.unitInverterKw} kWe (${result.inverter.recommendedInverterKw} kWe AC) · DC/AC Oranı: ${result.inverter.dcAcRatio}`],
                ['String Planı (Rekor Soğuk)', `${formatStringSummary(s)} · MPPT: ${s.minPerString}–${s.maxPerString} modül (${s.coldestTempC}°C Voc=${s.vocColdV}V)`],
                ['Anahtar Teslim Yatırım', `${formatTl(result.totalInvestmentTl)} ($${formatNumber(result.totalInvestmentUsd)} · $${result.turnkeyCostUsdPerKwp}/kWp, ${result.kdvAddedToCapexPct === 0 ? 'KDV hariç net' : '%20 KDV dahil'})`],
                ['1. Yıl Tasarruf & Birim Fiyat', `${formatTl(result.annualSavingsTl)}/yıl (Öz-tüketim: ${formatNumber(result.effectiveUnitPriceTl, 2)} ₺/kWh, Fazla Satış: ${formatNumber(result.surplusUnitPriceTl, 2)} ₺/kWh)`],
                ['NPV, IRR & 25 Yıl Net (Baz)', `NPV (%${result.discountRatePct}): ${formatTl(result.npvTl)} · IRR: ${result.irrPct !== null ? `%${formatNumber(result.irrPct, 1)}` : '—'} · Net: ${formatTl(result.netProfit25YearsTl)}`],
                ['Senaryo Aralığı (Kötümser / İyimser)', `Geri dönüş: ${formatNumber(result.range.pessimistic.paybackYears, 1)} yıl / ${formatNumber(result.range.optimistic.paybackYears, 1)} yıl · Net: ${formatTl(result.range.pessimistic.netProfit25YearsTl)} / ${formatTl(result.range.optimistic.netProfit25YearsTl)}`],
                ['Performans Oranı (PR) & Yük', `%${result.performanceRatioPct} PR (Termal kayıp: -%${result.thermalLossPct}) · ${formatNumber(result.specificYieldKwhPerKwp)} kWh/kWp·yıl · Çatı Yükü: ${formatNumber(result.totalRoofLoadKgPerM2, 1)} kg/m²`],
              ].map(([k, v], i) => (
                <tr
                  key={k}
                  style={{
                    backgroundColor: i % 2 === 0 ? '#f8fafc' : '#ffffff',
                    borderBottom: '1px solid #e2e8f0',
                  }}
                >
                  <td style={{ padding: '6px 10px', fontWeight: 600, color: '#334155', width: '36%' }}>
                    {k}
                  </td>
                  <td style={{ padding: '6px 10px', fontWeight: 600, color: '#0f172a' }}>{v}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Footer */}
        <div
          style={{
            marginTop: '14px',
            paddingTop: '10px',
            borderTop: '1px solid #cbd5e1',
            fontSize: '9.5px',
            color: '#64748b',
            lineHeight: 1.45,
          }}
        >
          <div style={{ fontWeight: 700, color: '#334155', marginBottom: '2px' }}>
            Veri Kaynakları & Sorumluluk Reddi:
          </div>
          <div>
            • Güneş ışınımı ve sıcaklık: NASA POWER Climatology API (2001–2025) + Hay-Davies eğimli yüzey dönüşümü.
            Tarife: EPDK ({TARIFF_EFFECTIVE_DATE}), emisyon: ETKB EVÇED (0,462 kg CO₂-eşd./kWh), modül: CW Enerji resmi PDF datasheetleri.
          </div>
          <div>
            • Bu doküman bağımsız bir mühendislik konsept simülasyonu çıktısıdır; CW Enerji A.Ş. adına bağlayıcı resmi teklif niteliği taşımaz.
          </div>
        </div>
      </div>
    );
  },
);

PdfQuoteTemplate.displayName = 'PdfQuoteTemplate';
