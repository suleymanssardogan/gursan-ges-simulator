export interface EpcProfile {
  slug: string;
  name: string;
  subtitle: string;
  location: string;
  email: string;
  defaultCityPlate: string;
}

export const EPC_PROFILES: Record<string, EpcProfile> = {
  generic: {
    slug: 'generic',
    name: 'GES EPC',
    subtitle: 'Çatı Tipi Güneş Enerjisi Ön Fizibilite & Teklif Aracı',
    location: 'Antalya · Türkiye',
    email: '',
    defaultCityPlate: '07',
  },
  gursan: {
    slug: 'gursan',
    name: 'Gürsan Enerji',
    subtitle: 'Çatı GES Ön Fizibilite & Mühendislik Simülatörü (Konsept Demo)',
    location: 'Döşemealtı / Antalya OSB',
    email: 'info@gursanenerji.com.tr',
    defaultCityPlate: '07',
  },
  tales: {
    slug: 'tales',
    name: 'Tales Enerji',
    subtitle: 'Ticari & Otel Çatı GES Fizibilite Simülatörü (Konsept Demo)',
    location: 'Antalya',
    email: '',
    defaultCityPlate: '07',
  },
  radiant: {
    slug: 'radiant',
    name: 'Radiant Enerji',
    subtitle: 'Çatı & Tarımsal GES Ön Fizibilite Simülatörü (Konsept Demo)',
    location: 'Konyaaltı, Antalya',
    email: 'info@radiantenerjisistemleri.com',
    defaultCityPlate: '07',
  },
  antalyages: {
    slug: 'antalyages',
    name: 'Antalya GES',
    subtitle: 'Anahtar Teslim GES Ön Fizibilite Simülatörü (Konsept Demo)',
    location: 'Konyaaltı, Antalya',
    email: 'info@antalyages.com.tr',
    defaultCityPlate: '07',
  },
};

export const DEFAULT_EPC_PROFILE: EpcProfile = EPC_PROFILES.gursan;

export function resolveEpcFromUrl(): EpcProfile {
  if (typeof window === 'undefined') return DEFAULT_EPC_PROFILE;
  const params = new URLSearchParams(window.location.search);
  const key = params.get('firma')?.trim().toLowerCase();
  if (key && EPC_PROFILES[key]) return EPC_PROFILES[key];
  return DEFAULT_EPC_PROFILE;
}
