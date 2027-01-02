import apiClient from '@/lib/api/client';

export type CatalogueType = 'service' | 'category' | 'room' | 'doctor' | 'medicine';
type Texts = Record<string, string | null | undefined>;

/** What people who may edit the catalogue get with each entry that has a translation. */
export interface WithTranslations {
  id: string;
  translations?: Record<string, Texts>;
}

export interface MissingTranslation {
  type: CatalogueType;
  id: string;
  name: string;
  locale: string;
}

/** The Vietnamese text of an entry, whatever language the page is in. */
export const officialText = (entry: object, field: string): string => {
  const own = (entry as Partial<WithTranslations>).translations?.vi;
  return (own && field in own ? own[field] : (entry as Texts)[field]) ?? '';
};

export const translationsApi = {
  missing: async (): Promise<MissingTranslation[]> => {
    const { data } = await apiClient.get<{ data: { items: MissingTranslation[] } }>(
      '/catalogue/translations/missing',
    );
    return data.data.items;
  },
  save: (type: CatalogueType, id: string, locale: string, texts: Record<string, string>) =>
    apiClient.put(`/catalogue/translations/${type}/${id}/${locale}`, texts),
};
