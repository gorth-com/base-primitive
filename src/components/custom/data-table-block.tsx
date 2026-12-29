"use client";

import { createContext, useContext, Fragment, useId, type ComponentProps, type ReactNode } from "react";
import { flexRender, type RowData, type Row } from "@tanstack/react-table";
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Ellipsis,
  EllipsisVertical,
  GripVertical,
  Pencil,
  Plus,
  RotateCw,
  Download,
} from "lucide-react";
import { cn } from "cn";
import type { DataTableFeatures, DataTablePaginationProps } from "@/utils/interface";
import { Button } from "./button";
import { Card, CardFooter } from "./card";
import { Checkbox } from "./checkbox";
import { ToggleGroup, ToggleGroupItem } from "./toggle-group";
import type { DataTableFilter } from "@/utils/interface";
import {
  DataTableLoading,
  DataTableFacetedFilter as FacetedFilter,
  DataTableSearchInput as SearchInput,
} from "./data-table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuTrigger,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuPortal,
} from "./dropdown";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
} from "./pagination";
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "./select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./table";

import { DataTableViewOptions as ViewOptions, DataTablePagination as OriginalPagination } from "./data-table";
import type { DataTableViewOptionsProps, DataTableProps } from "@/utils/interface";
export {
  dataTableFeatures,
  DataTableColumnHeader,
  DataTableSortButton,
  DataTableViewToggle,
} from "./data-table";

export type TableVariant = "default" | "padded" | "separate" | "plain" | "joined";
export type HeaderVariant =
  "original" | "default" | "faceted" | "users" | "products" | "roles" | "dashboard" | "crypto";
export type HeadVariant = "default" | "muted" | "uppercase" | "sticky" | "bordered";
export type PaginationVariant = "classic" | "numbered" | "extended" | "compact" | "minimal" | "full";
export type FooterVariant =
  "default" | "original" | "classic" | "extended" | "numbered" | "summary" | "range" | "minimal" | "centered";
export type RowActionVariant = "horizontal" | "vertical" | "submenu" | "direct" | "trigger";

type TableProps<T extends RowData> = Pick<DataTablePaginationProps<T>, "table">;

export { DataTableLoading };

export function DataTableSearchInput({
  column,
  ...props
}: ComponentProps<typeof SearchInput> & { column?: string }) {
  const { table } = useDataTable();
  const target = column
    ? table.getColumn(column)
    : table.getAllLeafColumns().find((item) => item.getCanFilter());
  return (
    <SearchInput
      aria-label="Search"
      placeholder="Search..."
      {...(props.onChange || props.value !== undefined || props.defaultValue !== undefined
        ? {}
        : {
            value: String(target?.getFilterValue() ?? ""),
            onChange: (event: React.ChangeEvent<HTMLInputElement>) => {
              target?.setFilterValue(event.target.value);
              table.setPageIndex(0);
            },
          })}
      {...props}
    />
  );
}

export function DataTableFacetedFilter(
  props: ComponentProps<typeof FacetedFilter> | { column: string; title?: string },
) {
  const { table } = useDataTable();
  const column = "column" in props ? table.getColumn(props.column) : undefined;
  const facets = column?.getFacetedUniqueValues();
  const value = column?.getFilterValue();
  return "column" in props ? (
    <FacetedFilter
      title={props.title ?? props.column}
      options={Array.from(facets?.keys() ?? [], (item) => ({ value: item, label: String(item) }))}
      value={Array.isArray(value) ? value : []}
      getCount={(item) => facets?.get(item)}
      onValueChange={(next) => {
        column?.setFilterValue(next.length ? next : undefined);
        table.setPageIndex(0);
      }}
    />
  ) : (
    <FacetedFilter {...props} />
  );
}
export type FilterVariant = "text" | "select" | "faceted" | "toggle";
export function DataTableFilterControl({
  variant,
  filter,
}: {
  variant: FilterVariant;
  filter: DataTableFilter;
}) {
  const { id, title = id, options, value, onValueChange } = filter;
  const items = [
    { value: "", label: "All " + title },
    ...options.map((option) => ({ value: String(option.value), label: option.label })),
  ];
  function select(next: string | null) {
    const option = options.find((item) => String(item.value) === next);
    onValueChange(option ? [option.value] : []);
  }
  const selected = String(value[0] ?? "");
  return variant === "text" ? (
    <DataTableSearchInput
      aria-label={title}
      placeholder={title}
      value={selected}
      onChange={(event) => onValueChange(event.target.value ? [event.target.value] : [])}
    />
  ) : variant === "faceted" ? (
    <DataTableFacetedFilter {...filter} title={title} />
  ) : variant === "toggle" ? (
    <ToggleGroup
      aria-label={title}
      variant="outline"
      className="flex-wrap"
      value={[selected]}
      onValueChange={(values) => select(values[0] ?? null)}
    >
      {items.map((item) => (
        <ToggleGroupItem key={item.value} value={item.value}>
          {item.value ? item.label : "All"}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  ) : (
    <Select items={items} value={selected} onValueChange={select}>
      <SelectTrigger aria-label={title}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectGroup>
          {items.map((item) => (
            <SelectItem key={item.value} value={item.value}>
              {item.label}
            </SelectItem>
          ))}
        </SelectGroup>
      </SelectContent>
    </Select>
  );
}

const BlockContext = createContext<DataTableBlockProps<RowData> | null>(null);

function useDataTable() {
  const context = useContext(BlockContext);
  if (!context) throw new Error("Data table components require DataTableBlock.");
  return context;
}

export function DataTableHeader({
  variant = "default",
  className,
  ...props
}: ComponentProps<"div"> & { variant?: HeaderVariant }) {
  return (
    <div
      data-slot="data-table-header"
      data-header={variant}
      className={cn(
        "flex min-w-0 flex-wrap items-center gap-2",
        variant === "original" && "px-6 py-4",
        className,
      )}
      {...props}
    />
  );
}

export function DataTableHeading({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="data-table-heading"
      className={cn("flex h-9 min-w-0 max-w-full flex-col justify-center gap-1", className)}
      {...props}
    />
  );
}

export function DataTableTitle({ className, ...props }: ComponentProps<"h2">) {
  return (
    <h2
      data-slot="data-table-title"
      className={cn("truncate font-heading text-base font-medium leading-none", className)}
      {...props}
    />
  );
}

export function DataTableDescription({ className, ...props }: ComponentProps<"p">) {
  return (
    <p
      data-slot="data-table-description"
      className={cn("truncate text-sm leading-4 text-muted-foreground", className)}
      {...props}
    />
  );
}

export function DataTableActions({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="data-table-actions"
      className={cn("ms-auto flex min-w-0 flex-wrap items-center gap-2", className)}
      {...props}
    />
  );
}

export function DataTableViewOptions(props: Omit<DataTableViewOptionsProps<RowData>, "table">) {
  const { table } = useDataTable();
  return <ViewOptions {...props} table={table} />;
}

export function DataTableReload({ children, ...props }: ComponentProps<typeof Button>) {
  const { loading } = useDataTable();
  return (
    <Button
      type="button"
      variant="outline"
      size={children ? "default" : "icon"}
      disabled={loading}
      aria-label="Reload"
      {...props}
    >
      <RotateCw aria-hidden="true" />
      {children}
    </Button>
  );
}

export function DataTableCreate({ children, ...props }: ComponentProps<typeof Button>) {
  return (
    <Button
      type="button"
      size={children ? "default" : "icon"}
      aria-label={children ? undefined : "Create"}
      {...props}
    >
      <Plus aria-hidden="true" />
      {children}
    </Button>
  );
}

export function DataTableExport({ children, ...props }: ComponentProps<typeof Button>) {
  return (
    <Button
      type="button"
      variant="outline"
      size={children ? "default" : "icon"}
      aria-label="Export"
      {...props}
    >
      <Download aria-hidden="true" />
      {children}
    </Button>
  );
}

export function DataTableRowActions({
  variant = "horizontal",
  label = "Row actions",
  onClick,
  children,
  submenu,
  submenuLabel = "Labels",
}: {
  variant?: RowActionVariant;
  label?: string;
  onClick?: () => void;
  children?: ReactNode;
  submenu?: ReactNode;
  submenuLabel?: string;
}) {
  return variant === "trigger" ? (
    <Button variant="link" onClick={onClick}>
      {children ?? label}
    </Button>
  ) : variant === "direct" ? (
    <Button variant="ghost" size="icon" aria-label={label} onClick={onClick}>
      <Pencil />
    </Button>
  ) : (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="ghost" size="icon" aria-label={label} />}>
        {variant === "vertical" ? <EllipsisVertical /> : <Ellipsis />}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuGroup>
          {children}
          {variant === "submenu" && submenu ? (
            <DropdownMenuSub>
              <DropdownMenuSubTrigger>{submenuLabel}</DropdownMenuSubTrigger>
              <DropdownMenuPortal>
                <DropdownMenuSubContent>
                  <DropdownMenuGroup>{submenu}</DropdownMenuGroup>
                </DropdownMenuSubContent>
              </DropdownMenuPortal>
            </DropdownMenuSub>
          ) : null}
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function DataTablePagination({ variant = "numbered" }: { variant?: PaginationVariant | "original" }) {
  const { table } = useDataTable();
  const page = table.state.pagination.pageIndex + 1;
  const count = Math.max(1, table.getPageCount());
  const edges = variant === "extended" || variant === "classic";
  const text = variant === "numbered" || variant === "extended" || variant === "full";
  const windowSize = variant === "compact" ? 5 : 3;
  const start = Math.max(1, Math.min(page - Math.floor(windowSize / 2), count - windowSize + 1));
  const pages =
    variant === "classic" || variant === "minimal"
      ? []
      : variant === "full"
        ? table.getPageOptions().map((index) => index + 1)
        : Array.from({ length: Math.min(windowSize, count) }, (_, index) => start + index);
  return variant === "original" ? (
    <OriginalPagination table={table} />
  ) : (
    <Pagination className="mx-0 w-auto" aria-label="Table pages">
      <PaginationContent className="flex-wrap justify-center">
        {variant === "minimal" ? (
          <PaginationItem>
            Page {page} of {count}
          </PaginationItem>
        ) : null}
        {edges ? (
          <PaginationItem>
            <PaginationLink aria-label="First page" disabled={page <= 1} onClick={() => table.firstPage()}>
              <ChevronsLeft />
            </PaginationLink>
          </PaginationItem>
        ) : null}
        <PaginationItem>
          <PaginationLink
            variant={text ? "ghost" : "outline"}
            size={text ? "default" : "icon"}
            aria-label="Previous page"
            disabled={!table.getCanPreviousPage()}
            onClick={() => table.previousPage()}
          >
            <ChevronLeft data-icon="inline-start" />
            {text ? "Previous" : null}
          </PaginationLink>
        </PaginationItem>
        {pages.map((number) => (
          <Fragment key={number}>
            {text && number === pages[0] && number > 1 ? (
              <PaginationItem>
                <PaginationEllipsis />
              </PaginationItem>
            ) : null}
            <PaginationItem>
              <PaginationLink
                aria-label={"Page " + number}
                variant={page === number ? "outline" : "ghost"}
                isActive={page === number}
                onClick={() => table.setPageIndex(number - 1)}
              >
                {number}
              </PaginationLink>
            </PaginationItem>
            {text && number === pages.at(-1) && number < count ? (
              <PaginationItem>
                <PaginationEllipsis />
              </PaginationItem>
            ) : null}
          </Fragment>
        ))}
        <PaginationItem>
          <PaginationLink
            variant={text ? "ghost" : "outline"}
            size={text ? "default" : "icon"}
            aria-label="Next page"
            disabled={!table.getCanNextPage()}
            onClick={() => table.nextPage()}
          >
            {text ? "Next" : null}
            <ChevronRight data-icon="inline-end" />
          </PaginationLink>
        </PaginationItem>
        {edges ? (
          <PaginationItem>
            <PaginationLink aria-label="Last page" disabled={page >= count} onClick={() => table.lastPage()}>
              <ChevronsRight />
            </PaginationLink>
          </PaginationItem>
        ) : null}
      </PaginationContent>
    </Pagination>
  );
}

const FooterContext = createContext<FooterVariant>("default");

export function DataTableFooter({
  variant = "default",
  children,
  className,
  ...props
}: ComponentProps<"div"> & { variant?: FooterVariant }) {
  return (
    <FooterContext.Provider value={variant}>
      {variant === "original" ? (
        <CardFooter className={cn("block py-6", className)} {...props}>
          {children}
        </CardFooter>
      ) : (
        <div
          data-footer={variant}
          className={cn("flex flex-wrap items-center justify-between gap-3 text-sm", className)}
          {...props}
        >
          {children}
        </div>
      )}
    </FooterContext.Provider>
  );
}

export function DataTableSelection({ noun }: { noun?: string }) {
  const { table } = useDataTable();
  const variant = useContext(FooterContext);
  const { pageIndex, pageSize } = table.state.pagination;
  const count = table.getRowCount();
  const start = count ? pageIndex * pageSize + 1 : 0;
  const end = Math.min(count, (pageIndex + 1) * pageSize);
  const selected = Object.keys(table.state.rowSelection).length;

  return (
    <span className="text-muted-foreground" aria-live="polite">
      {variant === "summary" ? (
        <>
          Viewing {table.getRowModel().rows.length} out of {count} {noun}
        </>
      ) : variant === "centered" ? (
        <>
          Showing {start} to {end} of {count} {noun}
        </>
      ) : variant === "range" || variant === "minimal" ? (
        <>
          {noun === "activities" ? "Showing " : null}
          {start}
          {variant === "range" && noun !== "activities" ? " – " : "–"}
          {end} of {count} {noun}
          {variant === "range" && noun !== "activities" && selected ? " · " + selected + " selected" : null}
        </>
      ) : (
        <>
          {selected} of {count} row(s) selected.
        </>
      )}
    </span>
  );
}

export function DataTablePageInfo() {
  const { table } = useDataTable();
  return (
    <span>
      Page {table.state.pagination.pageIndex + 1} of {Math.max(1, table.getPageCount())}
    </span>
  );
}

export function DataTablePageSize({
  options = [10, 20, 30, 40, 50],
  label = "Rows per page",
  children,
}: {
  options?: readonly number[];
  label?: ReactNode;
  children?: ReactNode;
}) {
  const { table } = useDataTable();
  const variant = useContext(FooterContext);
  const { pageSize } = table.state.pagination;
  const sizes = options.map((value) => ({ value, label: String(value) }));
  return (
    <div
      className={cn(
        "flex flex-wrap items-center gap-3",
        variant === "centered" && "order-last",
        variant === "minimal" && "mr-auto",
      )}
    >
      {label}
      <Select
        items={sizes}
        value={pageSize}
        onValueChange={(size) => {
          if (size) {
            table.setPageSize(size);
            table.setPageIndex(0);
          }
        }}
      >
        <SelectTrigger aria-label="Rows per page">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            {sizes.map((item) => (
              <SelectItem key={item.value} value={item.value}>
                {item.label}
              </SelectItem>
            ))}
          </SelectGroup>
        </SelectContent>
      </Select>

      {children}
    </div>
  );
}

export interface DataTableBlockProps<T extends RowData> extends TableProps<T> {
  variant?: TableVariant;
  density?: "default" | "compact";
  tableClassName?: string;
  groupLabel?: (name: string, count: number) => ReactNode;
  rowClassName?: string;
  inset?: boolean;
  onRowClick?: DataTableProps<T>["onRowClick"];
  loadingMessage?: ReactNode;
  fluidColumn?: string;
  children: ReactNode;
  selection?: "none" | "checkbox" | "drag";
  groupBy?: (row: T) => string;
  drag?: "row" | "kanban";
  onReorder?: (source: T, target: T) => void;
  loading?: boolean;
  emptyMessage?: ReactNode;
  label?: string;
}

function SortableRow<T extends RowData>({
  row,
  children,
  kanban,
  rowClassName,
  onRowClick,
}: Pick<DataTableBlockProps<T>, "rowClassName" | "onRowClick"> & {
  row: Row<DataTableFeatures, T>;
  children: ReactNode;
  kanban: boolean;
}) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } =
    useSortable({ id: row.id });
  return (
    <TableRow
      ref={setNodeRef}
      data-state={row.getIsSelected() ? "selected" : undefined}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      onClick={() => onRowClick?.(row.original)}
      className={cn(rowClassName, isDragging && "relative z-10 bg-card shadow-md")}
    >
      <TableCell>
        <Button
          ref={setActivatorNodeRef}
          variant="ghost"
          size="icon"
          className="cursor-grab touch-none"
          {...attributes}
          {...listeners}
          aria-label={(kanban ? "Move task " : "Move row ") + row.id}
        >
          <GripVertical />
        </Button>
      </TableCell>
      {children}
    </TableRow>
  );
}

function Cells<T extends RowData>({
  row,
  selectable,
}: {
  row: Row<DataTableFeatures, T>;
  selectable: boolean;
}) {
  return (
    <>
      {selectable ? (
        <TableCell>
          <Checkbox
            aria-label={"Select " + row.id}
            checked={row.getIsSelected()}
            disabled={!row.getCanSelect()}
            onCheckedChange={(value) => row.toggleSelected(value)}
          />
        </TableCell>
      ) : null}
      {row.getVisibleCells().map((cell) => (
        <TableCell key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</TableCell>
      ))}
    </>
  );
}

type ContentOptions = Pick<
  DataTableBlockProps<RowData>,
  "density" | "inset" | "rowClassName" | "fluidColumn" | "selection" | "drag" | "label" | "tableClassName"
>;
const ContentContext = createContext<{
  rowClass: string;
  selectable: boolean;
  draggable: boolean;
  fluidColumn?: string;
  drag?: ContentOptions["drag"];
  groups: Map<string | null, Row<DataTableFeatures, RowData>[]>;
} | null>(null);

function useContent() {
  const context = useContext(ContentContext);
  if (!context) throw new Error("DataTableHead and DataTableBody require DataTableContent.");
  return context;
}

export function DataTableHead({ variant: header = "default" }: { variant?: HeadVariant }) {
  const { table } = useDataTable();
  const { rowClass: rowClassName, fluidColumn, selectable, draggable } = useContent();
  const fixed = !!fluidColumn;
  const sticky = header === "sticky";
  return (
    <TableHeader
      data-head={header}
      className={cn(
        header === "muted" && "bg-muted/15",
        header === "uppercase" &&
          "bg-muted/50 [&_th]:text-muted-foreground [&_th]:font-mono [&_th]:font-normal [&_th]:uppercase",
        sticky && "sticky top-0 z-10 bg-background",
      )}
    >
      {table.getHeaderGroups().map((group) => (
        <TableRow key={group.id} className={rowClassName}>
          {draggable ? (
            <TableHead className="w-12">
              <span className="sr-only">Reorder</span>
            </TableHead>
          ) : null}
          {selectable ? (
            <TableHead className="w-10">
              <Checkbox
                aria-label="Select page"
                checked={table.getIsAllPageRowsSelected()}
                indeterminate={!table.getIsAllPageRowsSelected() && table.getIsSomePageRowsSelected()}
                onCheckedChange={(value) => table.toggleAllPageRowsSelected(value)}
              />
            </TableHead>
          ) : null}
          {group.headers.map((item) => (
            <TableHead
              style={fixed && item.column.id !== fluidColumn ? { width: item.getSize() } : undefined}
              key={item.id}
              colSpan={item.colSpan}
            >
              {item.isPlaceholder ? null : flexRender(item.column.columnDef.header, item.getContext())}
            </TableHead>
          ))}
        </TableRow>
      ))}
    </TableHeader>
  );
}

function ReorderContext<T extends RowData>({
  enabled,
  ordered,
  onReorder,
  children,
}: {
  enabled: boolean;
  ordered: Row<DataTableFeatures, T>[];
  children: ReactNode;
  onReorder?: DataTableBlockProps<T>["onReorder"];
}) {
  const id = useId();
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  return enabled ? (
    <DndContext
      id={id}
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={({ active, over }) => {
        if (!over || active.id === over.id) return;
        const from = ordered.find((row) => row.id === active.id);
        const to = ordered.find((row) => row.id === over.id);
        if (from && to) onReorder?.(from.original, to.original);
      }}
    >
      <SortableContext items={ordered.map((row) => row.id)} strategy={verticalListSortingStrategy}>
        {children}
      </SortableContext>
    </DndContext>
  ) : (
    children
  );
}

export function DataTableContent({ children, ...options }: ContentOptions & { children: ReactNode }) {
  const block = useDataTable();
  const {
    table,
    variant = "default",
    density,
    tableClassName,
    selection = "none",
    groupBy,
    drag,
    onReorder,
    label,
    inset,
    rowClassName,
    fluidColumn,
  } = { ...block, ...options };
  const rowClass = cn(
    density === "compact" ? "h-9" : "h-14",
    inset && "[&>:first-child]:pl-6 [&>:last-child]:pr-6",
    rowClassName,
  );
  const selectable = selection !== "none";
  const draggable = !!onReorder && (!!drag || selection === "drag");
  const rows = table.getRowModel().rows;
  const groups = Map.groupBy(rows, (row) => groupBy?.(row.original) ?? null);
  const ordered = Array.from(groups.values()).flat();

  return (
    <ContentContext.Provider value={{ groups, rowClass, selectable, draggable, fluidColumn, drag }}>
      <div
        className={cn(
          "min-w-0 [contain:inline-size]",
          (variant === "default" || variant === "joined") && "divider-t",
          (variant === "separate" || variant === "padded") &&
            "relative isolate overflow-hidden rounded-lg bg-card after:pointer-events-none after:absolute after:inset-0 after:z-20 after:rounded-[inherit] after:inset-ring after:inset-ring-border",
          "[&>[data-slot=table-container]]:table-scrollbar",
          "[&>[data-slot=table-container]:has(thead[data-head=sticky])]:max-h-[65svh]",
        )}
      >
        <ReorderContext enabled={draggable} ordered={ordered} onReorder={onReorder}>
          <Table
            aria-label={label}
            className={cn(
              "[&:has(>thead[data-head=bordered])>*>tr>*:not(:last-child)]:divider-e",
              "[&_tr>*]:h-[inherit] [&_tr>*]:p-2.5",
              // Compact rows and controls already use the available row height.
              density === "compact" ? "[&_tr>*]:py-0" : "[&_tr>*:has(>div,>.flex-col,button,input)]:py-0",
              fluidColumn && "table-fixed",
              tableClassName,
            )}
          >
            {children}
          </Table>
        </ReorderContext>
      </div>
    </ContentContext.Provider>
  );
}

export function DataTableBody() {
  const { table, onRowClick, groupLabel, loading, loadingMessage, emptyMessage } = useDataTable();
  const { groups, rowClass, selectable, draggable, drag } = useContent();
  const rows = table.getRowModel().rows;
  const cols = table.getVisibleLeafColumns().length + Number(selectable) + Number(draggable);
  return (
    <TableBody>
      {loading && loadingMessage !== undefined ? (
        <TableRow className={rowClass}>
          <TableCell colSpan={cols}>{loadingMessage}</TableCell>
        </TableRow>
      ) : loading ? (
        <DataTableLoading
          rowClassName={rowClass}
          rowCount={rows.length || table.state.pagination.pageSize}
          columnCount={cols}
        />
      ) : !rows.length ? (
        <TableRow className={rowClass}>
          <TableCell colSpan={cols} className="text-center">
            {emptyMessage ?? "No results."}
          </TableCell>
        </TableRow>
      ) : (
        Array.from(groups, ([name, members]) => (
          <Fragment key={name}>
            {name !== null ? (
              <TableRow className={cn("bg-muted", rowClass)}>
                <TableHead colSpan={cols}>
                  {groupLabel ? (
                    groupLabel(name, members.length)
                  ) : (
                    <>
                      {name} ({members.length})
                    </>
                  )}
                </TableHead>
              </TableRow>
            ) : null}
            {members.map((row) =>
              draggable ? (
                <SortableRow
                  rowClassName={rowClass}
                  onRowClick={onRowClick}
                  key={row.id}
                  row={row}
                  kanban={drag === "kanban"}
                >
                  <Cells row={row} selectable={selectable} />
                </SortableRow>
              ) : (
                <TableRow
                  className={rowClass}
                  onClick={() => onRowClick?.(row.original)}
                  key={row.id}
                  data-state={row.getIsSelected() ? "selected" : undefined}
                >
                  <Cells row={row} selectable={selectable} />
                </TableRow>
              ),
            )}
          </Fragment>
        ))
      )}
    </TableBody>
  );
}

function BlockContent<T extends RowData>(props: DataTableBlockProps<T>) {
  const { variant = "default" } = props;
  return (
    <div
      className={cn(
        "flex min-w-0 flex-col",
        variant === "joined" && "overflow-hidden rounded-xl bg-background ring-1 ring-border",
        variant === "default" || variant === "joined"
          ? "[&>[data-header]:not([data-header=original])]:p-4 [&>[data-footer]]:p-4 [&>[data-slot=card-footer]]:divider-t [&>[data-footer]]:divider-t"
          : "gap-4",
        "[&_button[data-slot=button]]:h-9 [&_[data-slot=pagination-link]]:h-9 [&_button[data-slot=select-trigger]]:h-9 [&_button[data-slot=toggle-group-item]]:h-9",
      )}
      aria-busy={props.loading}
    >
      {props.children}
    </div>
  );
}

export function DataTableBlock<T extends RowData>(props: DataTableBlockProps<T>) {
  const { variant = "default" } = props;
  // Keep each table and its typed row callbacks together across the context boundary.
  return (
    <BlockContext.Provider value={props as unknown as DataTableBlockProps<RowData>}>
      {variant === "default" || variant === "padded" ? (
        <Card className={cn("min-w-0", variant === "default" ? "gap-0 overflow-hidden p-0" : "px-6")}>
          <BlockContent {...props} />
        </Card>
      ) : (
        <BlockContent {...props} />
      )}
    </BlockContext.Provider>
  );
}
