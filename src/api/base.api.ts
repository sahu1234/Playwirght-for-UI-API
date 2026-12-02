import { type APIRequestContext, type APIResponse } from '@playwright/test';
import { type ZodType } from 'zod';

export interface RequestOptions {
  params?: Record<string, string | number | boolean>;
  headers?: Record<string, string>;
  data?: unknown;
  token?: string;
}

export interface TypedApiResponse<T> {
  status: number;
  ok: boolean;
  headers: Record<string, string>;
  data: T;
  raw: APIResponse;
}

export abstract class BaseApiClient {
  protected readonly request: APIRequestContext;

  constructor(request: APIRequestContext) {
    this.request = request;
  }

  protected buildHeaders(options?: RequestOptions): Record<string, string> {
    return {
      Accept: 'application/json',
      ...(options?.token ? { Authorization: `Bearer ${options.token}` } : {}),
      ...options?.headers,
    };
  }

  protected async parseBody<T>(response: APIResponse, schema?: ZodType<T>): Promise<T> {
    const rawText = await response.text();
    const json: unknown = rawText ? JSON.parse(rawText) : undefined;

    if (!schema) {
      return json as T;
    }

    const result = schema.safeParse(json);
    if (!result.success) {
      throw new Error(
        `Schema validation failed for ${response.url()} (HTTP ${response.status()}):\n${JSON.stringify(result.error.format(), null, 2)}`,
      );
    }

    return result.data;
  }

  protected async get<T>(
    endpoint: string,
    options?: RequestOptions,
    schema?: ZodType<T>,
  ): Promise<TypedApiResponse<T>> {
    const raw = await this.request.get(endpoint, {
      params: options?.params,
      headers: this.buildHeaders(options),
    });

    return {
      status: raw.status(),
      ok: raw.ok(),
      headers: raw.headers(),
      data: await this.parseBody(raw, schema),
      raw,
    };
  }

  protected async post<T>(
    endpoint: string,
    options?: RequestOptions,
    schema?: ZodType<T>,
  ): Promise<TypedApiResponse<T>> {
    const raw = await this.request.post(endpoint, {
      params: options?.params,
      headers: this.buildHeaders(options),
      data: options?.data,
    });

    return {
      status: raw.status(),
      ok: raw.ok(),
      headers: raw.headers(),
      data: await this.parseBody(raw, schema),
      raw,
    };
  }

  protected async put<T>(
    endpoint: string,
    options?: RequestOptions,
    schema?: ZodType<T>,
  ): Promise<TypedApiResponse<T>> {
    const raw = await this.request.put(endpoint, {
      params: options?.params,
      headers: this.buildHeaders(options),
      data: options?.data,
    });

    return {
      status: raw.status(),
      ok: raw.ok(),
      headers: raw.headers(),
      data: await this.parseBody(raw, schema),
      raw,
    };
  }

  protected async delete(endpoint: string, options?: RequestOptions): Promise<APIResponse> {
    return this.request.delete(endpoint, {
      params: options?.params,
      headers: this.buildHeaders(options),
    });
  }
}
