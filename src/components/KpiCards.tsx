import { AlertCircle, Info } from 'lucide-react';
import { SimulationResult, formatNumber, formatTl } from '../utils/solarCalculator';
import { CwPanelModel } from '../data/panels';
import { AnimatedNumber } from './AnimatedNumber';

interface KpiCardsProps {
  result: SimulationResult;
  panel: CwPanelModel;
}

export function KpiCards({ result, panel }: KpiCardsProps) {
  return (
    <div className="space-y-3">
      {result.isRoofLimited && (
        <div className="flex items-start gap-2.5 rounded-[6px] border border-amber-300 bg-amber-50/90 px-4 py-2.5 text-xs text-amber-950">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
          <p className="leading-relaxed">
            <strong className="font-semibold">Çatı Alanı Sınırı:</strong> Girilen çatı alanı mevcut tüketimin tamamını karşılayacak panel adedini sınırlıyor. Hesaplama, çatıya fiziksel olarak sığan maksimum{' '}
            <span className="font-mono-num font-semibold">
              {formatNumber(result.maxPanelsOnRoof)} adet {panel.code} ({formatNumber(result.installedPowerKwp, 2)} kWp)
            </span>{' '}
            üzerinden yapılmıştır.
          </p>
        </div>
      )}

      {result.isConnectionLimited && (
        <div className="flex items-start gap-2.5 rounded-[6px] border border-amber-300 bg-amber-50/90 px-4 py-2.5 text-xs text-amber-950">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
          <p className="leading-relaxed">
            <strong className="font-semibold">Sözleşme Gücü Sınırı:</strong> Girilen bağlantı gücü limiti nedeniyle kurulu güç{' '}
            <span className="font-mono-num font-semibold">
              {formatNumber(result.installedPowerKwp, 2)} kWp ({result.inverter.recommendedInverterKw} kWe AC)
            </span>{' '}
            ile sınırlandırıldı.
          </p>
        </div>
      )}

      {result.isAboveSkttThreshold && !result.usedCustomUnitPrice && (
        <div className="flex items-start gap-2.5 rounded-[6px] border border-slate-200 bg-white/90 px-4 py-2.5 text-xs text-slate-700">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#0B2545]" />
          <p className="leading-relaxed">
            <strong className="font-semibold text-[#0B2545]">SKTT Limiti Bilgisi:</strong> Yıllık tüketiminiz ({formatNumber(result.annualConsumptionKwh)} kWh), Son Kaynak Tedarik Tarifesi sınırının ({formatNumber(result.skttThresholdKwh ?? 15000)} kWh/yıl) üzerindedir. Piyasa/OG faturanızdaki gerçek birim fiyatı (₺/kWh) sol paneldeki <em>Varsayımlar</em> bölümünden girebilirsiniz.
          </p>
        </div>
      )}

      {/* Unified Architectural Spec Strip with Animated Numbers & Sensitivity Range */}
      <div className="surface-card grid grid-cols-1 divide-y divide-[#E2E6EC] rounded-[8px] sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
        {/* Metric 1 */}
        <div className="ease-spring group relative p-5 transition-colors duration-200 hover:bg-slate-50/60">
          <div className="ease-spring absolute inset-x-0 top-0 h-[2px] origin-left scale-x-0 bg-[#E59500] transition-transform duration-300 group-hover:scale-x-100" />
          <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            Önerilen Kurulu Güç
          </div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="font-mono-num text-[28px] font-semibold tracking-tight text-[#0B2545]">
              <AnimatedNumber value={result.installedPowerKwp} decimals={2} />
            </span>
            <span className="text-sm font-bold text-[#D98200]">kWp</span>
          </div>
          <div className="mt-2 flex items-center justify-between border-t border-slate-100 pt-2 text-[11px] text-slate-500">
            <span>{formatNumber(result.recommendedPanels)} adet {panel.code.split('-')[0]}</span>
            <span className="font-mono-num font-medium text-slate-700">
              {formatNumber(result.totalPanelAreaM2, 0)} m²
            </span>
          </div>
        </div>

        {/* Metric 2 */}
        <div className="ease-spring group relative p-5 transition-colors duration-200 hover:bg-slate-50/60 sm:border-l sm:border-[#E2E6EC] lg:border-l-0">
          <div className="ease-spring absolute inset-x-0 top-0 h-[2px] origin-left scale-x-0 bg-[#0B2545] transition-transform duration-300 group-hover:scale-x-100" />
          <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            1. Yıl Enerji Üretimi
          </div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="font-mono-num text-[28px] font-semibold tracking-tight text-[#0B2545]">
              <AnimatedNumber value={result.annualProductionKwh} decimals={0} />
            </span>
            <span className="text-xs font-semibold text-slate-500">kWh</span>
          </div>
          <div className="mt-2 flex items-center justify-between border-t border-slate-100 pt-2 text-[11px] text-slate-500">
            <span>Öz-Tüketim ({result.nettingRegime})</span>
            <span className="font-mono-num font-semibold text-[#0B2545]">
              %{formatNumber(result.effectiveSelfConsumptionPct, 0)}
            </span>
          </div>
        </div>

        {/* Metric 3 */}
        <div className="ease-spring group relative p-5 transition-colors duration-200 hover:bg-slate-50/60 sm:border-t sm:border-[#E2E6EC] lg:border-t-0">
          <div className="ease-spring absolute inset-x-0 top-0 h-[2px] origin-left scale-x-0 bg-emerald-600 transition-transform duration-300 group-hover:scale-x-100" />
          <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            Geri Dönüş (Baz / Aralık)
          </div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="font-mono-num text-[28px] font-semibold tracking-tight text-emerald-700">
              <AnimatedNumber value={result.paybackYears} decimals={1} />
            </span>
            <span className="text-sm font-semibold text-emerald-700">Yıl</span>
            {result.irrPct !== null && (
              <span className="ml-auto font-mono-num text-[11px] font-semibold text-emerald-800">
                IRR %{formatNumber(result.irrPct, 1)}
              </span>
            )}
          </div>
          <div className="mt-2 flex items-center justify-between border-t border-slate-100 pt-2 text-[11px] text-slate-500">
            <span>Senaryo Aralığı</span>
            <span className="font-mono-num font-medium text-slate-700">
              {formatNumber(result.range.optimistic.paybackYears, 1)}–{formatNumber(result.range.pessimistic.paybackYears, 1)} yıl
            </span>
          </div>
        </div>

        {/* Metric 4 */}
        <div className="ease-spring group relative p-5 transition-colors duration-200 hover:bg-slate-50/60 sm:border-l sm:border-t sm:border-[#E2E6EC] lg:border-l-0 lg:border-t-0">
          <div className="ease-spring absolute inset-x-0 top-0 h-[2px] origin-left scale-x-0 bg-teal-600 transition-transform duration-300 group-hover:scale-x-100" />
          <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            Karbon Azaltımı (EVÇED)
          </div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="font-mono-num text-[28px] font-semibold tracking-tight text-[#0B2545]">
              <AnimatedNumber value={result.annualCo2SavedTons} decimals={1} />
            </span>
            <span className="text-xs font-semibold text-slate-500">ton CO₂/yıl</span>
          </div>
          <div className="mt-2 flex items-center justify-between border-t border-slate-100 pt-2 text-[11px] text-slate-500">
            <span>25 Yıllık Toplam</span>
            <span className="font-mono-num font-medium text-slate-700">
              {formatNumber(result.co2Saved25YearsTons, 0)} ton CO₂
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
