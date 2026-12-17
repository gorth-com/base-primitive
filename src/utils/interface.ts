import type {
  BetterFetchOption,
  ResponseType as BetterFetchResponseType,
  StandardSchemaV1,
} from "@better-fetch/fetch";
import type {
  QueryKey,
  UseMutationOptions,
  UseMutationResult,
  UseQueryOptions,
} from "@/cores/tanstack/query";
import type { transport } from "@/utils/transport";
import type { FetcherError } from "@/utils/fetcher";

import React, {
  ComponentProps,
  ComponentType,
  ElementType,
  ReactNode,
} from "react";
import {
  Column,
  ColumnDef,
  ColumnFiltersState,
  OnChangeFn,
  PaginationState,
  ReactTable,
  RowData,
  RowModel,
  SortingState,
  Table,
  TableFeature,
  TableFeatures,
  TableOptions,
} from "@tanstack/react-table";
import { LucideIcon } from "lucide-react";
import { Sidebar, SidebarGroup } from "@/components/custom/sidebar";

// ============================================================================
// SIDEBAR INTERFACES
// ============================================================================

export interface NavMainItem {
  title: string;
  url: string;
  icon: LucideIcon;
  isActive?: boolean;
  items?: NavSubItem[];
}

export interface NavSubItem {
  title: string;
  url: string;
  icon?: LucideIcon;
  description?: string;
}

export interface NavDropdown {
  main: NavMainItem[];
  secondary: NavMainItem[];
  navigation?: NavMainItem[];
}

export interface NavMessage {
  name: string;
  email: string;
  avatar?: string;
  subject?: string;
  teaser?: string;
  date: string;
}

export interface UserProps {
  name: string;
  email?: string;
  avatar?: string | null;
}

export interface AppSidebarUserProps {
  user: UserProps;
  nav: NavDropdown;
  auth: AuthSidebarProps;
  type?: "sidebar" | "navbar";
  size?: "icon" | "sm" | "md" | "lg";
  side?: "top" | "bottom" | "left" | "right";
  align?: "start" | "center" | "end";
}

export interface SidebarProps {
  user: UserProps;
  navMain: NavMainItem[];
  navSub?: NavMainItem[];
  navSecondary: NavMainItem[];
  navDropdown: NavMainItem[];
  navSignal: NavMainItem[];
  projects?: ProjectProps[];
  teams?: TeamProps[];
  brand?: BrandProps;
}

export interface MessageProps {
  user: UserProps;
  navMain: NavMainItem[];
  // navSecondary: NavMainItem[]
  navDropdown: NavMainItem[];
  navSignal: NavMainItem[];
  // projects: ProjectProps[]
  // teams?: TeamProps[]
  navMessage: NavMessage[];
  brand?: BrandProps;
}

export interface AppSidebarProps extends React.ComponentProps<typeof Sidebar> {
  data: SidebarProps;
  auth: AuthSidebarProps;
}

export interface MessSidebarProps extends React.ComponentProps<typeof Sidebar> {
  data: MessageProps;
  auth: AuthSidebarProps;
}

// export interface NavCoreProps extends React.ComponentPropsWithoutRef<typeof SidebarGroup>
export interface NavCoreProps extends ComponentProps<typeof SidebarGroup> {
  items: NavMainItem[];
}

export interface AuthSidebarProps {
  loading: boolean;
  authenticated: boolean;
  // refresh: () => Promise<AuthUser | null>
  login: (returnTo?: string) => void;
  register: (returnTo?: string) => void;
  logout: (returnTo?: string) => Promise<void>;
}

export interface AppSidebarPropsX extends ComponentProps<typeof Sidebar> {
  sidebar: {
    role: string;
    navMain: NavMainItem[];
    projects: { name: string; url: string; icon: LucideIcon }[];
    // user: { name: string; email: string; avatar: string };
  };
  global: {
    name: string;
    description: string;
  };
  user: UserProps;
  // user: AppSidebarUser;
}

export interface ProjectProps {
  name: string;
  url: string;
  icon: LucideIcon;
}

export interface TeamProps {
  name: string;
  logo: ElementType;
  plan: string;
}

export interface BrandProps {
  name: string;
  logo: string | undefined; // ?
  plan?: string | undefined;
}

export interface TeamSwitcherProps {
  teams: TeamProps[];
}

export interface HeaderProps {
  top?: ReactNode;
  bottom?: ReactNode;
  left?: ReactNode;
  right?: ReactNode;
  user: UserProps;
  auth: AuthSidebarProps;
  nav: NavDropdown;
  mode?: "navbar" | "dashboard";
}

export interface FooterProps {
  top?: ReactNode;
  middle?: ReactNode;
  bottom?: ReactNode;
  nav: NavDropdown;
  mode?: "navbar" | "dashboard";
}

// ============================================================================
// SIDEBAR INTERFACES
// ============================================================================

export interface StatsBoxProps extends Pick<
  NavSubItem,
  "title" | "description" | "icon"
> {
  /** Main display value, already formatted by the caller (currency, percent, etc.). */
  number: string | number;
  /** Direction of change, independent of whether that change is desirable. */
  isActive?: -1 | 0 | 1;
  /** Displayed change, e.g. "+12%", "-$4.20" or 0; direction alone shows an icon. */
  change?: string | number;
  /** Previous value; description supplies its comparison period/context. */
  previous?: string | number;
  /** For costs/returns, increases are negative and decreases are positive. */
  inverse?: boolean;
  url?: NavSubItem["url"];
  /** Optional app-owned action/menu; the component never invents an action. */
  action?: ReactNode;
  className?: string;
}

export interface BadgeIconProps {
  color?: string;
  icon: LucideIcon;
}

// ============================================================================
// DATATABLES INTERFACES
// ============================================================================

export interface DataTableFeatures {
  columnFilteringFeature: TableFeature;
  rowSortingFeature: TableFeature;
  rowPaginationFeature: TableFeature;
  rowSelectionFeature: TableFeature;
  columnVisibilityFeature: TableFeature;
  columnSizingFeature: TableFeature;
  columnResizingFeature: TableFeature;
  columnFacetingFeature: TableFeature;
  filteredRowModel: (table: Table<any, any>) => () => RowModel<any, any>;
  sortedRowModel: (table: Table<any, any>) => () => RowModel<any, any>;
  paginatedRowModel: (table: Table<any, any>) => () => RowModel<any, any>;
  facetedRowModel: (
    table: Table<any, any>,
    columnId: string,
  ) => () => RowModel<any, any>;
  facetedUniqueValues: (
    table: Table<TableFeatures, any>,
    columnId: string,
  ) => () => Map<any, number>;
}

export interface DataTableFilterOption {
  label: string;
  value: string | number | boolean;
  icon?: ComponentType<{ className?: string }>;
}

export type DataTableFilterValue = string | number | boolean;

export interface DataTableFilterAll {
  column: string;
  title?: string;
  options: DataTableFilterOption[];
}

export interface DataTableSearchAll {
  column: string;
  placeholder: string;
}

export interface DataTableFilter {
  id: string;
  title?: string;
  options: DataTableFilterOption[];
  value: DataTableFilterValue[];
  onValueChange: (value: DataTableFilterValue[]) => void;
  getCount?: (value: DataTableFilterValue) => number | undefined;
}

export interface DataTableSearch {
  placeholder: string;
  value: string;
  onValueChange: (value: string) => void;
}

export type DataTableView = "list" | "grid";

export interface DataTableViewToggleProps {
  value?: DataTableView;
  defaultValue?: DataTableView;
  onValueChange?: (value: DataTableView) => void;
  disabled?: boolean;
  className?: string;
  id?: string;
  "aria-label"?: string;
  listLabel?: string;
  gridLabel?: string;
}

export interface DataTableNav {
  name: string;
  description?: string;
}

export interface DataTableBaseProps<TData extends RowData> {
  columns: ColumnDef<DataTableFeatures, TData, any>[];
  data: TData[];
  /** Add padding to the first and last cells of each row. */
  inset?: boolean;
  /** Class name for header, body, loading, and empty rows. */
  rowClassName?: string;
  fluidColumn?: string;
  pageSizeOptions?: number[];
  getRowId?: TableOptions<DataTableFeatures, TData>["getRowId"];
  enableRowSelection?: TableOptions<
    DataTableFeatures,
    TData
  >["enableRowSelection"];
  emptyMessage?: ReactNode;
  onRowClick?: (row: TData) => void;
  onReload?: () => void;
  onDownload?: () => void;
  onCreate?: () => void;
  onImport?: () => void;
  /** Show the column menu and notify the consumer when its trigger is clicked. */
  onToggle?: () => void;
  /** Action button presentation; icon buttons retain accessible labels. */
  feat?: "icon" | "default";
  nav?: DataTableNav;
  labels?: Partial<
    Record<"toggle" | "import" | "export" | "add" | "reload", string>
  >;
  viewToggle?: DataTableViewToggleProps;
  render?: ReactNode;
}

export interface DataTableToolbarProps<TData extends RowData> extends Pick<
  DataTableBaseProps<TData>,
  | "nav"
  | "labels"
  | "viewToggle"
  | "pageSizeOptions"
  | "onImport"
  | "onDownload"
  | "onCreate"
  | "onReload"
  | "onToggle"
  | "feat"
  | "render"
> {
  table: ReactTable<DataTableFeatures, TData>;
  search?: DataTableSearch;
  filters?: ReactNode;
  pageSize: number;
  onPageSizeChange: (pageSize: number) => void;
}

export interface DataTableAllProps<
  TData extends RowData,
> extends DataTableBaseProps<TData> {
  search?: DataTableSearchAll;
  filters?: DataTableFilterAll[];
  initialPageSize?: number;
}

export interface DataTableProps<
  TData extends RowData,
> extends DataTableBaseProps<TData> {
  rowCount: number;
  pagination: PaginationState;
  onPaginationChange: OnChangeFn<PaginationState>;
  search?: DataTableSearch;
  filters?: DataTableFilter[];
  sorting?: SortingState;
  onSortingChange?: OnChangeFn<SortingState>;
  columnFilters?: ColumnFiltersState;
  onColumnFiltersChange?: OnChangeFn<ColumnFiltersState>;
  loading?: boolean;
  loadingMessage?: ReactNode;
}

export interface DataTableColumnHeaderProps<
  TData extends RowData,
  TValue = unknown,
> extends React.HTMLAttributes<HTMLDivElement> {
  column: Column<DataTableFeatures, TData, TValue>;
  title: string;
}

export interface DataTableSortButtonProps<
  TData extends RowData,
  TValue = unknown,
> extends DataTableColumnHeaderProps<TData, TValue> {}

export interface DataTablePaginationAllProps<TData extends RowData> {
  table: ReactTable<DataTableFeatures, TData>;
  onPageChangeStart?: () => void;
}

export interface DataTablePaginationProps<
  TData extends RowData,
> extends DataTablePaginationAllProps<TData> {}

export interface DataTableViewOptionsProps<TData extends RowData> {
  table: ReactTable<DataTableFeatures, TData>;
  label?: string;
  feat?: "icon" | "default";
  onToggle?: () => void;
}

export interface DataTableFacetedFilterAllProps<
  TData extends RowData,
  TValue = unknown,
> {
  column?: Column<DataTableFeatures, TData, TValue>;
  title?: string;
  options: DataTableFilterOption[];
}

export interface DataTableFacetedFilterProps {
  title?: string;
  options: DataTableFilterOption[];
  value: DataTableFilterValue[];
  onValueChange: (value: DataTableFilterValue[]) => void;
  getCount?: (value: DataTableFilterValue) => number | undefined;
}

// ============================================================================
// TANSTACK QUERY
// ============================================================================

// export type CallerMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE"

// export type CallerToastConfig =
//   | boolean
//   | {
//       loading?: string
//       success?: string
//       error?: string
//     }

// export interface CallerOptions<TData = unknown> {
//   url: string
//   method?: CallerMethod
//   data?: TData
//   params?: Record<string, unknown>
//   headers?: Record<string, string>
//   timeout?: number
//   toast?: CallerToastConfig
//   withCredentials?: boolean
// }

// export interface CallerExtraOptions {
//   auth?: boolean
//   baseURL?: string | null
//   unwrapData?: boolean
// }

// export type CallerConfig<TData = unknown> = CallerOptions<TData> & CallerExtraOptions

// export type CallerRequestOptions<TData = unknown> = Omit<
//   CallerOptions<TData>,
//   "method" | "url"
// >

// export type CallerRequestConfig<TData = unknown> =
//   CallerRequestOptions<TData> & CallerExtraOptions

// export interface ApiErrorPayload {
//   message?: unknown
//   error?: unknown
//   errors?: unknown
// }

// export interface EndpointFetchArgs {
//   url: string
//   baseUrl?: string | null
//   method?: CallerMethod
//   body?: unknown
//   data?: unknown
//   params?: Record<string, unknown>
//   headers?: HeadersInit
//   timeout?: number
// }

// export interface EndpointFetchBaseQueryError {
//   status: number | "FETCH_ERROR"
//   data?: unknown
//   error?: string
// }

// export interface EndpointQueryMeta {
//   response?: {
//     status: number
//   }
// }

// export interface EndpointQueryReturnValue<TResult, TError> {
//   data?: TResult
//   error?: TError
//   meta?: EndpointQueryMeta
// }

// export interface EndpointBaseQueryApi {
//   signal?: AbortSignal
// }

// export interface EndpointBaseQueryExtraOptions {
//   endpointType?: "query" | "mutation"
// }

// export type EndpointBaseQueryFn<TArgs, TResult, TError> = (
//   args: TArgs,
//   api: EndpointBaseQueryApi,
//   extraOptions?: EndpointBaseQueryExtraOptions
// ) => Promise<EndpointQueryReturnValue<TResult, TError>>

// export type EndpointQueryArg<TArg> = {
//   bivarianceHack: (arg: TArg) => string | EndpointFetchArgs
// }["bivarianceHack"]

// export type EndpointQueryFn<TResult, TArg> = (
//   arg: TArg,
//   api: EndpointBaseQueryApi,
//   extraOptions: EndpointBaseQueryExtraOptions | undefined,
//   baseQuery: EndpointBaseQueryFn<
//     string | EndpointFetchArgs,
//     unknown,
//     EndpointFetchBaseQueryError
//   >
// ) => Promise<EndpointQueryReturnValue<TResult, EndpointFetchBaseQueryError>>

// export interface EndpointDefinition<
//   TResult = unknown,
//   TArg = unknown,
//   TType extends "query" | "mutation" = "query",
// > {
//   type: TType
//   query?: EndpointQueryArg<TArg>
//   queryFn?: EndpointQueryFn<TResult, TArg>
//   transformResponse?: (raw: unknown) => TResult
//   transformErrorResponse?: (raw: unknown) => unknown
//   providesTags?: unknown
//   invalidatesTags?: unknown
// }

// export type EndpointFunctions<TEndpoints extends Record<string, unknown>> = {
//   [K in keyof TEndpoints]: TEndpoints[K] extends EndpointDefinition<
//     infer TResult,
//     infer TArg,
//     "query" | "mutation"
//   >
//     ? undefined extends TArg
//       ? (
//           arg?: TArg,
//           api?: EndpointBaseQueryApi
//         ) => Promise<
//           EndpointQueryReturnValue<TResult, EndpointFetchBaseQueryError>
//         >
//       : (
//           arg: TArg,
//           api?: EndpointBaseQueryApi
//         ) => Promise<
//           EndpointQueryReturnValue<TResult, EndpointFetchBaseQueryError>
//         >
//     : never
// }

// export interface EndpointHookOptions {
//   skip?: boolean
// }

// export interface EndpointHookResult<TResult, TArg> {
//   data: TResult | null
//   error: EndpointFetchBaseQueryError | null
//   loading: boolean
//   result: EndpointQueryReturnValue<TResult, EndpointFetchBaseQueryError> | null
//   meta?: EndpointQueryMeta
//   refresh: (
//     arg?: TArg
//   ) => Promise<EndpointQueryReturnValue<TResult, EndpointFetchBaseQueryError>>
// }

// export type EndpointHookFunctions<TEndpoints extends Record<string, unknown>> = {
//   [K in keyof TEndpoints]: TEndpoints[K] extends EndpointDefinition<
//     infer TResult,
//     infer TArg,
//     "query" | "mutation"
//   >
//     ? undefined extends TArg
//       ? (
//           arg?: TArg,
//           options?: EndpointHookOptions
//         ) => EndpointHookResult<TResult, TArg>
//       : (
//           arg: TArg,
//           options?: EndpointHookOptions
//         ) => EndpointHookResult<TResult, TArg>
//     : never
// }

// export interface EndpointBuilder {
//   query<TResult, TArg>(
//     definition: Omit<EndpointDefinition<TResult, TArg, "query">, "type">
//   ): EndpointDefinition<TResult, TArg, "query">
//   mutation<TResult, TArg>(
//     definition: Omit<EndpointDefinition<TResult, TArg, "mutation">, "type">
//   ): EndpointDefinition<TResult, TArg, "mutation">
// }

// export interface CreateEndpointConfig<TEndpoints extends Record<string, unknown>> {
//   baseQuery: EndpointBaseQueryFn<
//     string | EndpointFetchArgs,
//     unknown,
//     EndpointFetchBaseQueryError
//   >
//   reducerPath?: string
//   tagTypes?: string[]
//   endpoints: (builder: EndpointBuilder) => TEndpoints
// }

// export interface EndpointFetchBaseQueryConfig {
//   baseUrl?: string
//   prepareHeaders?: (headers: Headers) => Promise<Headers> | Headers
// }

// export interface EndpointApiResponseEnvelope<TData = unknown> {
//   data?: TData
//   message?: string
// }

// HTTP transport and query contracts

export type ResponseType =
  BetterFetchResponseType | "array-buffer" | "stream" | "content-type";

/** @deprecated Use ResponseType. */
export type CallerResponseType = ResponseType;

export interface TransportOptions<
  Body = unknown,
  Query = Record<string, unknown>,
>
  extends
    Omit<RequestInit, "body">,
    Pick<
      BetterFetchOption<Body>,
      "body" | "customFetchImpl" | "duplex" | "timeout"
    > {
  url: string | URL;
  baseURL?: string | null;
  query?: Query;
  maxResponseBytes?: number;
  next?: { revalidate?: number | false; tags?: string[] };
  priority?: "high" | "low" | "auto";
}

/** Options for the public caller. */
export interface CallerOptions<
  Body = unknown,
  Query = Record<string, unknown>,
> extends TransportOptions<Body, Query> {}

export type FetcherResponseHandler<TData> = (
  response: Response,
) => TData | Promise<TData>;

export interface FetcherToastOptions<TData> {
  success?: string | ((data: TData) => string);
  error?: string | ((error: FetcherError) => string);
}

export interface FetcherErrorOptions extends ErrorOptions {
  status?: number;
  code?: string;
  details?: unknown;
}

export interface FetcherRequestOptions<
  TBody = unknown,
  TParams = Record<string, unknown>,
  TData = unknown,
> extends Omit<CallerOptions<TBody, TParams>, "url"> {
  url: string;
  auth?: boolean;
  unwrapData?: boolean;
  schema?: FetcherSchema<TData>;
  toast?: boolean | FetcherToastOptions<TData>;
  onSuccess?: (data: TData) => void | Promise<void>;
  onError?: (error: FetcherError) => void | Promise<void>;
  responseType?: ResponseType;
  responseHandler?: FetcherResponseHandler<TData>;
}

export type FetcherQueryHookOptions<
  TData,
  TError = FetcherError,
  TSelected = TData,
  TQueryKey extends QueryKey = QueryKey,
> = Omit<
  UseQueryOptions<TData, TError, TSelected, TQueryKey>,
  "queryKey" | "queryFn"
>;

export type FetcherMutationHookOptions<
  TData,
  TVariables = void,
  TError = FetcherError,
  TContext = unknown,
> = Omit<UseMutationOptions<TData, TError, TVariables, TContext>, "mutationFn">;

export interface FetcherQueryOptions<
  TData,
  TError = FetcherError,
  TSelected = TData,
  TQueryKey extends QueryKey = QueryKey,
  TBody = unknown,
  TParams = Record<string, unknown>,
>
  extends
    FetcherRequestOptions<TBody, TParams, TData>,
    Pick<UseQueryOptions<TData, TError, TSelected, TQueryKey>, "queryKey"> {
  queryOptions?: FetcherQueryHookOptions<TData, TError, TSelected, TQueryKey>;
}

export interface FetcherMutationOptions<
  TData,
  TVariables = void,
  TError = FetcherError,
  TContext = unknown,
  TBody = unknown,
  TParams = Record<string, unknown>,
> extends FetcherRequestOptions<TBody, TParams, TData> {
  mutationOptions?: FetcherMutationHookOptions<
    TData,
    TVariables,
    TError,
    TContext
  >;
  mapVariables?: (
    variables: TVariables,
    request: FetcherRequestOptions<TBody, TParams, TData>,
  ) => FetcherRequestOptions<TBody, TParams, TData>;
}

export interface FetcherQueryDefinition<
  TData,
  TArg,
  TError = FetcherError,
  TSelected = TData,
  TQueryKey extends QueryKey = QueryKey,
  TBody = unknown,
  TParams = Record<string, unknown>,
> {
  queryKey: TQueryKey | ((arg: TArg) => TQueryKey);
  query:
    | FetcherRequestOptions<TBody, TParams, TData>
    | ((arg: TArg) => FetcherRequestOptions<TBody, TParams, TData>);
  queryOptions?:
    | FetcherQueryHookOptions<TData, TError, TSelected, TQueryKey>
    | ((
        arg: TArg,
      ) => FetcherQueryHookOptions<TData, TError, TSelected, TQueryKey>);
}

export interface FetcherMutationDefinition<
  TData,
  TVariables,
  TError = FetcherError,
  TContext = unknown,
  TBody = unknown,
  TParams = Record<string, unknown>,
> {
  query:
    | FetcherRequestOptions<TBody, TParams, TData>
    | ((variables: TVariables) => FetcherRequestOptions<TBody, TParams, TData>);
  mutationOptions?: FetcherMutationHookOptions<
    TData,
    TVariables,
    TError,
    TContext
  >;
  invalidates?:
    | readonly QueryKey[]
    | ((data: TData, variables: TVariables) => readonly QueryKey[]);
}

export interface FetcherMutationPromise<TData> {
  unwrap: () => ReturnType<UseMutationResult<TData>["mutateAsync"]>;
}

export type FetcherMutationTrigger<TData, TVariables> = (
  variables: TVariables,
) => FetcherMutationPromise<TData>;

export type FetcherMutationResult<TData, TError, TVariables, TContext> =
  UseMutationResult<TData, TError, TVariables, TContext> & {
    isLoading: boolean;
    isUninitialized: boolean;
  };

export type FetcherMutationTuple<TData, TError, TVariables, TContext> =
  readonly [
    FetcherMutationTrigger<TData, TVariables>,
    FetcherMutationResult<TData, TError, TVariables, TContext>,
  ];

export type FetcherSchema<TData> =
  | StandardSchemaV1<unknown, TData>
  | { parseAsync(input: unknown): Promise<TData> };

export interface FetcherNotification {
  type: "success" | "error";
  description: string;
}

export interface FetcherConfiguration {
  client?: typeof transport;
  defaults?: Omit<CallerOptions, "url" | "body" | "query">;
  /** App-owned refresh coordination. No retry or SSO configuration is implicit. */
  withAuthRetry?: <T>(
    request: () => Promise<T>,
    getStatus: (error: unknown) => number | undefined,
    enabled: boolean,
  ) => Promise<T>;
  isAuthRequest?: (request: { url: string; method: string }) => boolean;
  /** Defaults to Primitive's custom toast manager. Pass a no-op to disable notifications. */
  notify?: (notification: FetcherNotification) => void;
}
