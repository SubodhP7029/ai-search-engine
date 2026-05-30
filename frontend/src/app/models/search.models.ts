export interface HealthResponse {
  ok: boolean;
  model: string;
  searchTool: string;
}

export interface SearchLocation {
  country?: string;
  city?: string;
  region?: string;
  timezone?: string;
}

export interface SearchRequest {
  query: string;
  mode: 'quick' | 'deep';
  allowedDomains: string[];
  location: SearchLocation;
}

export interface Citation {
  title: string;
  url: string;
  startIndex?: number;
  endIndex?: number;
}

export interface Source {
  title: string;
  url: string;
}

export interface SearchResponse {
  query: string;
  answer: string;
  citations: Citation[];
  sources: Source[];
  model: string;
  mode: 'quick' | 'deep';
  elapsedMs: number;
}
