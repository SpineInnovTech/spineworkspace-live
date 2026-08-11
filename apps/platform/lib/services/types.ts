"use client";

/**
 * Core types for all service clients.
 * Ensures consistency across service interactions.
 */

export interface ServiceError {
  code: string;
  message: string;
  status: number;
  details?: Record<string, unknown>;
}

export interface ServiceResponse<T> {
  data?: T;
  error?: ServiceError;
  meta?: {
    timestamp: string;
    requestId: string;
    version: string;
  };
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  hasMore: boolean;
}

export interface PaginatedResponse<T> {
  items: T[];
  pagination: PaginationMeta;
}

export interface FilterOptions {
  search?: string;
  sort?: string;
  order?: "asc" | "desc";
  page?: number;
  limit?: number;
}

export class ServiceErrorClass extends Error implements ServiceError {
  code: string;
  status: number;
  details?: Record<string, unknown>;

  constructor(error: ServiceError) {
    super(error.message);
    this.code = error.code;
    this.message = error.message;
    this.status = error.status;
    this.details = error.details;
    Object.setPrototypeOf(this, ServiceErrorClass.prototype);
  }
}

/**
 * Service client base class.
 * Provides common functionality for all service clients.
 */
export class ServiceClient {
  protected baseUrl = "/api/v1";

  protected async request<T>(path: string, init?: RequestInit): Promise<T> {
    const url = `${this.baseUrl}${path}`;
    const response = await fetch(url, {
      ...init,
      headers: {
        "content-type": "application/json",
        ...init?.headers,
      },
    });

    if (!response.ok) {
      let error: ServiceError = {
        code: "UNKNOWN_ERROR",
        message: `Request failed (${response.status})`,
        status: response.status,
      };

      try {
        const body = (await response.json()) as {
          error?: ServiceError;
          message?: string;
          code?: string;
        };
        if (body.error) {
          error = body.error;
        } else if (body.message) {
          error.message = body.message;
          error.code = body.code || "API_ERROR";
        }
      } catch {
        // Use default error
      }

      throw new ServiceErrorClass(error);
    }

    return response.json() as Promise<T>;
  }

  protected async get<T>(path: string): Promise<T> {
    return this.request<T>(path, { method: "GET" });
  }

  protected async post<T>(path: string, body?: unknown): Promise<T> {
    return this.request<T>(path, {
      method: "POST",
      body: body ? JSON.stringify(body) : undefined,
    });
  }

  protected async put<T>(path: string, body?: unknown): Promise<T> {
    return this.request<T>(path, {
      method: "PUT",
      body: body ? JSON.stringify(body) : undefined,
    });
  }

  protected async delete<T>(path: string): Promise<T> {
    return this.request<T>(path, { method: "DELETE" });
  }

  protected async patch<T>(path: string, body?: unknown): Promise<T> {
    return this.request<T>(path, {
      method: "PATCH",
      body: body ? JSON.stringify(body) : undefined,
    });
  }
}
