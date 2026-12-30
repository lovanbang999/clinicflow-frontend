// Export all types
export * from './auth';
export * from './booking';
export * from './schedule';
export * from './service';
export * from './category';
export * from './doctor';
export * from './dashboard';
export * from './user';
export * from './admin-users';
export * from './admin-patients';
export * from './admin-schedule';
export * from './visit';

// Common API types
export interface ApiError {
  success: false;
  statusCode: number;
  message: string;
  messageCode: string;
  errorMessage: string;
  errorCode: string;
  timestamp: string;
}

export interface PaginationMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface PaginatedResult<T> {
  items: T[];
  pagination: PaginationMeta;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  message?: string;
  messageCode?: string;
  statusCode?: number;
  timestamp?: string;
}
