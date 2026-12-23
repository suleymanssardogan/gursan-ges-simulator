import { FacilityType, Orientation, RoofType } from '../utils/solarCalculator';

export interface ScenarioPreset {
  id: string;
  label: string;
  sub: string;
  cityPlate: string;
  facilityType: FacilityType;
  roofAreaM2: number;
  roofType: RoofType;
  tiltDeg: number;
  orientation: Orientation;
  monthlyBillTl: number;
  panelId: string;
  customerName: string;
}

export const SCENARIO_PRESETS: ScenarioPreset[] = [
  {
    id: 'antalya-osb',
    label: 'Antalya · Sanayi',
    sub: '1.200 m² · Eğimli Çatı',
    cityPlate: '07',
    facilityType: 'sanayi',
    roofAreaM2: 1200,
    roofType: 'egimli',
    tiltDeg: 18,
    orientation: 'south',
    monthlyBillTl: 145000,
    panelId: 'cwt600',
    customerName: 'Antalya Sanayi Çatı Projesi',
  },
  {
    id: 'istanbul-depo',
    label: 'İstanbul · Ticarethane',
    sub: '3.200 m² · Düz Teras',
    cityPlate: '34',
    facilityType: 'ticarethane',
    roofAreaM2: 3200,
    roofType: 'duz',
    tiltDeg: 12,
    orientation: 'east_west_dual',
    monthlyBillTl: 195000,
    panelId: 'cwt520',
    customerName: 'İstanbul Ticari Teras Projesi',
  },
  {
    id: 'konya-sanayi',
    label: 'Konya · Sanayi',
    sub: '2.000 m² · Eğimli Çatı',
    cityPlate: '42',
    facilityType: 'sanayi',
    roofAreaM2: 2000,
    roofType: 'egimli',
    tiltDeg: 20,
    orientation: 'south',
    monthlyBillTl: 220000,
    panelId: 'cwt600',
    customerName: 'Konya Sanayi Çatı Projesi',
  },
  {
    id: 'izmir-konut',
    label: 'İzmir · Mesken',
    sub: '95 m² · Konut Çatı',
    cityPlate: '35',
    facilityType: 'mesken',
    roofAreaM2: 95,
    roofType: 'egimli',
    tiltDeg: 22,
    orientation: 'south',
    monthlyBillTl: 3800,
    panelId: 'cwt440',
    customerName: 'İzmir Konut Çatı Projesi',
  },
];

interface ScenarioPresetsProps {
  activePresetId: string | null;
  onSelectPreset: (preset: ScenarioPreset) => void;
}

export function ScenarioPresets({ activePresetId, onSelectPreset }: ScenarioPresetsProps) {
  return (
    <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-[8px] border border-slate-200/90 bg-white/80 px-4 py-2.5 backdrop-blur-sm">
      <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
        <span className="h-1.5 w-1.5 rounded-full bg-[#E59500]" />
        <span>Örnek Senaryolar</span>
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        {SCENARIO_PRESETS.map((preset) => {
          const active = activePresetId === preset.id;
          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => onSelectPreset(preset)}
              className={`ease-spring group cursor-pointer rounded-[6px] border px-3 py-1.5 text-left transition-all duration-200 active:scale-[0.98] ${
                active
                  ? 'border-[#0B2545] bg-[#0B2545] text-white shadow-xs'
                  : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
              }`}
            >
              <div className="text-[11.5px] font-semibold leading-tight">{preset.label}</div>
              <div
                className={`text-[10px] leading-tight ${
                  active ? 'text-slate-300' : 'text-slate-400'
                }`}
              >
                {preset.sub}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
