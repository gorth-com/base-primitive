"use client";

import { useCallback } from "react";
import { BetterFetchError, parseStandardSchema } from "@better-fetch/fetch";
import { transport, requireOkResponse } from "@/utils/transport";
import {
  getErrorCode,
  getErrorMessage,
  isAuthenticationRequest,
  readResponseBody,
  resolveToastMessage,
  unwrapResponseData,
} from "@/utils/formatter";
import type {
  FetcherConfiguration,
  FetcherErrorOptions,
  FetcherMutationDefinition,
  FetcherMutationOptions,
  FetcherMutationPromise,
  FetcherMutationResult,
  FetcherMutationTuple,
  FetcherNotification,
  FetcherQueryDefinition,
  FetcherQueryOptions,
  FetcherRequestOptions,
  FetcherToastOptions,
} from "@/utils/interface";
import { toast } from "@/components/custom/toast";
import {
  useMutation as useMutationDefault,
  useQuery as useQueryDefault,
  useQueryClient,
  type QueryKey,
  type UseMutationResult,
  type UseQueryResult,
} from "@/cores/tanstack/query";

export class FetcherError extends Error {
  readonly status?: number;
  readonly code?: string;
  readonly details?: unknown;

  constructor(message: string, options: FetcherErrorOptions = {}) {
    super(message, { cause: options.cause });
    this.name = "FetcherError";
    this.status = options.status;
    this.code = options.code;
    this.details = options.details;
  }
}

export function useQuery<
  TData,
  TArg,
  TError = FetcherError,
  TSelected = TData,
  TQueryKey extends QueryKey = QueryKey,
  TBody = unknown,
  TParams = Record<string, unknown>,
>(
  definition: FetcherQueryDefinition<
    TData,
    TArg,
    TError,
    TSelected,
    TQueryKey,
    TBody,
    TParams
  >,
) {
  return definition;
}

export function useMutation<
  TData,
  TVariables,
  TError = FetcherError,
  TContext = unknown,
  TBody = unknown,
  TParams = Record<string, unknown>,
>(
  definition: FetcherMutationDefinition<
    TData,
    TVariables,
    TError,
    TContext,
    TBody,
    TParams
  >,
) {
  return definition;
}

export function normalizeFetcherError(error: unknown): FetcherError {
  if (error instanceof FetcherError) return error;

  if (error instanceof BetterFetchError) {
    const details = error.error;
    return new FetcherError(getErrorMessage(details) ?? error.message, {
      status: error.status,
      code: getErrorCode(details),
      details,
      cause: error,
    });
  }

  if (error instanceof Error) {
    return new FetcherError(error.message || "Request failed", {
      details: error,
      cause: error,
    });
  }

  return new FetcherError(getErrorMessage(error) ?? "Request failed", {
    details: error,
    cause: error,
  });
}

function notifySuccess<TData>(
  option: boolean | FetcherToastOptions<TData> | undefined,
  data: TData,
  notify: (notification: FetcherNotification) => void,
) {
  if (!option || option === true) return;

  const message = resolveToastMessage(option.success, data);
  if (message)
    notify({
      type: "success",
      description: message,
    });
}

function notifyError<TData>(
  option: boolean | FetcherToastOptions<TData> | undefined,
  error: FetcherError,
  notify: (notification: FetcherNotification) => void,
) {
  if (!option) return;

  const message =
    option === true
      ? error.message
      : (resolveToastMessage(option.error, error) ?? error.message);
  notify({
    type: "error",
    description: message,
  });
}

/** Create isolated HTTP clients and hooks; configuration is never stored globally. */
export function createFetcher(settings: FetcherConfiguration = {}) {
  const sendRequest = settings.client ?? transport;
  const withAuthRetry =
    settings.withAuthRetry ?? (<T,>(request: () => Promise<T>) => request());
  const isAuthRequest = settings.isAuthRequest ?? isAuthenticationRequest;
  const notify =
    settings.notify ??
    ((notification: FetcherNotification) => {
      toast.add(notification);
    });

  async function fetcher<
    TData = unknown,
    TBody = unknown,
    TParams = Record<string, unknown>,
  >(options: FetcherRequestOptions<TBody, TParams, TData>): Promise<TData> {
    const {
      url,
      method = "GET",
      query,
      body,
      baseURL,
      auth = true,
      unwrapData = true,
      schema,
      toast,
      onSuccess,
      onError,
      responseType = "json",
      responseHandler,
      credentials,
      headers,
      ...config
    } = options;

    const requestHeaders = new Headers(settings.defaults?.headers);
    if (!requestHeaders.has("Accept"))
      requestHeaders.set("Accept", "application/json");
    new Headers(headers).forEach((value, name) =>
      requestHeaders.set(name, value),
    );

    const request = async () => {
      const response = await sendRequest<TBody, TParams>({
        ...settings.defaults,
        ...config,
        baseURL: baseURL === undefined ? settings.defaults?.baseURL : baseURL,
        url,
        method,
        query,
        body,
        headers: requestHeaders,
        credentials:
          credentials ?? settings.defaults?.credentials ?? "same-origin",
      });
      await requireOkResponse(response);
      return response;
    };

    try {
      const response = await withAuthRetry(
        request,
        (error) =>
          error instanceof BetterFetchError ? error.status : undefined,
        auth && !isAuthRequest({ url, method }),
      );
      if (response.status === 204) {
        const data = null as TData;

        await onSuccess?.(data);
        notifySuccess(toast, data, notify);

        return data;
      }

      const responseData = responseHandler
        ? await responseHandler(response)
        : unwrapResponseData<TData>(
            await readResponseBody(response, responseType),
            unwrapData,
          );
      const data = schema
        ? await ("~standard" in schema
            ? parseStandardSchema(schema, responseData)
            : schema.parseAsync(responseData))
        : responseData;

      await onSuccess?.(data);
      notifySuccess(toast, data, notify);

      return data;
    } catch (error) {
      const normalizedError = normalizeFetcherError(error);

      await onError?.(normalizedError);
      notifyError(toast, normalizedError, notify);

      throw normalizedError;
    }
  }

  function useFetcherQuery<
    TData = unknown,
    TError = FetcherError,
    TSelected = TData,
    TQueryKey extends QueryKey = QueryKey,
    TBody = unknown,
    TParams = Record<string, unknown>,
  >(
    options: FetcherQueryOptions<
      TData,
      TError,
      TSelected,
      TQueryKey,
      TBody,
      TParams
    >,
  ): UseQueryResult<TSelected, TError> {
    const { queryKey, queryOptions, ...requestOptions } = options;

    return useQueryDefault<TData, TError, TSelected, TQueryKey>({
      ...queryOptions,
      queryKey,
      queryFn: ({ signal }) =>
        fetcher<TData, TBody, TParams>({
          ...requestOptions,
          signal: requestOptions.signal ?? signal,
        }),
    });
  }

  function useFetcherMutation<
    TData = unknown,
    TVariables = void,
    TError = FetcherError,
    TContext = unknown,
    TBody = unknown,
    TParams = Record<string, unknown>,
  >(
    options: FetcherMutationOptions<
      TData,
      TVariables,
      TError,
      TContext,
      TBody,
      TParams
    >,
  ): UseMutationResult<TData, TError, TVariables, TContext> {
    const { mutationOptions, mapVariables, ...requestOptions } = options;

    return useMutationDefault<TData, TError, TVariables, TContext>({
      ...mutationOptions,
      mutationFn: (variables) =>
        fetcher<TData, TBody, TParams>(
          mapVariables
            ? mapVariables(variables, requestOptions)
            : requestOptions,
        ),
    });
  }

  function createQuery<
    TData,
    TArg,
    TError = FetcherError,
    TSelected = TData,
    TQueryKey extends QueryKey = QueryKey,
    TBody = unknown,
    TParams = Record<string, unknown>,
  >(
    definition: FetcherQueryDefinition<
      TData,
      TArg,
      TError,
      TSelected,
      TQueryKey,
      TBody,
      TParams
    >,
  ) {
    return function useDefinedQuery(arg: TArg) {
      const request =
        typeof definition.query === "function"
          ? definition.query(arg)
          : definition.query;
      const queryKey =
        typeof definition.queryKey === "function"
          ? definition.queryKey(arg)
          : definition.queryKey;
      const queryOptions =
        typeof definition.queryOptions === "function"
          ? definition.queryOptions(arg)
          : definition.queryOptions;

      return useFetcherQuery<
        TData,
        TError,
        TSelected,
        TQueryKey,
        TBody,
        TParams
      >({
        ...request,
        queryKey,
        queryOptions,
      });
    };
  }

  function createMutation<
    TData,
    TVariables,
    TError = FetcherError,
    TContext = unknown,
    TBody = unknown,
    TParams = Record<string, unknown>,
  >(
    definition: FetcherMutationDefinition<
      TData,
      TVariables,
      TError,
      TContext,
      TBody,
      TParams
    >,
  ) {
    return function useDefinedMutation(): FetcherMutationTuple<
      TData,
      TError,
      TVariables,
      TContext
    > {
      const queryClient = useQueryClient();
      const mutation = useMutationDefault<TData, TError, TVariables, TContext>({
        ...definition.mutationOptions,
        mutationFn: (variables) => {
          const request =
            typeof definition.query === "function"
              ? definition.query(variables)
              : definition.query;

          return fetcher<TData, TBody, TParams>(request);
        },
        onSuccess: async (data, variables, result, context) => {
          await definition.mutationOptions?.onSuccess?.(
            data,
            variables,
            result,
            context,
          );

          const queryKeys =
            typeof definition.invalidates === "function"
              ? definition.invalidates(data, variables)
              : definition.invalidates;

          if (!queryKeys) return;

          await Promise.all(
            queryKeys.map((queryKey) =>
              queryClient.invalidateQueries({ queryKey }),
            ),
          );
        },
      });
      const { mutateAsync } = mutation;

      const trigger = useCallback(
        (variables: TVariables): FetcherMutationPromise<TData> => {
          const promise = mutateAsync(variables);

          // Attach a rejection handler immediately. `unwrap()` still exposes the
          // original rejected promise, while ignored triggers remain safe.
          void promise.catch(() => undefined);

          return {
            unwrap: () => promise,
          };
        },
        [mutateAsync],
      );

      const result: FetcherMutationResult<TData, TError, TVariables, TContext> =
        {
          ...mutation,
          isLoading: mutation.isPending,
          isUninitialized: mutation.status === "idle",
        };

      return [trigger, result];
    };
  }

  type RequestOptionsWithoutRoute<TBody, TParams, TData> = Omit<
    FetcherRequestOptions<TBody, TParams, TData>,
    "url" | "method" | "body"
  >;

  const http = {
    request: fetcher,
    get<TData = unknown, TParams = Record<string, unknown>>(
      url: string,
      options: RequestOptionsWithoutRoute<never, TParams, TData> = {},
    ) {
      return fetcher<TData, never, TParams>({ ...options, url, method: "GET" });
    },
    post<TData = unknown, TBody = unknown, TParams = Record<string, unknown>>(
      url: string,
      body?: TBody,
      options: RequestOptionsWithoutRoute<TBody, TParams, TData> = {},
    ) {
      return fetcher<TData, TBody, TParams>({
        ...options,
        url,
        method: "POST",
        body,
      });
    },
    put<TData = unknown, TBody = unknown, TParams = Record<string, unknown>>(
      url: string,
      body?: TBody,
      options: RequestOptionsWithoutRoute<TBody, TParams, TData> = {},
    ) {
      return fetcher<TData, TBody, TParams>({
        ...options,
        url,
        method: "PUT",
        body,
      });
    },
    patch<TData = unknown, TBody = unknown, TParams = Record<string, unknown>>(
      url: string,
      body?: TBody,
      options: RequestOptionsWithoutRoute<TBody, TParams, TData> = {},
    ) {
      return fetcher<TData, TBody, TParams>({
        ...options,
        url,
        method: "PATCH",
        body,
      });
    },
    delete<TData = unknown, TBody = unknown, TParams = Record<string, unknown>>(
      url: string,
      options: Omit<
        FetcherRequestOptions<TBody, TParams, TData>,
        "url" | "method"
      > = {},
    ) {
      return fetcher<TData, TBody, TParams>({
        ...options,
        url,
        method: "DELETE",
      });
    },
    head<TData = unknown, TParams = Record<string, unknown>>(
      url: string,
      options: RequestOptionsWithoutRoute<never, TParams, TData> = {},
    ) {
      return fetcher<TData, never, TParams>({
        ...options,
        url,
        method: "HEAD",
      });
    },
    options<
      TData = unknown,
      TBody = unknown,
      TParams = Record<string, unknown>,
    >(
      url: string,
      options: Omit<
        FetcherRequestOptions<TBody, TParams, TData>,
        "url" | "method"
      > = {},
    ) {
      return fetcher<TData, TBody, TParams>({
        ...options,
        url,
        method: "OPTIONS",
      });
    },
  };

  return {
    fetcher,
    http,
    useFetcherQuery,
    useFetcherMutation,
    createQuery,
    createMutation,
    useQuery,
    useMutation,
  };
}

/** Same-origin defaults, with no app-specific authentication. */
export const {
  fetcher,
  http,
  useFetcherQuery,
  useFetcherMutation,
  createQuery,
  createMutation,
} = createFetcher();
