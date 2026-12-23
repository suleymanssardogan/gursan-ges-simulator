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
        <div className="animate-rise flex items-start gap-2.5 rounded-[8px] border border-amber-300 bg-amber-50/90 px-4 py-2.5 text-xs text-amber-950">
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
        <div className="animate-rise flex items-start gap-2.5 rounded-[8px] border border-amber-300 bg-amber-50/90 px-4 py-2.5 text-xs text-amber-950">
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
        <div className="flex items-start gap-2.5 rounded-[8px] border border-slate-200/90 bg-white/85 px-4 py-2.5 text-xs text-slate-700 backdrop-blur-xs">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#0B2545]" />
          <p className="leading-relaxed">
            <strong className="font-semibold text-[#0B2545]">SKTT Limiti Bilgisi:</strong> Yıllık tüketiminiz ({formatNumber(result.annualConsumptionKwh)} kWh), Son Kaynak Tedarik Tarifesi sınırının ({formatNumber(result.skttThresholdKwh ?? 15000)} kWh/yıl) üzerindedir. Piyasa/OG faturanızdaki gerçek birim fiyatı (₺/kWh) sol paneldeki <em>Varsayımlar</em> bölümünden girebilirsiniz.
          </p>
        </div>
      )}

      {/* Editorial Contrast Bento: Obsidian Primary Verdict + Crisp Alabaster Secondary Metrics */}
      <div className="grid grid-cols-1 gap-3.5 lg:grid-cols-12">
        {/* Left: Obsidian Focal Card (Kurulu Güç & Geri Dönüş / IRR) */}
        <div className="obsidian-card animate-rise grid grid-cols-1 divide-y divide-white/10 rounded-[10px] text-white sm:grid-cols-2 sm:divide-x sm:divide-y-0 lg:col-span-6">
          <div className="p-5">
            <div className="flex items-center justify-between">
              <span className="text-[10.5px] font-semibold uppercase tracking-widest text-slate-400">
                Önerilen Kurulu Güç
              </span>
              <span className="rounded-full bg-amber-400/15 px-2 py-0.5 font-mono-num text-[10px] font-semibold text-amber-300">
                {formatNumber(result.recommendedPanels)} modül
              </span>
            </div>
            <div className="mt-2.5 flex items-baseline gap-1.5">
              <span className="font-mono-num text-[32px] font-bold tracking-tight text-white">
                <AnimatedNumber value={result.installedPowerKwp} decimals={2} />
              </span>
              <span className="text-sm font-bold text-amber-400">kWp</span>
            </div>
            <div className="mt-3 flex items-center justify-between border-t border-white/10 pt-2.5 text-[11px] text-slate-300">
              <span>{panel.code}</span>
              <span className="font-mono-num text-slate-200">
                {formatNumber(result.totalPanelAreaM2, 0)} m²
              </span>
            </div>
          </div>

          <div className="p-5">
            <div className="flex items-center justify-between">
              <span className="text-[10.5px] font-semibold uppercase tracking-widest text-slate-400">
                Geri Dönüş (Baz)
              </span>
              {result.irrPct !== null && (
                <span className="rounded-full bg-emerald-400/15 px-2 py-0.5 font-mono-num text-[10px] font-semibold text-emerald-300">
                  IRR %{formatNumber(result.irrPct, 1)}
                </span>
              )}
            </div>
            <div className="mt-2.5 flex items-baseline gap-1.5">
              <span className="font-mono-num text-[32px] font-bold tracking-tight text-emerald-400">
                <AnimatedNumber value={result.paybackYears} decimals={1} />
              </span>
              <span className="text-sm font-semibold text-emerald-300">Yıl</span>
            </div>
            <div className="mt-3 flex items-center justify-between border-t border-white/10 pt-2.5 text-[11px] text-slate-300">
              <span>Aralık: {formatNumber(result.range.optimistic.paybackYears, 1)}–{formatNumber(result.range.pessimistic.paybackYears, 1)} yıl</span>
              <span className="font-mono-num font-semibold text-white">
                {formatTl(result.annualSavingsTl)}
              </span>
            </div>
          </div>
        </div>

        {/* Right: Crisp White Paper Cards (1. Yıl Üretim & Karbon Azaltımı) */}
        <div className="surface-card animate-rise grid grid-cols-1 divide-y divide-slate-200/80 rounded-[10px] sm:grid-cols-2 sm:divide-x sm:divide-y-0 lg:col-span-6">
          <div className="ease-spring group relative p-5 transition-colors duration-200 hover:bg-slate-50/60">
            <div className="ease-spring absolute inset-x-0 top-0 h-[2px] origin-left scale-x-0 bg-[#0B2545] transition-transform duration-300 group-hover:scale-x-100" />
            <div className="flex items-center justify-between">
              <span className="text-[10.5px] font-semibold uppercase tracking-widest text-slate-500">
                1. Yıl Enerji Üretimi
              </span>
              <span className="rounded-full bg-slate-100 px-2 py-0.5 font-mono-num text-[10px] font-semibold text-[#0B2545]">
                PR %{result.performanceRatioPct}
              </span>
            </div>
            <div className="mt-2.5 flex items-baseline gap-1.5">
              <span className="font-mono-num text-[30px] font-bold tracking-tight text-[#0B2545]">
                <AnimatedNumber value={result.annualProductionKwh} decimals={0} />
              </span>
              <span className="text-xs font-semibold text-slate-500">kWh</span>
            </div>
            <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5 text-[11px] text-slate-500">
              <span>Öz-Tüketim ({result.nettingRegime})</span>
              <span className="font-mono-num font-semibold text-[#0B2545]">
                %{formatNumber(result.effectiveSelfConsumptionPct, 0)}
              </span>
            </div>
          </div>

          <div className="ease-spring group relative p-5 transition-colors duration-200 hover:bg-slate-50/60">
            <div className="ease-spring absolute inset-x-0 top-0 h-[2px] origin-left scale-x-0 bg-teal-600 transition-transform duration-300 group-hover:scale-x-100" />
            <div className="flex items-center justify-between">
              <span className="text-[10.5px] font-semibold uppercase tracking-widest text-slate-500">
                Karbon Azaltımı
              </span>
              <span className="rounded-full bg-teal-50 px-2 py-0.5 font-mono-num text-[10px] font-semibold text-teal-700">
                EVÇED 0,462
              </span>
            </div>
            <div className="mt-2.5 flex items-baseline gap-1.5">
              <span className="font-mono-num text-[30px] font-bold tracking-tight text-[#0B2545]">
                <AnimatedNumber value={result.annualCo2SavedTons} decimals={1} />
              </span>
              <span className="text-xs font-semibold text-slate-500">ton CO₂/yıl</span>
            </div>
            <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5 text-[11px] text-slate-500">
              <span>25 Yıllık Toplam</span>
              <span className="font-mono-num font-semibold text-slate-700">
                {formatNumber(result.co2Saved25YearsTons, 0)} ton CO₂
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
