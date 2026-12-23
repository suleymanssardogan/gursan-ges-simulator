import { AlertCircle } from 'lucide-react';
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
        <div className="flex items-center gap-2.5 rounded-[8px] border border-amber-300 bg-amber-50/90 px-4 py-2 text-xs text-amber-950">
          <AlertCircle className="h-4 w-4 shrink-0 text-amber-700" />
          <span>
            Çatı alanı sınırı nedeniyle maksimum{' '}
            <strong className="font-mono-num">
              {formatNumber(result.maxPanelsOnRoof)} adet {panel.code} ({formatNumber(result.installedPowerKwp, 2)} kWp)
            </strong>{' '}
            hesaplandı.
          </span>
        </div>
      )}

      {result.isConnectionLimited && (
        <div className="flex items-center gap-2.5 rounded-[8px] border border-amber-300 bg-amber-50/90 px-4 py-2 text-xs text-amber-950">
          <AlertCircle className="h-4 w-4 shrink-0 text-amber-700" />
          <span>
            Sözleşme gücü limiti nedeniyle kurulu güç{' '}
            <strong className="font-mono-num">
              {formatNumber(result.installedPowerKwp, 2)} kWp
            </strong>{' '}
            ile sınırlandı.
          </span>
        </div>
      )}

      {/* Clean 4-Metric Strip: 1 clear headline number + 1 short line per card */}
      <div className="grid grid-cols-1 gap-3.5 lg:grid-cols-12">
        {/* Left: Obsidian Focal Card */}
        <div className="obsidian-card grid grid-cols-2 divide-x divide-white/10 rounded-[10px] text-white lg:col-span-6">
          <div className="p-5">
            <div className="text-[11px] font-medium text-slate-400">
              Kurulu Güç
            </div>
            <div className="mt-2 flex items-baseline gap-1.5">
              <span className="font-mono-num text-[30px] font-bold tracking-tight text-white">
                <AnimatedNumber value={result.installedPowerKwp} decimals={2} />
              </span>
              <span className="text-sm font-semibold text-amber-400">kWp</span>
            </div>
            <div className="mt-2 text-xs text-slate-300">
              {formatNumber(result.recommendedPanels)} adet panel
            </div>
          </div>

          <div className="p-5">
            <div className="text-[11px] font-medium text-slate-400">
              Amortisman (Baz)
            </div>
            <div className="mt-2 flex items-baseline gap-1.5">
              <span className="font-mono-num text-[30px] font-bold tracking-tight text-emerald-400">
                <AnimatedNumber value={result.paybackYears} decimals={1} />
              </span>
              <span className="text-sm font-semibold text-emerald-300">Yıl</span>
            </div>
            <div className="mt-2 text-xs text-slate-300">
              Yıllık {formatTl(result.annualSavingsTl)}
            </div>
          </div>
        </div>

        {/* Right: Clean Alabaster Cards */}
        <div className="surface-card grid grid-cols-2 divide-x divide-slate-200/80 rounded-[10px] lg:col-span-6">
          <div className="p-5">
            <div className="text-[11px] font-medium text-slate-500">
              Yıllık Üretim
            </div>
            <div className="mt-2 flex items-baseline gap-1.5">
              <span className="font-mono-num text-[28px] font-bold tracking-tight text-[#0B2545]">
                <AnimatedNumber value={result.annualProductionKwh} decimals={0} />
              </span>
              <span className="text-xs font-semibold text-slate-500">kWh</span>
            </div>
            <div className="mt-2 text-xs text-slate-500">
              Öz-tüketim %{formatNumber(result.effectiveSelfConsumptionPct, 0)}
            </div>
          </div>

          <div className="p-5">
            <div className="text-[11px] font-medium text-slate-500">
              Karbon Azaltımı
            </div>
            <div className="mt-2 flex items-baseline gap-1.5">
              <span className="font-mono-num text-[28px] font-bold tracking-tight text-[#0B2545]">
                <AnimatedNumber value={result.annualCo2SavedTons} decimals={1} />
              </span>
              <span className="text-xs font-semibold text-slate-500">ton/yıl</span>
            </div>
            <div className="mt-2 text-xs text-slate-500">
              25Y: {formatNumber(result.co2Saved25YearsTons, 0)} ton CO₂
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
