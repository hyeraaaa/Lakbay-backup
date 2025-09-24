"use client"

import { useMemo, useState } from "react"
import type { ColumnDef, PaginationState, SortingState } from "@tanstack/react-table"
import {
  flexRender,
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table"
import {
  ChevronDownIcon,
  ChevronFirstIcon,
  ChevronLastIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ChevronUpIcon,
  Trash2,
  Pencil,
  MoreHorizontal,
  FileText,
} from "lucide-react"

import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import { Pagination, PaginationContent, PaginationItem } from "@/components/ui/pagination"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import Image from "next/image"
import type { VehicleResponse } from "@/services/vehicleServices"
import { useVehiclesTable } from "@/hooks/cars/useVehiclesTable"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { DocumentUploadDialog } from "@/components/cars/documentUploadDialog"

type VehiclesTableProps = {
  vehicles: VehicleResponse[]
  onChange?: () => void
}

function normalizeTransmissionLabel(raw?: string): string {
  if (!raw) return "";
  const v = raw.toLowerCase();
  if (/(^|\b)manual(\b|$)/.test(v) || v.includes("mt")) return "Manual";
  if (/(^|\b)automatic(\b|$)/.test(v) || v.includes("at")) return "Automatic";
  if (v.includes("cvt")) return "CVT";
  if (v.includes("amt")) return "AMT";
  if (v.includes("dct") || v.includes("dsg")) return "DCT/DSG";
  if (v.includes("tiptronic") || v.includes("manumatic")) return "Tiptronic";
  if (v.includes("single") || v.includes("evs")) return "Single-speed";
  return raw;
}

type VehicleRow = {
  id: number
  imageUrl: string | null
  brand: string
  model: string
  plate: string
  type: string
  year: number
  seats: number
  ratePerDay: number
  availability: string
  transmission?: string
  fuel_type?: string
  features: string[]
  coding?: string
  description: string
}

export function VehiclesTable({ vehicles, onChange }: VehiclesTableProps) {
  const { id, data, pagination, setPagination, sorting, setSorting, isDeletingId, handleDelete } = useVehiclesTable({ vehicles, onChange })
  const [uploadForId, setUploadForId] = useState<number | null>(null)

  const columns: ColumnDef<VehicleRow>[] = [
    {
      id: "select",
      header: ({ table }) => (
        <Checkbox
          checked={table.getIsAllPageRowsSelected() || (table.getIsSomePageRowsSelected() && "indeterminate")}
          onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
          aria-label="Select all"
        />
      ),
      cell: ({ row }) => (
        <Checkbox checked={row.getIsSelected()} onCheckedChange={(value) => row.toggleSelected(!!value)} aria-label="Select row" />
      ),
      size: 28,
      enableSorting: false,
    },
    {
      header: "Vehicle",
      accessorKey: "brand",
      cell: ({ row }) => (
        <div className="flex items-center gap-3">
          <div className="relative h-10 w-14 overflow-hidden rounded border bg-muted/20">
            {row.original.imageUrl ? (
              <Image src={`${process.env.NEXT_PUBLIC_API_BASE_URL}${row.original.imageUrl}`} alt={`${row.original.brand} ${row.original.model}`} fill className="object-cover" />
            ) : (
              <div className="h-full w-full" />
            )}
          </div>
          <div>
            <div className="font-medium">{row.original.brand} {row.original.model}</div>
            <div className="text-xs text-muted-foreground">{row.original.plate}</div>
          </div>
        </div>
      ),
      size: 260,
    },
    { header: "Type", accessorKey: "type", size: 140 },
    {
      header: "Rate/Day",
      accessorKey: "ratePerDay",
      cell: ({ row }) => `₱${row.original.ratePerDay}`,
      size: 140,
    },
    { header: "Fuel", accessorKey: "fuel_type", size: 140 },
    {
      header: "Availability",
      accessorKey: "availability",
      cell: ({ row }) => (
        <Badge
          className={cn(
            "inline-flex items-center justify-center whitespace-nowrap px-2.5 py-0.5 text-xs leading-5 rounded-full",
            row.original.availability === "available"
              ? "bg-emerald-500 text-white"
              : "bg-amber-500/90 text-white"
          )}
        >
          {row.original.availability.replace(/_/g, " ")}
        </Badge>
      ),
      size: 140,
    },
    {
      id: "actions",
      header: "Actions",
      cell: ({ row }) => (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button size="icon" variant="ghost" aria-label="Open actions menu">
              <MoreHorizontal size={16} />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="min-w-40">
            {row.original.availability === "pending_registration" && (
              <DropdownMenuItem onClick={() => setUploadForId(row.original.id)}>
                <FileText size={16} /> Submit Documents
              </DropdownMenuItem>
            )}
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => { /* TODO: wire edit */ }}>
              <Pencil size={16} /> Edit
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              variant="destructive"
              onClick={() => handleDelete(row.original.id)}
              disabled={isDeletingId === row.original.id}
            >
              <Trash2 size={16} /> Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ),
      enableSorting: false,
      size: 120,
    },
  ]

  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    onSortingChange: setSorting,
    enableSortingRemoval: false,
    getPaginationRowModel: getPaginationRowModel(),
    onPaginationChange: setPagination,
    state: { sorting, pagination },
  })

  return (
    <div className="space-y-4">
      <DocumentUploadDialog
        vehicleId={uploadForId ?? 0}
        open={uploadForId !== null}
        onOpenChange={(open) => setUploadForId(open ? uploadForId : null)}
      />
      <div className="bg-background rounded-md border">
        <div className="overflow-x-auto">
          <Table className="table-fixed min-w-[720px]">
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id} className="hover:bg-transparent">
                {headerGroup.headers.map((header) => (
                  <TableHead
                    key={header.id}
                    style={{ width: `${header.getSize()}px` }}
                    className={cn(
                      "h-11",
                      header.column.id === "fuel_type" && "hidden sm:table-cell"
                    )}
                  >
                    {header.isPlaceholder ? null : header.column.getCanSort() ? (
                      <div
                        className={cn(header.column.getCanSort() && "flex h-full cursor-pointer items-center justify-between gap-2 select-none")}
                        onClick={header.column.getToggleSortingHandler()}
                        onKeyDown={(e) => {
                          if (header.column.getCanSort() && (e.key === "Enter" || e.key === " ")) {
                            e.preventDefault()
                            header.column.getToggleSortingHandler()?.(e)
                          }
                        }}
                        tabIndex={header.column.getCanSort() ? 0 : undefined}
                      >
                        {flexRender(header.column.columnDef.header, header.getContext())}
                        {{
                          asc: <ChevronUpIcon className="shrink-0 opacity-60" size={16} aria-hidden="true" />,
                          desc: <ChevronDownIcon className="shrink-0 opacity-60" size={16} aria-hidden="true" />,
                        }[header.column.getIsSorted() as string] ?? null}
                      </div>
                    ) : (
                      flexRender(header.column.columnDef.header, header.getContext())
                    )}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow key={row.id} data-state={row.getIsSelected() && "selected"}>
                  {row.getVisibleCells().map((cell) => (
                    <TableCell
                      key={cell.id}
                      className={cn(cell.column.id === "fuel_type" && "hidden sm:table-cell")}
                    >
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={columns.length} className="h-24 text-center">
                  No vehicles found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
          </Table>
        </div>
      </div>

      <div className="flex items-center justify-between gap-8">
        <div className="flex items-center gap-3">
          <Label htmlFor={id} className="max-sm:sr-only">Rows per page</Label>
          <Select value={table.getState().pagination.pageSize.toString()} onValueChange={(value) => table.setPageSize(Number(value))}>
            <SelectTrigger id={id} className="w-fit whitespace-nowrap">
              <SelectValue placeholder="Select number of results" />
            </SelectTrigger>
            <SelectContent className="[&_*[role=option]]:ps-2 [&_*[role=option]]:pe-8 [&_*[role=option]>span]:start-auto [&_*[role=option]>span]:end-2">
              {[5, 10, 25, 50].map((pageSize) => (
                <SelectItem key={pageSize} value={pageSize.toString()}>
                  {pageSize}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="text-muted-foreground flex grow justify-end text-sm whitespace-nowrap">
          <p className="text-muted-foreground text-sm whitespace-nowrap" aria-live="polite">
            <span className="text-foreground">
              {table.getState().pagination.pageIndex * table.getState().pagination.pageSize + 1}-{Math.min(
                Math.max(
                  table.getState().pagination.pageIndex * table.getState().pagination.pageSize + table.getState().pagination.pageSize,
                  0
                ),
                table.getRowCount()
              )}
            </span>{" "}
            of <span className="text-foreground">{table.getRowCount().toString()}</span>
          </p>
        </div>
        <div>
          <Pagination>
            <PaginationContent>
              <PaginationItem>
                <Button size="icon" variant="outline" className="disabled:pointer-events-none disabled:opacity-50" onClick={() => table.firstPage()} disabled={!table.getCanPreviousPage()} aria-label="Go to first page">
                  <ChevronFirstIcon size={16} aria-hidden="true" />
                </Button>
              </PaginationItem>
              <PaginationItem>
                <Button size="icon" variant="outline" className="disabled:pointer-events-none disabled:opacity-50" onClick={() => table.previousPage()} disabled={!table.getCanPreviousPage()} aria-label="Go to previous page">
                  <ChevronLeftIcon size={16} aria-hidden="true" />
                </Button>
              </PaginationItem>
              <PaginationItem>
                <Button size="icon" variant="outline" className="disabled:pointer-events-none disabled:opacity-50" onClick={() => table.nextPage()} disabled={!table.getCanNextPage()} aria-label="Go to next page">
                  <ChevronRightIcon size={16} aria-hidden="true" />
                </Button>
              </PaginationItem>
              <PaginationItem>
                <Button size="icon" variant="outline" className="disabled:pointer-events-none disabled:opacity-50" onClick={() => table.lastPage()} disabled={!table.getCanNextPage()} aria-label="Go to last page">
                  <ChevronLastIcon size={16} aria-hidden="true" />
                </Button>
              </PaginationItem>
            </PaginationContent>
          </Pagination>
        </div>
      </div>
    </div>
  )
}

export default VehiclesTable


