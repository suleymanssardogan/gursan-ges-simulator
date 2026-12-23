import { useMemo, useRef, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { TURKEY_CITIES, CitySolarData } from './data/cities';
import { CW_PANELS, CwPanelModel } from './data/panels';
import { resolveEpcFromUrl } from './data/epcProfiles';
import {
  ConsumptionMode,
  FacilityType,
  Orientation,
  RoofType,
  SizingMode,
  runSolarSimulation,
} from './utils/solarCalculator';
import { Header } from './components/Header';
import { ScenarioPresets, ScenarioPreset } from './components/ScenarioPresets';
import { SimulatorForm } from './components/SimulatorForm';
import { KpiCards } from './components/KpiCards';
import { ChartsSection } from './components/ChartsSection';
import { RoofVisualizer } from './components/RoofVisualizer';
import { MethodologyFooter } from './components/MethodologyFooter';
import { PdfQuoteTemplate } from './components/PdfQuoteTemplate';

const DEFAULT_CITY = TURKEY_CITIES.find((c) => c.plate === '07') ?? TURKEY_CITIES[0]; // Antalya
const DEFAULT_PANEL = CW_PANELS[1]; // CWT600-144TN10

export default function App() {
  const [epc] = useState(() => resolveEpcFromUrl());
  const [activePresetId, setActivePresetId] = useState<string | null>('antalya-osb');
  const [customerName, setCustomerName] = useState<string>('Antalya Sanayi Çatı Projesi');
  const [selectedCity, setSelectedCity] = useState<CitySolarData>(DEFAULT_CITY);
  const [facilityType, setFacilityType] = useState<FacilityType>('sanayi');
  const [roofAreaM2, setRoofAreaM2] = useState<number>(1200);
  const [roofType, setRoofType] = useState<RoofType>('egimli');
  const [tiltDeg, setTiltDeg] = useState<number>(18);
  const [orientation, setOrientation] = useState<Orientation>('south');
  const [consumptionMode, setConsumptionMode] = useState<ConsumptionMode>('bill');
  const [monthlyBillTl, setMonthlyBillTl] = useState<number>(145000);
  const [monthlyKwhInput, setMonthlyKwhInput] = useState<number>(25000);
  const [selectedPanel, setSelectedPanel] = useState<CwPanelModel>(DEFAULT_PANEL);
  const [sizingMode, setSizingMode] = useState<SizingMode>('optimal');

  // Düzenlenebilir varsayımlar
  const [usdTryRate, setUsdTryRate] = useState<number>(51.47);
  const [customCostUsdPerKwp, setCustomCostUsdPerKwp] = useState<number | null>(null);
  const [customUnitPriceTl, setCustomUnitPriceTl] = useState<number | null>(null);
  const [daytimeSelfConsumptionPct, setDaytimeSelfConsumptionPct] = useState<number>(68);
  const [distributionSavedPct, setDistributionSavedPct] = useState<number>(100);
  const [connectionPowerKw, setConnectionPowerKw] = useState<number | null>(null);
  const [discountRatePct, setDiscountRatePct] = useState<number>(8);

  const [isExporting, setIsExporting] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const pdfRef = useRef<HTMLDivElement>(null);

  const handleSelectPreset = (preset: ScenarioPreset) => {
    setActivePresetId(preset.id);
    const city = TURKEY_CITIES.find((c) => c.plate === preset.cityPlate) ?? DEFAULT_CITY;
    const panel = CW_PANELS.find((p) => p.id === preset.panelId) ?? DEFAULT_PANEL;
    setSelectedCity(city);
    setFacilityType(preset.facilityType);
    setRoofAreaM2(preset.roofAreaM2);
    setRoofType(preset.roofType);
    setTiltDeg(preset.tiltDeg);
    setOrientation(preset.orientation);
    setConsumptionMode('bill');
    setMonthlyBillTl(preset.monthlyBillTl);
    setSelectedPanel(panel);
    setCustomerName(preset.customerName);
    setSizingMode('optimal');
  };

  const handleFacilityChange = (nextType: FacilityType) => {
    setActivePresetId(null);
    setFacilityType(nextType);
    if (nextType === 'mesken') {
      setRoofAreaM2(90);
      setMonthlyBillTl(3500);
      setMonthlyKwhInput(800);
      setSelectedPanel(CW_PANELS[0]); // CWT440-108TN10
    } else if (nextType === 'ticarethane') {
      setRoofAreaM2(450);
      setMonthlyBillTl(42000);
      setMonthlyKwhInput(6000);
      setSelectedPanel(CW_PANELS[1]); // CWT600-144TN10
    } else {
      setRoofAreaM2(1200);
      setMonthlyBillTl(145000);
      setMonthlyKwhInput(25000);
      setSelectedPanel(CW_PANELS[1]); // CWT600-144TN10
    }
  };

  const result = useMemo(
    () =>
      runSolarSimulation({
        city: selectedCity,
        facilityType,
        roofAreaM2,
        roofType,
        tiltDeg,
        orientation,
        consumptionMode,
        monthlyBillTl,
        monthlyKwhInput,
        panel: selectedPanel,
        sizingMode,
        usdTryRate,
        customCostUsdPerKwp,
        customUnitPriceTl,
        daytimeSelfConsumptionPct,
        distributionSavedPct,
        connectionPowerKw,
        discountRatePct,
      }),
    [
      selectedCity,
      facilityType,
      roofAreaM2,
      roofType,
      tiltDeg,
      orientation,
      consumptionMode,
      monthlyBillTl,
      monthlyKwhInput,
      selectedPanel,
      sizingMode,
      usdTryRate,
      customCostUsdPerKwp,
      customUnitPriceTl,
      daytimeSelfConsumptionPct,
      distributionSavedPct,
      connectionPowerKw,
      discountRatePct,
    ],
  );

  const handleExportPdf = async () => {
    if (!pdfRef.current || isExporting) return;
    setIsExporting(true);
    try {
      const { exportElementToPdf } = await import('./utils/pdfExport');
      const safeCity = selectedCity.name
        .toLowerCase()
        .replace(/ğ/g, 'g')
        .replace(/ü/g, 'u')
        .replace(/ş/g, 's')
        .replace(/ı/g, 'i')
        .replace(/ö/g, 'o')
        .replace(/ç/g, 'c')
        .replace(/[^a-z0-9]/g, '');
      const fileName = `GES-Fizibilite-${safeCity}-${Math.round(result.installedPowerKwp)}kWp.pdf`;
      await exportElementToPdf(pdfRef.current, fileName);
      setToastMessage(`${fileName} indirildi`);
      setTimeout(() => setToastMessage(null), 3500);
    } catch (err) {
      console.error('PDF oluşturma hatası:', err);
      alert('PDF oluşturulurken beklenmedik bir hata oluştu.');
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F5F3] text-[#0F172A]">
      <Header epc={epc} onExportPdf={handleExportPdf} isExporting={isExporting} />

      <main className="mx-auto max-w-[1380px] px-5 py-5 sm:px-8">
        <ScenarioPresets
          activePresetId={activePresetId}
          onSelectPreset={handleSelectPreset}
        />

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <aside className="lg:col-span-4 xl:col-span-3">
            <SimulatorForm
              selectedCity={selectedCity}
              onCityChange={(c) => {
                setActivePresetId(null);
                setSelectedCity(c);
              }}
              facilityType={facilityType}
              onFacilityTypeChange={handleFacilityChange}
              roofAreaM2={roofAreaM2}
              onRoofAreaChange={(v) => {
                setActivePresetId(null);
                setRoofAreaM2(v);
              }}
              roofType={roofType}
              onRoofTypeChange={(v) => {
                setActivePresetId(null);
                setRoofType(v);
                if (v === 'egimli' && orientation === 'east_west_dual') {
                  setOrientation('east_west');
                }
              }}
              tiltDeg={tiltDeg}
              onTiltChange={(v) => {
                setActivePresetId(null);
                setTiltDeg(v);
              }}
              orientation={orientation}
              onOrientationChange={(v) => {
                setActivePresetId(null);
                setOrientation(v);
              }}
              consumptionMode={consumptionMode}
              onConsumptionModeChange={(m) => {
                setActivePresetId(null);
                setConsumptionMode(m);
              }}
              monthlyBillTl={monthlyBillTl}
              onMonthlyBillChange={(v) => {
                setActivePresetId(null);
                setMonthlyBillTl(v);
              }}
              monthlyKwhInput={monthlyKwhInput}
              onMonthlyKwhChange={(v) => {
                setActivePresetId(null);
                setMonthlyKwhInput(v);
              }}
              selectedPanel={selectedPanel}
              onPanelChange={(p) => {
                setActivePresetId(null);
                setSelectedPanel(p);
              }}
              sizingMode={sizingMode}
              onSizingModeChange={(m) => {
                setActivePresetId(null);
                setSizingMode(m);
              }}
              customerName={customerName}
              onCustomerNameChange={setCustomerName}
              usdTryRate={usdTryRate}
              onUsdTryRateChange={setUsdTryRate}
              customCostUsdPerKwp={customCostUsdPerKwp}
              onCustomCostChange={setCustomCostUsdPerKwp}
              customUnitPriceTl={customUnitPriceTl}
              onCustomUnitPriceChange={setCustomUnitPriceTl}
              daytimeSelfConsumptionPct={daytimeSelfConsumptionPct}
              onDaytimeSelfConsumptionChange={setDaytimeSelfConsumptionPct}
              distributionSavedPct={distributionSavedPct}
              onDistributionSavedChange={setDistributionSavedPct}
              connectionPowerKw={connectionPowerKw}
              onConnectionPowerChange={setConnectionPowerKw}
              discountRatePct={discountRatePct}
              onDiscountRateChange={setDiscountRatePct}
            />
          </aside>

          <section className="space-y-4 lg:col-span-8 xl:col-span-9">
            <KpiCards result={result} panel={selectedPanel} />
            <ChartsSection result={result} city={selectedCity} />
            <RoofVisualizer
              result={result}
              panel={selectedPanel}
              city={selectedCity}
              roofAreaM2={roofAreaM2}
              roofType={roofType}
            />
          </section>
        </div>

        <MethodologyFooter epc={epc} />
      </main>

      {toastMessage && (
        <div className="animate-toast-in fixed right-6 bottom-6 z-50 flex items-center gap-2 rounded-[8px] border border-emerald-200 bg-white px-4 py-2.5 text-xs font-medium text-[#0B2545] shadow-lg">
          <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          <span>{toastMessage}</span>
        </div>
      )}

      <div
        aria-hidden="true"
        style={{
          position: 'fixed',
          left: '-9999px',
          top: 0,
          pointerEvents: 'none',
        }}
      >
        <PdfQuoteTemplate
          ref={pdfRef}
          epc={epc}
          customerName={customerName}
          city={selectedCity}
          facilityType={facilityType}
          roofAreaM2={roofAreaM2}
          roofType={roofType}
          monthlyBillTl={monthlyBillTl}
          panel={selectedPanel}
          result={result}
        />
      </div>
    </div>
  );
}
