export interface PagedResult<T> {
  items: T[];
  pageNumber: number;
  pageSize: number;
  totalCount: number;
}

export interface RequestResponse<T> {
  success: boolean;
  code: number;
  message: string;
  data: T;
}