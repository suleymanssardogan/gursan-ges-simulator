import { CLIMATE_SOURCE } from '../data/cities';
import { EpcProfile } from '../data/epcProfiles';
import { TARIFF_EFFECTIVE_DATE } from '../data/tariffs';

interface MethodologyFooterProps {
  epc: EpcProfile;
}

export function MethodologyFooter({ epc }: MethodologyFooterProps) {
  return (
    <footer className="mt-6 rounded-[8px] border border-[#DDE2EA] bg-white px-6 py-4 text-xs text-slate-600">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2.5">
        <span className="text-[11px] font-bold uppercase tracking-wider text-[#0B2545]">
          Veri Kaynakları
        </span>
        <span className="text-[11px] text-slate-500">
          {epc.slug === 'generic'
            ? 'Bağımsız EPC ön fizibilite ve satış mühendisliği konsept aracıdır'
            : `${epc.name} için hazırlanmış bağımsız ön fizibilite konsept prototipidir`}
        </span>
      </div>

      <p className="mt-2.5 leading-relaxed text-[11.5px] text-slate-500">
        <strong>İklim:</strong> {CLIMATE_SOURCE.name} (2001–2025) + Hay-Davies eğimli yüzey dönüşümü ·{' '}
        <strong>Modüller:</strong> Antalya OSB yerli üretim 108TN10, 144TN10 ve 108TNB12R resmi PDF datasheetleri ·{' '}
        <strong>Tarife:</strong> EPDK ({TARIFF_EFFECTIVE_DATE}) BTV (%1 sanayi / %5 diğer), KDV indirilebilirliği ve saatlik/aylık mahsuplaşma ·{' '}
        <strong>Emisyon:</strong> ETKB EVÇED 0,462 kg CO₂-eşd./kWh.
      </p>
    </footer>
  );
}
