import { ArrowDownToLine, Loader2 } from 'lucide-react';
import { EpcProfile } from '../data/epcProfiles';

interface HeaderProps {
  epc: EpcProfile;
  onExportPdf: () => void;
  isExporting: boolean;
}

export function Header({ epc, onExportPdf, isExporting }: HeaderProps) {
  const isCustomBrand = epc.slug !== 'generic';

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1400px] items-center justify-between px-5 py-3 sm:px-8">
        <div className="flex items-center gap-3.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[8px] bg-[#0B2545] shadow-xs">
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <rect x="2" y="4" width="20" height="13" rx="1.5" stroke="#FFFFFF" strokeWidth="1.6" />
              <line x1="2" y1="10.5" x2="22" y2="10.5" stroke="#FFFFFF" strokeOpacity="0.45" strokeWidth="1.1" />
              <line x1="8.7" y1="4" x2="8.7" y2="17" stroke="#FFFFFF" strokeOpacity="0.45" strokeWidth="1.1" />
              <line x1="15.3" y1="4" x2="15.3" y2="17" stroke="#FFFFFF" strokeOpacity="0.45" strokeWidth="1.1" />
              <path d="M7 20.5H17" stroke="#F59E0B" strokeWidth="2.2" strokeLinecap="round" />
            </svg>
          </div>

          <div className="leading-tight">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[15px] font-extrabold tracking-tight text-[#0B2545]">
                {isCustomBrand ? `${epc.name}` : 'GES EPC'}
              </span>
              <span className="text-xs font-medium text-slate-400">/</span>
              <span className="text-[13px] font-semibold text-slate-700">
                Çatı Fizibilite & Yatırım Simülatörü
              </span>
              <span className="rounded-full border border-amber-500/25 bg-amber-500/10 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-amber-800">
                {isCustomBrand ? epc.location : 'White-Label'}
              </span>
            </div>
            <p className="mt-0.5 text-[11px] text-slate-500">
              NASA POWER 81 İl · Hay-Davies Eğim/Yön · EPDK 2026 Tarife · İnverter & String Planı
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="hidden items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-50/70 px-3 py-1 text-[11px] font-medium text-emerald-800 xl:flex">
            <span className="inline-block h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />
            <span>NPV / IRR · Senaryo Aralığı · Canlı Hesap</span>
          </div>

          <button
            onClick={onExportPdf}
            disabled={isExporting}
            className="ease-spring group inline-flex cursor-pointer items-center gap-2 rounded-[8px] bg-[#0B2545] px-4 py-2 text-xs font-semibold tracking-wide text-white shadow-xs transition-all duration-200 hover:-translate-y-[1px] hover:bg-[#133863] hover:shadow-md active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isExporting ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                <span>PDF Hazırlanıyor</span>
              </>
            ) : (
              <>
                <ArrowDownToLine className="ease-spring h-3.5 w-3.5 text-amber-400 transition-transform duration-200 group-hover:translate-y-[1px]" />
                <span>PDF Teklif Özeti</span>
              </>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
