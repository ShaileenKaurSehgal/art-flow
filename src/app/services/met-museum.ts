import { Injectable, Signal } from '@angular/core';
import { httpResource } from '@angular/common/http';

const BASE = 'https://api.artic.edu/api/v1';
const IMAGE_BASE = 'https://www.artic.edu/iiif/2';
const FIELDS = 'id,title,artist_display,date_display,image_id,department_title,medium_display,dimensions';

export const PAGE_SIZE = 12;

export interface ArtworkItem {
  id: number;
  title: string;
  artist_display: string;
  date_display: string;
  image_id: string;
  department_title: string;
  medium_display: string;
  dimensions: string;
}

export interface ArtworkDetail extends ArtworkItem {
  description: string | null;
  provenance_text: string | null;
}

export interface SearchResponse {
  data: ArtworkItem[];
  pagination: {
    total: number;
    total_pages: number;
    current_page: number;
  };
}

export interface SearchParams {
  query: Signal<string>;
  department: Signal<string>;
  page: Signal<number>;
}

@Injectable({ providedIn: 'root' })
export class MetMuseumService {

  getImageUrl(imageId: string, size = 400): string {
    if (!imageId) return 'https://placehold.co/400x300?text=No+Image';
    return `${IMAGE_BASE}/${imageId}/full/${size},/0/default.jpg`;
  }

  createSearchResource(params: SearchParams) {
    return httpResource<SearchResponse>(() => {
      const q = params.query().trim() || 'painting';
      const dept = params.department();
      const page = params.page();

      const searchParams: Record<string, string> = {
        q,
        fields: FIELDS,
        limit: String(PAGE_SIZE),
        page: String(page)
      };

      if (dept !== 'All') searchParams['query[term][department_title]'] = dept;

      return { url: `${BASE}/artworks/search`, params: searchParams };
    });
  }

  createDetailResource(id: Signal<number | null>) {
    return httpResource<{ data: ArtworkDetail }>(() => {
      const artId = id();
      if (!artId) return undefined;
      return `${BASE}/artworks/${artId}?fields=${FIELDS},description,provenance_text`;
    });
  }
}
