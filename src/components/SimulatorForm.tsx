import { useMemo, useState } from 'react';
import { ChevronDown, Search, Check, SlidersHorizontal, RotateCcw } from 'lucide-react';
import { CitySolarData, TURKEY_CITIES, annualGhi } from '../data/cities';
import { CW_PANELS, CwPanelModel, panelAreaM2 } from '../data/panels';
import { TARIFFS, TARIFF_EFFECTIVE_DATE, tierGrossPrice } from '../data/tariffs';
import {
  ConsumptionMode,
  FacilityType,
  ORIENTATION_LABELS,
  Orientation,
  RoofType,
  SizingMode,
  formatNumber,
} from '../utils/solarCalculator';

interface SimulatorFormProps {
  selectedCity: CitySolarData;
  onCityChange: (city: CitySolarData) => void;
  facilityType: FacilityType;
  onFacilityTypeChange: (type: FacilityType) => void;
  roofAreaM2: number;
  onRoofAreaChange: (area: number) => void;
  roofType: RoofType;
  onRoofTypeChange: (type: RoofType) => void;
  tiltDeg: number;
  onTiltChange: (tilt: number) => void;
  orientation: Orientation;
  onOrientationChange: (ori: Orientation) => void;
  consumptionMode: ConsumptionMode;
  onConsumptionModeChange: (mode: ConsumptionMode) => void;
  monthlyBillTl: number;
  onMonthlyBillChange: (bill: number) => void;
  monthlyKwhInput: number;
  onMonthlyKwhChange: (kwh: number) => void;
  selectedPanel: CwPanelModel;
  onPanelChange: (panel: CwPanelModel) => void;
  sizingMode: SizingMode;
  onSizingModeChange: (mode: SizingMode) => void;
  customerName: string;
  onCustomerNameChange: (name: string) => void;
  usdTryRate: number;
  onUsdTryRateChange: (rate: number) => void;
  customCostUsdPerKwp: number | null;
  onCustomCostChange: (val: number | null) => void;
  customUnitPriceTl: number | null;
  onCustomUnitPriceChange: (val: number | null) => void;
  daytimeSelfConsumptionPct: number;
  onDaytimeSelfConsumptionChange: (pct: number) => void;
  distributionSavedPct: number;
  onDistributionSavedChange: (pct: number) => void;
  connectionPowerKw: number | null;
  onConnectionPowerChange: (kw: number | null) => void;
  discountRatePct: number;
  onDiscountRateChange: (pct: number) => void;
}

export function SimulatorForm({
  selectedCity,
  onCityChange,
  facilityType,
  onFacilityTypeChange,
  roofAreaM2,
  onRoofAreaChange,
  roofType,
  onRoofTypeChange,
  tiltDeg,
  onTiltChange,
  orientation,
  onOrientationChange,
  consumptionMode,
  onConsumptionModeChange,
  monthlyBillTl,
  onMonthlyBillChange,
  monthlyKwhInput,
  onMonthlyKwhChange,
  selectedPanel,
  onPanelChange,
  sizingMode,
  onSizingModeChange,
  customerName,
  onCustomerNameChange,
  usdTryRate,
  onUsdTryRateChange,
  customCostUsdPerKwp,
  onCustomCostChange,
  customUnitPriceTl,
  onCustomUnitPriceChange,
  daytimeSelfConsumptionPct,
  onDaytimeSelfConsumptionChange,
  distributionSavedPct,
  onDistributionSavedChange,
  connectionPowerKw,
  onConnectionPowerChange,
  discountRatePct,
  onDiscountRateChange,
}: SimulatorFormProps) {
  const [cityQuery, setCityQuery] = useState('');
  const [cityDropdownOpen, setCityDropdownOpen] = useState(false);
  const [assumptionsOpen, setAssumptionsOpen] = useState(false);

  const filteredCities = useMemo(() => {
    const q = cityQuery.trim().toLocaleLowerCase('tr-TR');
    if (!q) return TURKEY_CITIES;
    return TURKEY_CITIES.filter(
      (c) =>
        c.name.toLocaleLowerCase('tr-TR').includes(q) ||
        c.plate.includes(q) ||
        c.region.toLocaleLowerCase('tr-TR').includes(q),
    );
  }, [cityQuery]);

  const maxBill = facilityType === 'mesken' ? 25000 : facilityType === 'ticarethane' ? 250000 : 1500000;
  const billStep = facilityType === 'mesken' ? 100 : facilityType === 'ticarethane' ? 1000 : 5000;
  const maxKwh = facilityType === 'mesken' ? 5000 : facilityType === 'ticarethane' ? 40000 : 250000;
  const kwhStep = facilityType === 'mesken' ? 50 : facilityType === 'ticarethane' ? 500 : 1000;
  const maxRoof = facilityType === 'mesken' ? 500 : facilityType === 'ticarethane' ? 3000 : 15000;
  const roofStep = facilityType === 'mesken' ? 5 : facilityType === 'ticarethane' ? 25 : 100;

  const currentTariff = TARIFFS[facilityType];
  const tier1Gross = tierGrossPrice(currentTariff.tiers[0], currentTariff);
  const selectedCityGhi = Math.round(annualGhi(selectedCity));
  const facilityIndex = facilityType === 'mesken' ? 0 : facilityType === 'ticarethane' ? 1 : 2;

  const orientationOptions: Orientation[] =
    roofType === 'duz'
      ? ['south', 'se_sw', 'east_west', 'east_west_dual', 'north']
      : ['south', 'se_sw', 'east_west', 'north'];

  return (
    <div className="surface-card rounded-[8px]">
      <div className="border-b border-[#E2E6EC] px-5 py-3.5">
        <h2 className="text-xs font-bold uppercase tracking-wider text-[#0B2545]">
          Proje & Saha Parametreleri
        </h2>
      </div>

      <div className="divide-y divide-[#EEF1F5] px-5">
        {/* Yatırımcı / Firma Adı */}
        <div className="py-3.5">
          <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wide text-slate-500">
            Proje Başlığı
          </label>
          <input
            type="text"
            value={customerName}
            onChange={(e) => onCustomerNameChange(e.target.value)}
            placeholder="Örn: Antalya Sanayi Çatı Projesi"
            className="w-full rounded-[6px] border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-900 placeholder-slate-400 outline-none transition focus:border-[#0B2545]"
          />
        </div>

        {/* 1. Kurulum İli */}
        <div className="relative py-3.5">
          <div className="mb-1.5 flex items-center justify-between">
            <label className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              Kurulum İli (NASA POWER)
            </label>
            <span className="font-mono-num text-[11px] font-medium text-[#B46900]">
              {formatNumber(selectedCityGhi)} kWh/m²·yıl
            </span>
          </div>

          <button
            type="button"
            onClick={() => setCityDropdownOpen((v) => !v)}
            className="flex w-full cursor-pointer items-center justify-between rounded-[6px] border border-slate-300 bg-white px-3 py-2 text-left text-sm text-slate-900 transition hover:border-slate-400"
          >
            <span className="flex items-center gap-2">
              <span className="font-mono-num text-xs font-semibold text-slate-500">
                {selectedCity.plate}
              </span>
              <span className="font-semibold text-[#0B2545]">{selectedCity.name}</span>
              <span className="text-xs text-slate-400">· {selectedCity.region}</span>
            </span>
            <ChevronDown className="h-4 w-4 text-slate-400" />
          </button>

          {cityDropdownOpen && (
            <div className="absolute left-0 right-0 z-40 mt-1.5 overflow-hidden rounded-[6px] border border-slate-300 bg-white shadow-lg">
              <div className="flex items-center gap-2 border-b border-slate-200 px-3 py-2">
                <Search className="h-3.5 w-3.5 text-slate-400" />
                <input
                  type="text"
                  autoFocus
                  value={cityQuery}
                  onChange={(e) => setCityQuery(e.target.value)}
                  placeholder="İl veya plaka ara..."
                  className="w-full bg-transparent text-xs text-slate-900 placeholder-slate-400 outline-none"
                />
              </div>
              <div className="max-h-56 overflow-y-auto py-1">
                {filteredCities.map((city) => {
                  const isSelected = city.plate === selectedCity.plate;
                  return (
                    <button
                      key={city.plate}
                      type="button"
                      onClick={() => {
                        onCityChange(city);
                        setCityDropdownOpen(false);
                        setCityQuery('');
                      }}
                      className={`flex w-full cursor-pointer items-center justify-between px-3 py-2 text-left text-xs transition ${
                        isSelected
                          ? 'bg-[#0B2545]/5 font-semibold text-[#0B2545]'
                          : 'text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <span className="font-mono-num text-[11px] text-slate-400">
                          {city.plate}
                        </span>
                        <span>{city.name}</span>
                      </span>
                      <span className="flex items-center gap-2 font-mono-num text-[11px] text-slate-500">
                        {Math.round(annualGhi(city))} kWh/m²
                        {isSelected && <Check className="h-3.5 w-3.5 text-[#0B2545]" />}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* 2. Abone Tipi (EPDK) — Sliding Segmented Control */}
        <div className="py-3.5">
          <label className="mb-2 block text-[11px] font-semibold uppercase tracking-wide text-slate-500">
            Abone Grubu (EPDK {TARIFF_EFFECTIVE_DATE})
          </label>
          <div className="relative grid grid-cols-3 rounded-[6px] border border-slate-300 bg-[#F3F5F8] p-0.5">
            <div
              aria-hidden="true"
              className="ease-spring pointer-events-none absolute top-0.5 bottom-0.5 left-0.5 w-[calc((100%-4px)/3)] rounded-[4px] bg-[#0B2545] shadow-xs transition-transform duration-250"
              style={{ transform: `translateX(${facilityIndex * 100}%)` }}
            />
            {(
              [
                { id: 'mesken', label: 'Mesken' },
                { id: 'ticarethane', label: 'Ticarethane' },
                { id: 'sanayi', label: 'Sanayi' },
              ] as const
            ).map(({ id, label }) => {
              const active = facilityType === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => onFacilityTypeChange(id)}
                  className={`relative z-10 cursor-pointer rounded-[4px] py-1.5 text-xs font-semibold transition-colors duration-200 ${
                    active ? 'text-white' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
          <p className="mt-1.5 text-[11px] text-slate-500">
            1. Kademe brüt {formatNumber(tier1Gross, 2)} ₺/kWh ·{' '}
            {currentTariff.kdvRecoverable ? 'KDV hariç net' : '%10 KDV dahil'} ·{' '}
            {currentTariff.netting === 'saatlik' ? 'Saatlik mahsuplaşma' : 'Aylık mahsuplaşma'}
          </p>
        </div>

        {/* 3. Çatı Alanı, Tipi, Eğim & Yön */}
        <div className="space-y-3 py-3.5">
          <div className="flex items-center justify-between">
            <label className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              Çatı Alanı
            </label>
            <div className="flex items-center gap-1.5">
              <input
                type="number"
                min={10}
                max={50000}
                value={roofAreaM2}
                onChange={(e) => onRoofAreaChange(Math.max(10, Number(e.target.value) || 0))}
                className="w-24 rounded-[5px] border border-slate-300 bg-white px-2 py-1 text-right font-mono-num text-sm font-semibold text-[#0B2545] outline-none focus:border-[#0B2545]"
              />
              <span className="text-xs font-medium text-slate-500">m²</span>
            </div>
          </div>

          <input
            type="range"
            min={20}
            max={maxRoof}
            step={roofStep}
            value={Math.min(roofAreaM2, maxRoof)}
            onChange={(e) => onRoofAreaChange(Number(e.target.value))}
            className="w-full"
          />

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => onRoofTypeChange('egimli')}
              className={`cursor-pointer rounded-[5px] border px-2.5 py-1.5 text-xs font-medium transition ${
                roofType === 'egimli'
                  ? 'border-[#0B2545] bg-[#0B2545]/5 font-semibold text-[#0B2545]'
                  : 'border-slate-200 text-slate-600 hover:border-slate-300'
              }`}
            >
              Eğimli Çatı (%84)
            </button>
            <button
              type="button"
              onClick={() => onRoofTypeChange('duz')}
              className={`cursor-pointer rounded-[5px] border px-2.5 py-1.5 text-xs font-medium transition ${
                roofType === 'duz'
                  ? 'border-[#0B2545] bg-[#0B2545]/5 font-semibold text-[#0B2545]'
                  : 'border-slate-200 text-slate-600 hover:border-slate-300'
              }`}
            >
              Düz Teras (gölge paylı)
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-1">
            <div>
              <label className="mb-1 block text-[10.5px] font-medium text-slate-500">
                Yönelim (Azimut)
              </label>
              <select
                value={orientation}
                onChange={(e) => onOrientationChange(e.target.value as Orientation)}
                className="w-full rounded-[5px] border border-slate-300 bg-white px-2 py-1.5 text-xs font-medium text-[#0B2545] outline-none focus:border-[#0B2545]"
              >
                {orientationOptions.map((o) => (
                  <option key={o} value={o}>
                    {ORIENTATION_LABELS[o]}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <div className="mb-1 flex items-center justify-between text-[10.5px] font-medium text-slate-500">
                <span>Çatı / Dizi Eğimi</span>
                <span className="font-mono-num font-semibold text-[#0B2545]">{tiltDeg}°</span>
              </div>
              <input
                type="range"
                min={0}
                max={45}
                step={1}
                value={tiltDeg}
                onChange={(e) => onTiltChange(Number(e.target.value))}
                className="mt-2 w-full"
              />
            </div>
          </div>
        </div>

        {/* 4. Aylık Tüketim (Fatura ₺ veya Doğrudan kWh) */}
        <div className="space-y-3 py-3.5">
          <div className="flex items-center justify-between">
            <label className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              Aylık Tüketim
            </label>
            <div className="inline-flex rounded-[5px] border border-slate-300 bg-[#F3F5F8] p-0.5 text-[10.5px]">
              <button
                type="button"
                onClick={() => onConsumptionModeChange('bill')}
                className={`cursor-pointer rounded-[3px] px-2 py-0.5 font-semibold transition ${
                  consumptionMode === 'bill' ? 'bg-[#0B2545] text-white' : 'text-slate-600'
                }`}
              >
                Fatura (₺)
              </button>
              <button
                type="button"
                onClick={() => onConsumptionModeChange('kwh')}
                className={`cursor-pointer rounded-[3px] px-2 py-0.5 font-semibold transition ${
                  consumptionMode === 'kwh' ? 'bg-[#0B2545] text-white' : 'text-slate-600'
                }`}
              >
                Doğrudan kWh
              </button>
            </div>
          </div>

          {consumptionMode === 'bill' ? (
            <>
              <div className="flex items-center justify-between">
                <span className="text-[11px] text-slate-500">Brüt Fatura (KDV dahil)</span>
                <div className="flex items-center gap-1.5">
                  <input
                    type="number"
                    min={500}
                    max={10000000}
                    step={billStep}
                    value={monthlyBillTl}
                    onChange={(e) => onMonthlyBillChange(Math.max(0, Number(e.target.value) || 0))}
                    className="w-28 rounded-[5px] border border-slate-300 bg-white px-2 py-1 text-right font-mono-num text-sm font-semibold text-[#0B2545] outline-none focus:border-[#0B2545]"
                  />
                  <span className="text-xs font-medium text-slate-500">₺</span>
                </div>
              </div>
              <input
                type="range"
                min={facilityType === 'mesken' ? 500 : 5000}
                max={maxBill}
                step={billStep}
                value={Math.min(monthlyBillTl, maxBill)}
                onChange={(e) => onMonthlyBillChange(Number(e.target.value))}
                className="w-full"
              />
            </>
          ) : (
            <>
              <div className="flex items-center justify-between">
                <span className="text-[11px] text-slate-500">Aylık Tüketim</span>
                <div className="flex items-center gap-1.5">
                  <input
                    type="number"
                    min={100}
                    max={2000000}
                    step={kwhStep}
                    value={monthlyKwhInput}
                    onChange={(e) => onMonthlyKwhChange(Math.max(0, Number(e.target.value) || 0))}
                    className="w-28 rounded-[5px] border border-slate-300 bg-white px-2 py-1 text-right font-mono-num text-sm font-semibold text-[#0B2545] outline-none focus:border-[#0B2545]"
                  />
                  <span className="text-xs font-medium text-slate-500">kWh</span>
                </div>
              </div>
              <input
                type="range"
                min={facilityType === 'mesken' ? 100 : 1000}
                max={maxKwh}
                step={kwhStep}
                value={Math.min(monthlyKwhInput, maxKwh)}
                onChange={(e) => onMonthlyKwhChange(Number(e.target.value))}
                className="w-full"
              />
            </>
          )}

          <div className="grid grid-cols-2 gap-2 pt-0.5">
            <button
              type="button"
              onClick={() => onSizingModeChange('optimal')}
              className={`cursor-pointer rounded-[5px] border px-2.5 py-1.5 text-xs font-medium transition ${
                sizingMode === 'optimal'
                  ? 'border-[#0B2545] bg-[#0B2545]/5 font-semibold text-[#0B2545]'
                  : 'border-slate-200 text-slate-600 hover:border-slate-300'
              }`}
            >
              Tüketim Odaklı (%100)
            </button>
            <button
              type="button"
              onClick={() => onSizingModeChange('max_roof')}
              className={`cursor-pointer rounded-[5px] border px-2.5 py-1.5 text-xs font-medium transition ${
                sizingMode === 'max_roof'
                  ? 'border-[#0B2545] bg-[#0B2545]/5 font-semibold text-[#0B2545]'
                  : 'border-slate-200 text-slate-600 hover:border-slate-300'
              }`}
            >
              Maks. Çatı Kapasitesi
            </button>
          </div>
        </div>

        {/* 5. CW Enerji Panel Modeli */}
        <div className="py-3.5">
          <label className="mb-2 block text-[11px] font-semibold uppercase tracking-wide text-slate-500">
            N-Type TOPCon Modül Seçimi
          </label>
          <div className="space-y-1.5">
            {CW_PANELS.map((panel) => {
              const active = panel.id === selectedPanel.id;
              const area = panelAreaM2(panel);
              return (
                <button
                  key={panel.id}
                  type="button"
                  onClick={() => onPanelChange(panel)}
                  className={`flex w-full cursor-pointer items-center justify-between rounded-[6px] border px-3 py-2.5 text-left transition ${
                    active
                      ? 'border-[#0B2545] bg-[#0B2545]/[0.04]'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span
                        className={`h-2 w-2 rounded-full ${
                          active ? 'bg-[#E59500]' : 'bg-slate-300'
                        }`}
                      />
                      <span className="font-mono-num text-xs font-semibold text-[#0B2545]">
                        {panel.code}
                      </span>
                    </div>
                    <div className="mt-0.5 pl-4 text-[11px] text-slate-500">
                      {panel.recommendedFor} · %{panel.efficiencyPct}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-mono-num text-xs font-bold text-[#0B2545]">
                      {panel.powerWp} Wp
                    </div>
                    <div className="font-mono-num text-[10px] text-slate-400">
                      {formatNumber(area, 2)} m²
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* 6. Gelişmiş Varsayımlar */}
        <div className="py-3.5">
          <button
            type="button"
            onClick={() => setAssumptionsOpen((v) => !v)}
            className="flex w-full cursor-pointer items-center justify-between text-[11px] font-semibold uppercase tracking-wide text-[#0B2545]"
          >
            <span className="flex items-center gap-1.5">
              <SlidersHorizontal className="h-3.5 w-3.5 text-[#E59500]" />
              Finansal & Mühendislik Varsayımları
            </span>
            <ChevronDown
              className={`h-4 w-4 text-slate-400 transition-transform ${
                assumptionsOpen ? 'rotate-180' : ''
              }`}
            />
          </button>

          {assumptionsOpen && (
            <div className="mt-3 space-y-3 rounded-[6px] border border-slate-200 bg-[#F8FAFC] p-3 text-xs">
              <div>
                <div className="mb-1 flex items-center justify-between text-[11px] text-slate-600">
                  <span>USD / TRY Kuru (TCMB)</span>
                  <button
                    type="button"
                    onClick={() => {
                      onUsdTryRateChange(51.47);
                      onCustomCostChange(null);
                      onCustomUnitPriceChange(null);
                      onDaytimeSelfConsumptionChange(68);
                      onDistributionSavedChange(100);
                      onConnectionPowerChange(null);
                      onDiscountRateChange(8);
                    }}
                    className="inline-flex cursor-pointer items-center gap-1 text-[10px] font-medium text-slate-500 hover:text-[#0B2545]"
                  >
                    <RotateCcw className="h-3 w-3" />
                    Sıfırla
                  </button>
                </div>
                <input
                  type="number"
                  step="0.1"
                  min={10}
                  max={200}
                  value={usdTryRate}
                  onChange={(e) => onUsdTryRateChange(Math.max(1, Number(e.target.value) || 51.47))}
                  className="w-full rounded-[5px] border border-slate-300 bg-white px-2.5 py-1.5 font-mono-num text-xs text-[#0B2545] outline-none focus:border-[#0B2545]"
                />
              </div>

              <div>
                <label className="mb-1 block text-[11px] text-slate-600">
                  Birim Kurulum Maliyeti ($/kWp, KDV hariç)
                </label>
                <input
                  type="number"
                  step="10"
                  min={300}
                  max={2000}
                  placeholder="Otomatik (ölçek bazlı)"
                  value={customCostUsdPerKwp ?? ''}
                  onChange={(e) => {
                    const v = e.target.value.trim();
                    onCustomCostChange(v === '' ? null : Math.max(200, Number(v)));
                  }}
                  className="w-full rounded-[5px] border border-slate-300 bg-white px-2.5 py-1.5 font-mono-num text-xs text-[#0B2545] placeholder-slate-400 outline-none focus:border-[#0B2545]"
                />
              </div>

              <div>
                <label className="mb-1 block text-[11px] text-slate-600">
                  Özel Elektrik Birim Fiyatı (₺/kWh · SKTT/OG)
                </label>
                <input
                  type="number"
                  step="0.1"
                  min={0.5}
                  max={30}
                  placeholder="Otomatik (EPDK tarife)"
                  value={customUnitPriceTl ?? ''}
                  onChange={(e) => {
                    const v = e.target.value.trim();
                    onCustomUnitPriceChange(v === '' ? null : Math.max(0.5, Number(v)));
                  }}
                  className="w-full rounded-[5px] border border-slate-300 bg-white px-2.5 py-1.5 font-mono-num text-xs text-[#0B2545] placeholder-slate-400 outline-none focus:border-[#0B2545]"
                />
              </div>

              <div>
                <label className="mb-1 block text-[11px] text-slate-600">
                  Sözleşme Bağlantı Gücü Sınırı (kWe, opsiyonel)
                </label>
                <input
                  type="number"
                  step="10"
                  min={3}
                  max={50000}
                  placeholder="Sınır yok"
                  value={connectionPowerKw ?? ''}
                  onChange={(e) => {
                    const v = e.target.value.trim();
                    onConnectionPowerChange(v === '' ? null : Math.max(3, Number(v)));
                  }}
                  className="w-full rounded-[5px] border border-slate-300 bg-white px-2.5 py-1.5 font-mono-num text-xs text-[#0B2545] placeholder-slate-400 outline-none focus:border-[#0B2545]"
                />
              </div>

              <div>
                <div className="mb-1 flex items-center justify-between text-[11px] text-slate-600">
                  <span>Dağıtım Bedeli Tasarruf Payı</span>
                  <span className="font-mono-num font-semibold text-[#0B2545]">
                    %{distributionSavedPct}
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={25}
                  value={distributionSavedPct}
                  onChange={(e) => onDistributionSavedChange(Number(e.target.value))}
                  className="w-full"
                />
                <p className="mt-0.5 text-[10px] text-slate-400">
                  %0 = yalnız aktif enerji tasarrufu; %100 = aktif + dağıtım
                </p>
              </div>

              {currentTariff.netting === 'saatlik' && (
                <div>
                  <div className="mb-1 flex items-center justify-between text-[11px] text-slate-600">
                    <span>Gündüz Öz-Tüketim Payı (Saatlik)</span>
                    <span className="font-mono-num font-semibold text-[#0B2545]">
                      %{daytimeSelfConsumptionPct}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={30}
                    max={95}
                    step={5}
                    value={daytimeSelfConsumptionPct}
                    onChange={(e) => onDaytimeSelfConsumptionChange(Number(e.target.value))}
                    className="w-full"
                  />
                </div>
              )}

              <div>
                <div className="mb-1 flex items-center justify-between text-[11px] text-slate-600">
                  <span>Reel İskonto Oranı (NPV için)</span>
                  <span className="font-mono-num font-semibold text-[#0B2545]">
                    %{discountRatePct}
                  </span>
                </div>
                <input
                  type="range"
                  min={2}
                  max={18}
                  step={1}
                  value={discountRatePct}
                  onChange={(e) => onDiscountRateChange(Number(e.target.value))}
                  className="w-full"
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
