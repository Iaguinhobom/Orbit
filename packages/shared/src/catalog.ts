export type CatalogSource = 'obitotech' | 'omegatech';

export interface CatalogParam {
  name: string;
  required: boolean;
  hint: string;
  defaultValue?: string;
  options?: string[];
}

export interface CatalogEndpoint {
  id: string;
  source: CatalogSource;
  category: string;
  name: string;
  method: string;
  path: string;
  description: string;
  params: CatalogParam[];
}

export interface CatalogResponse {
  items: CatalogEndpoint[];
}

export interface CatalogRunResponse {
  ok: boolean;
  status: number;
  contentType: string;
  url: string;
  body: string | null;
  truncated: boolean;
}
