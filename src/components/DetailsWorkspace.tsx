import { useState } from 'react';
import { BarChart3, TrendingUp, Cpu } from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  AreaChart,
  Area,
  ReferenceLine,
  Legend,
} from 'recharts';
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

interface DetailsWorkspaceProps {
  result: SimulationResult;
  panel: CwPanelModel;
  city: CitySolarData;
  roofAreaM2: number;
  roofType: RoofType;
}

type DetailTab = 'charts' | 'financial' | 'engineering';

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

export function DetailsWorkspace({
  result,
  panel,
  city,
  roofAreaM2,
  roofType,
}: DetailsWorkspaceProps) {
  const [activeTab, setActiveTab] = useState<DetailTab>('charts');

  const roofUsagePct =
    result.maxPanelsOnRoof > 0
      ? Math.min(100, Math.round((result.recommendedPanels / result.maxPanelsOnRoof) * 100))
      : 0;
  const s = result.inverter.strings;

  const scaleMax = Math.max(12, Math.ceil(result.range.pessimistic.paybackYears + 1.5));
  const optPct = Math.min(96, (result.range.optimistic.paybackYears / scaleMax) * 100);
  const basePct = Math.min(96, (result.range.base.paybackYears / scaleMax) * 100);
  const pessPct = Math.min(96, (result.range.pessimistic.paybackYears / scaleMax) * 100);

  return (
    <div className="surface-card overflow-hidden rounded-[10px]">
      {/* Clean Tab Header — Progressive Disclosure */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/80 bg-slate-50/70 px-5 py-3">
        <div className="inline-flex rounded-[7px] border border-slate-200 bg-white p-0.5">
          {(
            [
              { id: 'charts', label: 'Üretim & Nakit Akışı', icon: BarChart3 },
              { id: 'financial', label: 'Finansal Analiz (NPV / IRR)', icon: TrendingUp },
              { id: 'engineering', label: 'Mühendislik & Çatı', icon: Cpu },
            ] as const
          ).map(({ id, label, icon: Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                className={`ease-spring inline-flex cursor-pointer items-center gap-1.5 rounded-[5px] px-3 py-1.5 text-xs font-semibold transition-all duration-200 ${
                  active
                    ? 'bg-[#0B2545] text-white shadow-xs'
                    : 'text-slate-600 hover:text-[#0B2545]'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{label}</span>
              </button>
            );
          })}
        </div>

        <div className="font-mono-num text-xs text-slate-500">
          {city.name} · Yatırım: <strong className="text-[#0B2545]">{formatTl(result.totalInvestmentTl)}</strong>
        </div>
      </div>

      {/* Tab Content */}
      <div className="p-5 sm:p-6">
        {activeTab === 'charts' && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {/* Chart 1 */}
            <div>
              <div className="mb-3">
                <h3 className="text-sm font-bold text-[#0B2545]">
                  Aylık Üretim vs. Tüketim (kWh)
                </h3>
                <p className="text-xs text-slate-500">
                  {city.name} aylık ışınım profili · PR %{result.performanceRatioPct}
                </p>
              </div>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={result.monthlyData}
                    margin={{ top: 6, right: 6, left: -14, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="2 3" stroke="#E2E8F0" vertical={false} />
                    <XAxis
                      dataKey="month"
                      tick={{ fill: '#64748B', fontSize: 11 }}
                      axisLine={{ stroke: '#CBD5E1' }}
                      tickLine={false}
                    />
                    <YAxis
                      tick={{ fill: '#64748B', fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                      tickFormatter={(v) => (v >= 1000 ? `${(v / 1000).toFixed(0)}k` : v)}
                    />
                    <Tooltip
                      cursor={{ fill: '#F1F5F9' }}
                      contentStyle={{
                        backgroundColor: '#FFFFFF',
                        borderColor: '#CBD5E1',
                        borderRadius: '6px',
                        fontSize: '12px',
                        color: '#0F172A',
                      }}
                      formatter={(value: number, name: string) => [
                        `${formatNumber(value)} kWh`,
                        name === 'productionKwh' ? 'GES Üretimi' : 'Tesis Tüketimi',
                      ]}
                    />
                    <Legend
                      wrapperStyle={{ fontSize: '11px', paddingTop: '10px', color: '#475569' }}
                      formatter={(val) =>
                        val === 'productionKwh' ? 'GES Üretimi' : 'Tesis Tüketimi'
                      }
                    />
                    <Bar dataKey="productionKwh" fill="#E59500" radius={[2, 2, 0, 0]} maxBarSize={20} />
                    <Bar dataKey="consumptionKwh" fill="#0B2545" radius={[2, 2, 0, 0]} maxBarSize={20} opacity={0.85} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Chart 2 */}
            <div>
              <div className="mb-3">
                <h3 className="text-sm font-bold text-[#0B2545]">
                  25 Yıllık Kümülatif Nakit Akışı
                </h3>
                <p className="text-xs text-slate-500">
                  25 yıl sonu net kazanç: <strong className="text-emerald-700">{formatTl(result.netProfit25YearsTl)}</strong>
                </p>
              </div>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart
                    data={result.cashflowData}
                    margin={{ top: 6, right: 6, left: 0, bottom: 0 }}
                  >
                    <defs>
                      <linearGradient id="cwCashflow" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#0B2545" stopOpacity={0.16} />
                        <stop offset="100%" stopColor="#0B2545" stopOpacity={0.01} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="2 3" stroke="#E2E8F0" vertical={false} />
                    <XAxis
                      dataKey="year"
                      tick={{ fill: '#64748B', fontSize: 11 }}
                      axisLine={{ stroke: '#CBD5E1' }}
                      tickLine={false}
                      tickFormatter={(y) => `${y}.Y`}
                    />
                    <YAxis
                      tick={{ fill: '#64748B', fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                      tickFormatter={(v) => {
                        const abs = Math.abs(v);
                        if (abs >= 1_000_000) return `${(v / 1_000_000).toFixed(1)}M`;
                        if (abs >= 1_000) return `${(v / 1_000).toFixed(0)}K`;
                        return `${v}`;
                      }}
                    />
                    <ReferenceLine y={0} stroke="#E59500" strokeWidth={1.5} strokeDasharray="4 4" />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#FFFFFF',
                        borderColor: '#CBD5E1',
                        borderRadius: '6px',
                        fontSize: '12px',
                        color: '#0F172A',
                      }}
                      labelFormatter={(label) => `${label}. Yıl`}
                      formatter={(value: number) => [formatTl(value), 'Kümülatif Nakit Akışı']}
                    />
                    <Area
                      type="monotone"
                      dataKey="cumulativeCashflowTl"
                      stroke="#0B2545"
                      strokeWidth={2}
                      fill="url(#cwCashflow)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'financial' && (
          <div className="space-y-6">
            {/* Key Financial Highlights */}
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              <div className="rounded-[8px] border border-slate-200 bg-slate-50/70 p-3.5">
                <div className="text-[11px] text-slate-500">Anahtar Teslim Maliyet</div>
                <div className="mt-1 font-mono-num text-base font-bold text-[#0B2545]">
                  {formatTl(result.totalInvestmentTl)}
                </div>
                <div className="mt-0.5 font-mono-num text-[11px] text-slate-400">
                  ${result.turnkeyCostUsdPerKwp}/kWp ({result.kdvAddedToCapexPct === 0 ? 'KDV hariç' : '%20 KDV dahil'})
                </div>
              </div>
              <div className="rounded-[8px] border border-slate-200 bg-slate-50/70 p-3.5">
                <div className="text-[11px] text-slate-500">Net Bugünkü Değer (NPV)</div>
                <div className="mt-1 font-mono-num text-base font-bold text-emerald-700">
                  {formatTl(result.npvTl)}
                </div>
                <div className="mt-0.5 text-[11px] text-slate-400">
                  %{result.discountRatePct} reel iskonto ile
                </div>
              </div>
              <div className="rounded-[8px] border border-slate-200 bg-slate-50/70 p-3.5">
                <div className="text-[11px] text-slate-500">İç Verim Oranı (IRR)</div>
                <div className="mt-1 font-mono-num text-base font-bold text-[#0B2545]">
                  {result.irrPct !== null ? `%${formatNumber(result.irrPct, 1)}` : '—'}
                </div>
                <div className="mt-0.5 text-[11px] text-slate-400">25 yıllık reel getiri</div>
              </div>
              <div className="rounded-[8px] border border-slate-200 bg-slate-50/70 p-3.5">
                <div className="text-[11px] text-slate-500">Elektrik Birim Fiyatları</div>
                <div className="mt-1 font-mono-num text-base font-bold text-[#0B2545]">
                  {formatNumber(result.effectiveUnitPriceTl, 2)} ₺
                </div>
                <div className="mt-0.5 text-[11px] text-slate-400">
                  Fazla satış: {formatNumber(result.surplusUnitPriceTl, 2)} ₺/kWh
                </div>
              </div>
            </div>

            {/* Visual Payback Range */}
            <div className="rounded-[8px] border border-slate-200/80 bg-[#F9FAFB] px-4 py-3.5">
              <div className="mb-2 flex items-center justify-between text-xs font-semibold text-slate-600">
                <span>Geri Dönüş Süresi Aralığı (0 – {scaleMax} yıl)</span>
                <span className="font-mono-num text-[#0B2545]">
                  İyimser {formatNumber(result.range.optimistic.paybackYears, 1)}y · Baz {formatNumber(result.range.base.paybackYears, 1)}y · Kötümser {formatNumber(result.range.pessimistic.paybackYears, 1)}y
                </span>
              </div>
              <div className="relative h-2.5 w-full rounded-full bg-slate-200/80">
                <div
                  className="ease-spring absolute top-0 h-full rounded-full bg-gradient-to-r from-emerald-500 via-[#0B2545] to-amber-500 opacity-85 transition-all duration-350"
                  style={{ left: `${optPct}%`, width: `${Math.max(2, pessPct - optPct)}%` }}
                />
                <div
                  className="ease-spring absolute -top-1 h-4 w-1.5 -translate-x-1/2 rounded-full bg-[#0B2545] ring-2 ring-white transition-all duration-350"
                  style={{ left: `${basePct}%` }}
                />
              </div>
            </div>

            {/* Sensitivity Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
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
                              <span className="ml-1.5 text-[11px] font-normal text-slate-400">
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
        )}

        {activeTab === 'engineering' && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Left: Inverter & String Plan */}
            <div className="lg:col-span-6">
              <h3 className="mb-3 text-sm font-bold text-[#0B2545]">
                İnverter, String & Statik Tasarım
              </h3>
              <dl className="divide-y divide-slate-100 text-xs">
                <div className="flex items-center justify-between py-2.5">
                  <dt className="text-slate-500">Seçilen Modül</dt>
                  <dd className="font-mono-num font-semibold text-[#0B2545]">
                    {panel.code} ({panel.powerWp} Wp)
                  </dd>
                </div>
                <div className="flex items-center justify-between py-2.5">
                  <dt className="text-slate-500">Önerilen İnverter (AC)</dt>
                  <dd className="font-mono-num font-semibold text-[#0B2545]">
                    {result.inverter.inverterCount}×{result.inverter.unitInverterKw} kWe (DC/AC {result.inverter.dcAcRatio})
                  </dd>
                </div>
                <div className="flex items-center justify-between py-2.5">
                  <dt className="text-slate-500">String Planı ({s.coldestTempC}°C Voc={s.vocColdV}V)</dt>
                  <dd className="text-right font-mono-num font-medium text-slate-800">
                    {formatStringPlan(s)}
                    <span className="block text-[10.5px] text-slate-400">
                      MPPT: {s.minPerString}–{s.maxPerString} modül · {s.modulesCovered}/{result.recommendedPanels} bağlı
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
                  <dt className="text-slate-500">Çatı Statik Yükü (Panel + Konstr.)</dt>
                  <dd className="font-mono-num font-medium text-slate-800">
                    {formatNumber(result.totalRoofLoadKgPerM2, 1)} kg/m²
                  </dd>
                </div>
              </dl>
            </div>

            {/* Right: Tilt/Orientation & Loss Budget */}
            <div className="space-y-5 lg:col-span-6">
              <div className="flex items-center gap-4 rounded-[8px] border border-slate-200 bg-[#F9FAFB] p-4">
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
                <div className="w-full space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#0B2545]">
                      {ORIENTATION_LABELS[result.orientation]} ({orientationAngleDeg(result.orientation)}°) · {roofType === 'egimli' ? 'Eğimli' : 'Düz Teras'}
                    </span>
                    <span className="font-mono-num text-slate-600">%{roofUsagePct} dolu</span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">
                    <div
                      className="ease-spring h-full rounded-full bg-[#0B2545] transition-all duration-350"
                      style={{ width: `${roofUsagePct}%` }}
                    />
                  </div>
                  <div className="text-[11px] text-slate-500">
                    Net çatı: {formatNumber(result.usableRoofAreaM2, 0)} / {formatNumber(roofAreaM2, 0)} m² · {formatNumber(result.recommendedPanels)} / {formatNumber(result.maxPanelsOnRoof)} modül
                  </div>
                </div>
              </div>

              <div>
                <div className="mb-2 flex items-center justify-between text-xs font-semibold text-slate-600">
                  <span>Sistem Kayıp Bütçesi (PR %{result.performanceRatioPct})</span>
                  <span className="font-mono-num text-[#B46900]">Termal: -%{result.thermalLossPct}</span>
                </div>
                <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-[11px] text-slate-600">
                  {LOSS_BUDGET.map((l) => (
                    <div key={l.key} className="flex items-center justify-between border-b border-slate-100 py-1">
                      <span>{l.label.split(' ')[0]}</span>
                      <span className="font-mono-num text-slate-800">-%{l.pct}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
