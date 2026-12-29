import { API_URL } from '../config/env';

const apiUrl = API_URL;

export interface ApiErrorResponse {
  statusCode: number;
  message: string;
  errorCode?: string;
}

export class ApiError extends Error {
  constructor(
    public statusCode: number,
    public errorCode?: string,
    message?: string
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export async function apiCall<T>(
  endpoint: string,
  options?: RequestInit & { token?: string }
): Promise<T> {
  const { token, ...fetchOptions } = options ?? {};

  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...fetchOptions.headers,
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${apiUrl}${endpoint}`, {
    ...fetchOptions,
    headers,
  });

  if (!response.ok) {
    const error: ApiErrorResponse = await response.json();
    throw new ApiError(error.statusCode, error.errorCode, error.message);
  }

  return response.json() as Promise<T>;
}
