export interface ApiError {
  error: string;
  code?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  nextCursor?: string;
  hasMore: boolean;
}

export interface SearchResponse {
  agentIds: string[];
  snippets: Record<string, string>;
}
