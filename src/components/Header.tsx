import { Download, Loader2 } from 'lucide-react';
import { EpcProfile } from '../data/epcProfiles';

interface HeaderProps {
  epc: EpcProfile;
  onExportPdf: () => void;
  isExporting: boolean;
}

export function Header({ epc, onExportPdf, isExporting }: HeaderProps) {
  const isCustomBrand = epc.slug !== 'generic';

  return (
    <header className="sticky top-0 z-30 border-b border-[#DDE2EA] bg-white">
      <div className="mx-auto flex max-w-[1380px] items-center justify-between px-5 py-3 sm:px-8">
        <div className="flex items-center gap-3.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[6px] border border-[#DDE2EA] bg-[#F8FAFC]">
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <rect x="2" y="4" width="20" height="14" rx="1.5" stroke="#0B2545" strokeWidth="1.75" />
              <line x1="2" y1="11" x2="22" y2="11" stroke="#0B2545" strokeWidth="1.2" />
              <line x1="9" y1="4" x2="9" y2="18" stroke="#0B2545" strokeWidth="1.2" />
              <line x1="15" y1="4" x2="15" y2="18" stroke="#0B2545" strokeWidth="1.2" />
              <path d="M8 21H16" stroke="#E59500" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </div>
          <div className="leading-tight">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[15px] font-bold tracking-tight text-[#0B2545]">
                {isCustomBrand ? `${epc.name} · GES Fizibilite Simülatörü` : 'GES EPC Çatı Fizibilite & Teklif Simülatörü'}
              </span>
              <span className="rounded-[4px] border border-slate-300 bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-slate-600">
                {isCustomBrand ? `Konsept Demo · ${epc.location}` : 'White-Label EPC Aracı'}
              </span>
            </div>
            <p className="mt-0.5 text-[11px] text-slate-500">
              NASA POWER 81 İl İklim · EPDK 2026 Tarife · Hay-Davies Eğim/Yön · İnverter & String Planı
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="hidden items-center gap-2 text-[11px] font-medium text-slate-500 xl:flex">
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-emerald-600" />
            <span>NPV / IRR · Senaryo Aralığı · KDV & Saatlik Mahsuplaşma</span>
          </div>

          <button
            onClick={onExportPdf}
            disabled={isExporting}
            className="inline-flex cursor-pointer items-center gap-2 rounded-[6px] bg-[#0B2545] px-4 py-2 text-xs font-semibold tracking-wide text-white transition hover:bg-[#133863] active:translate-y-[0.5px] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isExporting ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                <span>Rapor Hazırlanıyor</span>
              </>
            ) : (
              <>
                <Download className="h-3.5 w-3.5 text-[#F5B041]" />
                <span>PDF Teklif Özeti</span>
              </>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
