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
import { SimulationResult, formatNumber, formatTl } from '../utils/solarCalculator';
import { CitySolarData } from '../data/cities';

interface ChartsSectionProps {
  result: SimulationResult;
  city: CitySolarData;
}

export function ChartsSection({ result, city }: ChartsSectionProps) {
  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      {/* Grafik 1: Aylık Üretim vs Tüketim */}
      <div className="rounded-[8px] border border-[#DDE2EA] bg-white p-5">
        <div className="mb-4 flex items-start justify-between border-b border-slate-100 pb-3">
          <div>
            <h3 className="text-sm font-bold text-[#0B2545]">
              Aylık Enerji Dengesi (kWh)
            </h3>
            <p className="mt-0.5 text-[11px] text-slate-500">
              {city.name} ({city.region}) NASA POWER aylık eğimli ışınım profili
            </p>
          </div>
          <span className="rounded-[4px] border border-slate-200 bg-slate-50 px-2 py-0.5 font-mono-num text-[11px] font-semibold text-[#0B2545]">
            PR %{result.performanceRatioPct}
          </span>
        </div>

        <div className="h-60 w-full">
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
                  boxShadow: '0 4px 12px rgba(15,23,42,0.08)',
                }}
                formatter={(value: number, name: string) => [
                  `${formatNumber(value)} kWh`,
                  name === 'productionKwh' ? 'GES Üretimi' : 'Tesis Tüketimi',
                ]}
              />
              <Legend
                wrapperStyle={{ fontSize: '11px', paddingTop: '10px', color: '#475569' }}
                formatter={(val) =>
                  val === 'productionKwh' ? 'GES Üretimi (kWh)' : 'Tesis Tüketimi (kWh)'
                }
              />
              <Bar
                dataKey="productionKwh"
                fill="#E59500"
                radius={[2, 2, 0, 0]}
                maxBarSize={20}
              />
              <Bar
                dataKey="consumptionKwh"
                fill="#0B2545"
                radius={[2, 2, 0, 0]}
                maxBarSize={20}
                opacity={0.85}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Grafik 2: 25 Yıllık Kümülatif Nakit Akışı */}
      <div className="rounded-[8px] border border-[#DDE2EA] bg-white p-5">
        <div className="mb-4 flex items-start justify-between border-b border-slate-100 pb-3">
          <div>
            <h3 className="text-sm font-bold text-[#0B2545]">
              25 Yıllık Kümülatif Nakit Akışı
            </h3>
            <p className="mt-0.5 text-[11px] text-slate-500">
              Garantili degradasyon (%0,4/yıl) ve %0,8 yıllık O&M dahil reel getiri
            </p>
          </div>
          <span className="rounded-[4px] border border-emerald-200 bg-emerald-50 px-2 py-0.5 font-mono-num text-[11px] font-semibold text-emerald-800">
            25Y Net: {formatTl(result.netProfit25YearsTl)}
          </span>
        </div>

        <div className="h-60 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={result.cashflowData}
              margin={{ top: 6, right: 6, left: 0, bottom: 0 }}
            >
              <defs>
                <linearGradient id="cwCashflow" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#0B2545" stopOpacity={0.18} />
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
                  boxShadow: '0 4px 12px rgba(15,23,42,0.08)',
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
  );
}
