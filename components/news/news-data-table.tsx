"use client"

import * as React from "react"
import {
  flexRender,
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  type Column,
  type ColumnDef,
  type PaginationState,
  type SortingState,
  type VisibilityState,
  useReactTable,
} from "@tanstack/react-table"
import { Columns3Icon, ExternalLink } from "lucide-react"

import { DataTablePagination } from "@/components/news/data-table-pagination"
import { NewsRowActions } from "@/components/news/news-row-actions"
import { SubmitNewsSheet } from "@/components/news/submit-news-sheet"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import type { NewsItem } from "@/lib/db/schema"

function getHost(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, "")
  } catch {
    return url
  }
}

function formatRelativeTime(value: string) {
  const date = new Date(value)
  const diffInSeconds = Math.round((date.getTime() - Date.now()) / 1000)
  const divisions = [
    { amount: 60, unit: "second" },
    { amount: 60, unit: "minute" },
    { amount: 24, unit: "hour" },
    { amount: 7, unit: "day" },
    { amount: 4.34524, unit: "week" },
    { amount: 12, unit: "month" },
    { amount: Number.POSITIVE_INFINITY, unit: "year" },
  ] as const
  let duration = diffInSeconds

  for (const division of divisions) {
    if (Math.abs(duration) < division.amount) {
      return new Intl.RelativeTimeFormat("en", {
        numeric: "auto",
        style: "short",
      }).format(Math.round(duration), division.unit)
    }

    duration /= division.amount
  }

  return ""
}

const columnLabels: Record<string, string> = {
  publishedAt: "Published",
  title: "Title",
  url: "Host",
  votes: "Votes",
}

function getColumnClassName(column: Column<NewsItem>) {
  return column.columnDef.meta?.className
}

const columns: ColumnDef<NewsItem>[] = [
  {
    id: "index",
    header: "#",
    cell: () => null,
    enableHiding: false,
    enableSorting: false,
    meta: { className: "w-10" },
  },
  {
    accessorKey: "title",
    header: "Title",
    cell: ({ row }) => {
      const news = row.original

      return (
        <a
          href={news.url}
          target="_blank"
          rel="noreferrer"
          className="inline-flex w-full min-w-0 items-center gap-1.5 truncate font-medium text-foreground underline-offset-4 hover:underline"
        >
          <span className="truncate">{news.title}</span>
          {news.isHidden ? (
            <span className="shrink-0 rounded-md border border-border px-1.5 py-0.5 text-xs font-normal text-muted-foreground">
              Hidden
            </span>
          ) : null}
          <ExternalLink className="size-3.5 shrink-0 text-muted-foreground" />
        </a>
      )
    },
    enableSorting: false,
  },
  {
    accessorKey: "url",
    header: "Host",
    cell: ({ row }) => (
      <span className="text-muted-foreground">{getHost(row.original.url)}</span>
    ),
    meta: { className: "w-28" },
  },
  {
    accessorKey: "publishedAt",
    header: "Published",
    cell: ({ row }) => (
      <time
        className="text-muted-foreground"
        dateTime={row.original.publishedAt}
      >
        {formatRelativeTime(row.original.publishedAt)}
      </time>
    ),
    enableSorting: false,
    meta: { className: "w-24" },
  },
  {
    accessorKey: "votes",
    header: () => <div className="text-right">Votes</div>,
    cell: ({ row }) => (
      <div className="text-right tabular-nums">{row.original.votes}</div>
    ),
    enableSorting: false,
    meta: { className: "w-16" },
  },
  {
    id: "actions",
    header: () => <div className="text-right">Actions</div>,
    cell: ({ row }) => <NewsRowActions news={row.original} />,
    enableHiding: false,
    enableSorting: false,
    meta: { className: "w-20" },
  },
]

export function NewsDataTable({ news }: { news: NewsItem[] }) {
  const [columnVisibility, setColumnVisibility] =
    React.useState<VisibilityState>({
      url: false,
      votes: false,
    })
  const [sorting, setSorting] = React.useState<SortingState>([
    { id: "votes", desc: true },
    { id: "publishedAt", desc: true },
    { id: "title", desc: false },
  ])
  const [pagination, setPagination] = React.useState<PaginationState>({
    pageIndex: 0,
    pageSize: 30,
  })
  const table = useReactTable({
    data: news,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    onColumnVisibilityChange: setColumnVisibility,
    onPaginationChange: setPagination,
    onSortingChange: setSorting,
    state: { columnVisibility, pagination, sorting },
  })
  const visibleColumns = table
    .getAllColumns()
    .filter((column) => column.getCanHide())

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-end gap-3">
        <div className="flex items-center gap-2">
          <SubmitNewsSheet />
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button variant="outline" size="icon" title="Columns">
                  <Columns3Icon />
                  <span className="sr-only">Columns</span>
                </Button>
              }
            />
            <DropdownMenuContent align="end" className="w-40">
              <DropdownMenuGroup>
                <DropdownMenuLabel>Toggle columns</DropdownMenuLabel>
                <DropdownMenuSeparator />
                {visibleColumns.map((column) => (
                  <DropdownMenuCheckboxItem
                    key={column.id}
                    checked={column.getIsVisible()}
                    onCheckedChange={(checked) =>
                      column.toggleVisibility(checked === true)
                    }
                  >
                    {columnLabels[column.id] ?? column.id}
                  </DropdownMenuCheckboxItem>
                ))}
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
      <div className="overflow-hidden rounded-lg border border-border bg-card">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <TableHead
                    key={header.id}
                    className={getColumnClassName(header.column)}
                  >
                    {header.isPlaceholder
                      ? null
                      : flexRender(
                          header.column.columnDef.header,
                          header.getContext(),
                        )}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows.length ? (
              table.getRowModel().rows.map((row, rowIndex) => (
                <TableRow
                  key={row.id}
                  className={row.original.isHidden ? "opacity-70" : undefined}
                >
                  {row.getVisibleCells().map((cell) => (
                    <TableCell
                      key={cell.id}
                      className={getColumnClassName(cell.column)}
                    >
                      {cell.column.id === "index" ? (
                        <span className="text-muted-foreground tabular-nums">
                          {pagination.pageIndex * pagination.pageSize +
                            rowIndex +
                            1}
                        </span>
                      ) : (
                        flexRender(
                          cell.column.columnDef.cell,
                          cell.getContext(),
                        )
                      )}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className="h-28 text-center text-muted-foreground"
                >
                  No news yet.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
      <DataTablePagination table={table} />
    </div>
  )
}
