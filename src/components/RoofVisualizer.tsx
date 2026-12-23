import {
  LOSS_BUDGET,
  ORIENTATION_LABELS,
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

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
      {/* Sol: Senaryo Aralığı (Kötümser / Baz / İyimser), Çatı Doluluk & Kayıp Bütçesi */}
      <div className="surface-card space-y-5 rounded-[8px] p-5 lg:col-span-7">
        {/* 1. Senaryo Duyarlılık Tablosu */}
        <div>
          <div className="mb-3 flex items-center justify-between border-b border-slate-100 pb-2.5">
            <div>
              <h3 className="text-sm font-bold text-[#0B2545]">
                Finansal Duyarlılık Aralığı (25 Yıl Reel)
              </h3>
              <p className="mt-0.5 text-[11px] text-slate-500">
                13. yılda inverter yenilemesi (-{formatTl(result.inverterReplacementTl)}) ve yıllık %0,8 O&M dahil
              </p>
            </div>
            <span className="rounded-[4px] border border-slate-200 bg-slate-50 px-2 py-0.5 font-mono-num text-[11px] font-semibold text-[#0B2545]">
              NPV (%{result.discountRatePct}): {formatTl(result.npvTl)}
            </span>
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
                        className={isBase ? 'bg-[#0B2545]/[0.03] font-semibold text-[#0B2545]' : 'text-slate-700'}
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

        {/* 2. Çatı Kullanım Oranı & Yönelim */}
        <div className="rounded-[6px] border border-slate-200 bg-[#F8FAFC] p-3.5">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-semibold text-[#0B2545]">
              Çatı Alan Kullanımı · {roofType === 'egimli' ? 'Eğimli Çatı' : 'Düz Teras'} ({ORIENTATION_LABELS[result.orientation]}, {result.tiltDeg}°)
            </span>
            <span className="font-mono-num text-[11px] font-semibold text-slate-700">
              {formatNumber(result.recommendedPanels)} / {formatNumber(result.maxPanelsOnRoof)} modül (%{roofUsagePct})
            </span>
          </div>
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-200">
            <div
              className="ease-spring h-full rounded-full bg-[#0B2545] transition-all duration-300"
              style={{ width: `${roofUsagePct}%` }}
            />
          </div>
          <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
            <span>
              Net kullanılabilir: {formatNumber(result.usableRoofAreaM2, 0)} / {formatNumber(roofAreaM2, 0)} m² (%{Math.round(result.roofUtilizationFactor * 100)})
            </span>
            <span className="font-mono-num">
              {panel.lengthMm}×{panel.widthMm} mm · {panel.weightKg} kg
            </span>
          </div>
        </div>

        {/* 3. Kayıp Bütçesi (PR Şeffaflığı) */}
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
      <div className="surface-card rounded-[8px] p-5 lg:col-span-5">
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
          <div className="flex items-center justify-between py-2">
            <dt className="text-slate-500">Anahtar Teslim Yatırım</dt>
            <dd className="text-right font-mono-num font-semibold text-[#0B2545]">
              {formatTl(result.totalInvestmentTl)}
              <span className="ml-1.5 text-[11px] font-normal text-slate-400">
                (${formatNumber(result.totalInvestmentUsd)})
              </span>
            </dd>
          </div>

          <div className="flex items-center justify-between py-2">
            <dt className="text-slate-500">Birim Kurulum (KDV Hariç)</dt>
            <dd className="font-mono-num font-medium text-slate-800">
              ${result.turnkeyCostUsdPerKwp} / kWp
            </dd>
          </div>

          <div className="flex items-center justify-between py-2">
            <dt className="text-slate-500">Önerilen İnverter (AC)</dt>
            <dd className="font-mono-num font-semibold text-[#0B2545]">
              {result.inverter.inverterCount}×{result.inverter.unitInverterKw} kWe{' '}
              <span className="text-[11px] font-normal text-slate-500">
                (DC/AC {result.inverter.dcAcRatio})
              </span>
            </dd>
          </div>

          <div className="flex items-center justify-between py-2">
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

          <div className="flex items-center justify-between py-2">
            <dt className="text-slate-500">Spesifik Verim ({city.name})</dt>
            <dd className="font-mono-num font-semibold text-[#B46900]">
              {formatNumber(result.specificYieldKwhPerKwp)} kWh / kWp·yıl
            </dd>
          </div>

          <div className="flex items-center justify-between py-2">
            <dt className="text-slate-500">Çatı Yükü (Panel + Konstr.)</dt>
            <dd className="font-mono-num font-medium text-slate-800">
              {formatNumber(result.totalRoofLoadKgPerM2, 1)} kg/m²
            </dd>
          </div>

          <div className="flex items-center justify-between py-2">
            <dt className="text-slate-500">Öz-Tüketim / Fazla Satış</dt>
            <dd className="font-mono-num font-medium text-emerald-700">
              {formatNumber(result.effectiveUnitPriceTl, 2)} / {formatNumber(result.surplusUnitPriceTl, 2)} ₺
            </dd>
          </div>

          <div className="flex items-center justify-between py-2">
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
