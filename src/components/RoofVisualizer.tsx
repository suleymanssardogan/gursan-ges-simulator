import {
  LOSS_BUDGET,
  ORIENTATION_LABELS,
  Orientation,
  RoofType,
  SimulationResult,
  formatNumber,
  formatTl,
} from '../utils/solarCalculator';
import { CwPanelModel } from '../data/panels';
import { CitySolarData } from '../data/cities';

interface RoofVisualizerProps {
  result: SimulationResult;
  panel: CwPanelModel;
  city: CitySolarData;
  roofAreaM2: number;
  roofType: RoofType;
}

function formatStringPlan(s: SimulationResult['inverter']['strings']): string {
  const parts: string[] = [];
  if (s.longStrings > 0) parts.push(`${s.longStrings}×${s.longLength}`);
  if (s.shortStrings > 0) parts.push(`${s.shortStrings}×${s.shortLength}`);
  return parts.length > 0 ? `${parts.join(' + ')} modül` : '—';
}

function orientationAngleDeg(o: Orientation): number {
  switch (o) {
    case 'south':
      return 180;
    case 'se_sw':
      return 135;
    case 'east_west':
    case 'east_west_dual':
      return 90;
    case 'north':
      return 0;
  }
}

export function RoofVisualizer({
  result,
  panel,
  city,
  roofAreaM2,
  roofType,
}: RoofVisualizerProps) {
  const roofUsagePct =
    result.maxPanelsOnRoof > 0
      ? Math.min(100, Math.round((result.recommendedPanels / result.maxPanelsOnRoof) * 100))
      : 0;
  const s = result.inverter.strings;

  // Visual range bar scale (0 to max 15 years)
  const scaleMax = Math.max(12, Math.ceil(result.range.pessimistic.paybackYears + 1.5));
  const optPct = Math.min(96, (result.range.optimistic.paybackYears / scaleMax) * 100);
  const basePct = Math.min(96, (result.range.base.paybackYears / scaleMax) * 100);
  const pessPct = Math.min(96, (result.range.pessimistic.paybackYears / scaleMax) * 100);

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
      {/* Sol: Senaryo Aralığı + Canlı Güneş Geometrisi + Kayıp Bütçesi */}
      <div className="surface-card space-y-5 rounded-[10px] p-5 lg:col-span-7">
        {/* 1. Senaryo Duyarlılık Tablosu & Görsel Aralık Çubuğu */}
        <div>
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2.5">
            <div>
              <h3 className="text-sm font-bold text-[#0B2545]">
                Finansal Duyarlılık Aralığı (25 Yıl Reel)
              </h3>
              <p className="mt-0.5 text-[11px] text-slate-500">
                13. yılda inverter yenilemesi (-{formatTl(result.inverterReplacementTl)}) ve yıllık %0,8 O&M dahil
              </p>
            </div>
            <span className="rounded-[6px] border border-slate-200 bg-slate-50 px-2.5 py-1 font-mono-num text-[11px] font-semibold text-[#0B2545]">
              NPV (%{result.discountRatePct}): {formatTl(result.npvTl)}
            </span>
          </div>

          {/* Visual Payback Range Bar (transitions.dev style) */}
          <div className="mb-3.5 rounded-[8px] border border-slate-200/80 bg-[#F9FAFB] px-3.5 py-3">
            <div className="mb-1.5 flex items-center justify-between text-[10.5px] font-semibold text-slate-500">
              <span>Geri Dönüş Aralığı (0 – {scaleMax} yıl)</span>
              <span className="font-mono-num text-[#0B2545]">
                {formatNumber(result.range.optimistic.paybackYears, 1)}y · {formatNumber(result.range.base.paybackYears, 1)}y · {formatNumber(result.range.pessimistic.paybackYears, 1)}y
              </span>
            </div>
            <div className="relative h-2.5 w-full rounded-full bg-slate-200/80">
              <div
                className="ease-spring absolute top-0 h-full rounded-full bg-gradient-to-r from-emerald-500 via-[#0B2545] to-amber-500 opacity-85 transition-all duration-350"
                style={{
                  left: `${optPct}%`,
                  width: `${Math.max(2, pessPct - optPct)}%`,
                }}
              />
              <div
                className="ease-spring absolute -top-1 h-4 w-1.5 -translate-x-1/2 rounded-full bg-[#0B2545] ring-2 ring-white transition-all duration-350"
                style={{ left: `${basePct}%` }}
                title={`Baz senaryo: ${result.range.base.paybackYears} yıl`}
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-[10.5px] font-semibold uppercase tracking-wider text-slate-500">
                  <th className="py-2 pr-3">Senaryo</th>
                  <th className="px-3 py-2 text-right">1. Yıl Tasarruf</th>
                  <th className="px-3 py-2 text-right">Geri Dönüş</th>
                  <th className="px-3 py-2 text-right">IRR</th>
                  <th className="py-2 pl-3 text-right">25Y Net Kazanç</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {[result.range.pessimistic, result.range.base, result.range.optimistic].map(
                  (row) => {
                    const isBase = row.label === 'Baz';
                    return (
                      <tr
                        key={row.label}
                        className={isBase ? 'bg-[#0B2545]/[0.035] font-semibold text-[#0B2545]' : 'text-slate-700'}
                      >
                        <td className="py-2.5 pr-3">
                          {row.label}
                          {row.label === 'Kötümser' && (
                            <span className="ml-1.5 text-[10px] font-normal text-slate-400">
                              (dağıtım %0, +%15 maliyet)
                            </span>
                          )}
                        </td>
                        <td className="px-3 py-2.5 text-right font-mono-num">
                          {formatTl(row.annualSavingsTl)}
                        </td>
                        <td className="px-3 py-2.5 text-right font-mono-num">
                          {formatNumber(row.paybackYears, 1)} yıl
                        </td>
                        <td className="px-3 py-2.5 text-right font-mono-num">
                          {row.irrPct !== null ? `%${formatNumber(row.irrPct, 1)}` : '—'}
                        </td>
                        <td className="py-2.5 pl-3 text-right font-mono-num">
                          {formatTl(row.netProfit25YearsTl)}
                        </td>
                      </tr>
                    );
                  },
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* 2. Canlı Eğim & Azimut Geometri Göstergesi + Çatı Doluluk */}
        <div className="grid grid-cols-1 gap-3 rounded-[8px] border border-slate-200/80 bg-[#F9FAFB] p-3.5 sm:grid-cols-12 sm:items-center">
          {/* Live SVG Tilt & Compass Micro-Widget */}
          <div className="flex items-center gap-3 sm:col-span-5">
            <svg width="76" height="54" viewBox="0 0 76 54" className="shrink-0">
              <line x1="6" y1="44" x2="70" y2="44" stroke="#94A3B8" strokeWidth="1.5" strokeLinecap="round" />
              <g
                transform={`rotate(${-result.tiltDeg} 16 44)`}
                style={{ transition: 'transform 350ms cubic-bezier(0.22, 1, 0.36, 1)' }}
              >
                <rect x="16" y="38" width="46" height="5.5" rx="1.5" fill="#0B2545" />
                <line x1="16" y1="38" x2="62" y2="38" stroke="#E59500" strokeWidth="1.5" />
              </g>
              <text x="64" y="14" textAnchor="end" fill="#475569" fontSize="10" fontFamily="IBM Plex Mono, monospace" fontWeight="600">
                {result.tiltDeg}°
              </text>
            </svg>
            <div className="text-[11px] leading-snug">
              <div className="font-semibold text-[#0B2545]">
                {ORIENTATION_LABELS[result.orientation]}
              </div>
              <div className="font-mono-num text-[10.5px] text-slate-500">
                Azimut {orientationAngleDeg(result.orientation)}° · {roofType === 'egimli' ? 'Eğimli' : 'Düz Teras'}
              </div>
            </div>
          </div>

          <div className="sm:col-span-7">
            <div className="mb-1.5 flex items-center justify-between text-[11px]">
              <span className="font-semibold text-[#0B2545]">Çatı Kullanımı</span>
              <span className="font-mono-num font-semibold text-slate-700">
                {formatNumber(result.recommendedPanels)} / {formatNumber(result.maxPanelsOnRoof)} modül (%{roofUsagePct})
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">
              <div
                className="ease-spring h-full rounded-full bg-[#0B2545] transition-all duration-350"
                style={{ width: `${roofUsagePct}%` }}
              />
            </div>
            <div className="mt-1.5 flex justify-between text-[10.5px] text-slate-500">
              <span>Net: {formatNumber(result.usableRoofAreaM2, 0)} / {formatNumber(roofAreaM2, 0)} m²</span>
              <span className="font-mono-num">{panel.lengthMm}×{panel.widthMm} mm</span>
            </div>
          </div>
        </div>

        {/* 3. Kayıp Bütçesi */}
        <div>
          <div className="mb-2 flex items-center justify-between text-[11px] font-semibold uppercase tracking-wide text-slate-500">
            <span>Performans Oranı (PR %{result.performanceRatioPct}) Kayıp Bütçesi</span>
            <span className="font-mono-num text-[#B46900]">
              Termal: -%{result.thermalLossPct}
              {result.bifacialGainPct > 0 ? ` · Bifacial: +%${result.bifacialGainPct}` : ''}
            </span>
          </div>
          <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-[11px] text-slate-600 sm:grid-cols-4">
            {LOSS_BUDGET.map((l) => (
              <div key={l.key} className="flex items-center justify-between border-b border-slate-100 py-1">
                <span className="truncate pr-1" title={l.label}>
                  {l.label.split(' ')[0]}
                </span>
                <span className="font-mono-num text-slate-800">-%{l.pct}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Sağ: Mühendislik, İnverter/String & Maliyet Tablosu */}
      <div className="surface-card rounded-[10px] p-5 lg:col-span-5">
        <div className="mb-3 border-b border-slate-100 pb-3">
          <h3 className="text-sm font-bold text-[#0B2545]">
            Mühendislik, İnverter & Yatırım Özeti
          </h3>
          <p className="mt-0.5 text-[11px] text-slate-500">
            {result.kdvAddedToCapexPct === 0
              ? 'Ticari/Sanayi KDV hariç net maliyet & tasarruf'
              : 'Mesken %20 KDV dahil yatırım maliyeti'}
          </p>
        </div>

        <dl className="divide-y divide-slate-100 text-xs">
          <div className="flex items-center justify-between py-2.5">
            <dt className="text-slate-500">Anahtar Teslim Yatırım</dt>
            <dd className="text-right font-mono-num font-semibold text-[#0B2545]">
              {formatTl(result.totalInvestmentTl)}
              <span className="ml-1.5 text-[11px] font-normal text-slate-400">
                (${formatNumber(result.totalInvestmentUsd)})
              </span>
            </dd>
          </div>

          <div className="flex items-center justify-between py-2.5">
            <dt className="text-slate-500">Birim Kurulum (KDV Hariç)</dt>
            <dd className="font-mono-num font-medium text-slate-800">
              ${result.turnkeyCostUsdPerKwp} / kWp
            </dd>
          </div>

          <div className="flex items-center justify-between py-2.5">
            <dt className="text-slate-500">Önerilen İnverter (AC)</dt>
            <dd className="font-mono-num font-semibold text-[#0B2545]">
              {result.inverter.inverterCount}×{result.inverter.unitInverterKw} kWe{' '}
              <span className="text-[11px] font-normal text-slate-500">
                (DC/AC {result.inverter.dcAcRatio})
              </span>
            </dd>
          </div>

          <div className="flex items-center justify-between py-2.5">
            <dt className="text-slate-500">
              String Planı ({s.coldestTempC}°C Voc={s.vocColdV}V)
            </dt>
            <dd className="text-right font-mono-num font-medium text-slate-800">
              {formatStringPlan(s)}
              <span className="block text-[10.5px] text-slate-400">
                MPPT aralığı: {s.minPerString}–{s.maxPerString} modül · {s.modulesCovered}/{result.recommendedPanels} bağlı
              </span>
            </dd>
          </div>

          <div className="flex items-center justify-between py-2.5">
            <dt className="text-slate-500">Spesifik Verim ({city.name})</dt>
            <dd className="font-mono-num font-semibold text-[#B46900]">
              {formatNumber(result.specificYieldKwhPerKwp)} kWh / kWp·yıl
            </dd>
          </div>

          <div className="flex items-center justify-between py-2.5">
            <dt className="text-slate-500">Çatı Yükü (Panel + Konstr.)</dt>
            <dd className="font-mono-num font-medium text-slate-800">
              {formatNumber(result.totalRoofLoadKgPerM2, 1)} kg/m²
            </dd>
          </div>

          <div className="flex items-center justify-between py-2.5">
            <dt className="text-slate-500">Öz-Tüketim / Fazla Satış</dt>
            <dd className="font-mono-num font-medium text-emerald-700">
              {formatNumber(result.effectiveUnitPriceTl, 2)} / {formatNumber(result.surplusUnitPriceTl, 2)} ₺
            </dd>
          </div>

          <div className="flex items-center justify-between py-2.5">
            <dt className="text-slate-500">Yıllık O&M / 13.Yıl İnverter</dt>
            <dd className="font-mono-num text-slate-700">
              {formatTl(result.annualOmTl)} / {formatTl(result.inverterReplacementTl)}
            </dd>
          </div>
        </dl>
      </div>
    </div>
  );
}
