"use client"

import { useState, useMemo, useCallback } from "react"
import { toast } from "sonner"
import {
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Search,
  Filter,
  MoreHorizontal,
  Eye,
  Pencil,
  Trash2,
  Link2,
  Copy,
  Download,
  Plus,
  RefreshCw,
  Loader2,
  ChevronLeft,
  ChevronRight,
} from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuTrigger,
} from "@/components/ui/context-menu"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@/components/ui/hover-card"
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination"
import { Skeleton } from "@/components/ui/skeleton"
import { useSpineQuery, useRecordDelete } from "@/lib/mcp-pool/hooks"
import type { SpineEntity } from "@/lib/types/spine"

interface Column {
  key: string
  label: string
  sortable?: boolean
  width?: string
  render?: (value: unknown, entity: SpineEntity) => React.ReactNode
}

interface EntityDataTableProps {
  entityType: string
  columns: Column[]
  onViewRecord?: (entity: SpineEntity) => void
  onEditRecord?: (entity: SpineEntity) => void
  onCreateRecord?: () => void
  pageSize?: number
}

export function EntityDataTable({
  entityType,
  columns,
  onViewRecord,
  onEditRecord,
  onCreateRecord,
  pageSize = 20,
}: EntityDataTableProps) {
  const [search, setSearch] = useState("")
  const [sortField, setSortField] = useState<string | null>(null)
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc")
  const [page, setPage] = useState(0)
  const [selected, setSelected] = useState<Set<string>>(new Set())
  const [statusFilter, setStatusFilter] = useState<string>("all")

  const { data, isLoading, mutate } = useSpineQuery({
    entity: entityType,
    search: search || undefined,
    sort: sortField ? { field: sortField, order: sortOrder } : undefined,
    limit: pageSize,
    offset: page * pageSize,
    filters: statusFilter !== "all" ? { status: statusFilter } : undefined,
  })

  const { remove } = useRecordDelete()

  const handleSort = useCallback(
    (field: string) => {
      if (sortField === field) {
        setSortOrder((o) => (o === "asc" ? "desc" : "asc"))
      } else {
        setSortField(field)
        setSortOrder("asc")
      }
    },
    [sortField]
  )

  const toggleSelect = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const toggleSelectAll = () => {
    if (selected.size === data.entities.length) {
      setSelected(new Set())
    } else {
      setSelected(new Set(data.entities.map((e) => e.id)))
    }
  }

  const handleDelete = async (entity: SpineEntity) => {
    try {
      await remove({
        entityType,
        entityId: entity.id,
        reasoning: `Deleted via data table`,
      })
      toast.success("Record deleted")
      mutate()
    } catch {
      toast.error("Failed to delete record")
    }
  }

  const handleBulkDelete = async () => {
    const ids = Array.from(selected)
    for (const id of ids) {
      try {
        await remove({ entityType, entityId: id, reasoning: "Bulk delete from data table" })
      } catch {}
    }
    toast.success(`Deleted ${ids.length} records`)
    setSelected(new Set())
    mutate()
  }

  const totalPages = Math.ceil(data.total / pageSize)

  const getCellValue = (entity: SpineEntity, key: string): unknown => {
    if (key in entity) return (entity as unknown as Record<string, unknown>)[key]
    return (entity.data as Record<string, unknown>)?.[key]
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-2 flex-1">
          <div className="relative max-w-sm flex-1">
            <Search className="absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder={`Search ${entityType}s...`}
              value={search}
              onChange={(e) => {
                setSearch(e.target.value)
                setPage(0)
              }}
              className="h-9 pl-9"
            />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="h-9 w-36">
              <Filter className="mr-2 h-3.5 w-3.5" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="archived">Archived</SelectItem>
              <SelectItem value="draft">Draft</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="flex items-center gap-2">
          {selected.size > 0 && (
            <>
              <Badge variant="secondary">{selected.size} selected</Badge>
              <Button
                variant="destructive"
                size="sm"
                onClick={handleBulkDelete}
              >
                <Trash2 className="mr-2 h-3.5 w-3.5" />
                Delete
              </Button>
            </>
          )}
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="outline" size="icon-sm" onClick={() => mutate()}>
                <RefreshCw className="h-3.5 w-3.5" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Refresh</TooltipContent>
          </Tooltip>
          {onCreateRecord && (
            <Button size="sm" onClick={onCreateRecord}>
              <Plus className="mr-2 h-3.5 w-3.5" />
              New {entityType}
            </Button>
          )}
        </div>
      </div>

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-12">
                <Checkbox
                  checked={
                    data.entities.length > 0 &&
                    selected.size === data.entities.length
                  }
                  onCheckedChange={toggleSelectAll}
                  aria-label="Select all"
                />
              </TableHead>
              {columns.map((col) => (
                <TableHead
                  key={col.key}
                  style={{ width: col.width }}
                  className={col.sortable ? "cursor-pointer select-none" : ""}
                  onClick={() => col.sortable && handleSort(col.key)}
                >
                  <div className="flex items-center gap-1.5">
                    {col.label}
                    {col.sortable && (
                      <span className="text-muted-foreground">
                        {sortField === col.key ? (
                          sortOrder === "asc" ? (
                            <ArrowUp className="h-3.5 w-3.5" />
                          ) : (
                            <ArrowDown className="h-3.5 w-3.5" />
                          )
                        ) : (
                          <ArrowUpDown className="h-3.5 w-3.5 opacity-30" />
                        )}
                      </span>
                    )}
                  </div>
                </TableHead>
              ))}
              <TableHead className="w-12" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <TableRow key={i}>
                  <TableCell>
                    <Skeleton className="h-4 w-4" />
                  </TableCell>
                  {columns.map((col) => (
                    <TableCell key={col.key}>
                      <Skeleton className="h-4 w-full" />
                    </TableCell>
                  ))}
                  <TableCell>
                    <Skeleton className="h-4 w-4" />
                  </TableCell>
                </TableRow>
              ))
            ) : data.entities.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={columns.length + 2}
                  className="h-32 text-center text-muted-foreground"
                >
                  No {entityType}s found
                </TableCell>
              </TableRow>
            ) : (
              data.entities.map((entity) => (
                <ContextMenu key={entity.id}>
                  <ContextMenuTrigger asChild>
                    <TableRow
                      data-state={selected.has(entity.id) ? "selected" : undefined}
                      className="cursor-default"
                    >
                      <TableCell>
                        <Checkbox
                          checked={selected.has(entity.id)}
                          onCheckedChange={() => toggleSelect(entity.id)}
                          aria-label={`Select ${entity.id}`}
                        />
                      </TableCell>
                      {columns.map((col) => (
                        <TableCell key={col.key}>
                          {col.render ? (
                            col.render(getCellValue(entity, col.key), entity)
                          ) : (
                            <HoverCard>
                              <HoverCardTrigger asChild>
                                <span className="cursor-default truncate">
                                  {String(getCellValue(entity, col.key) ?? "—")}
                                </span>
                              </HoverCardTrigger>
                              <HoverCardContent className="w-64">
                                <p className="text-xs font-medium text-muted-foreground">
                                  {col.label}
                                </p>
                                <p className="mt-1 text-sm break-all">
                                  {String(getCellValue(entity, col.key) ?? "—")}
                                </p>
                                <p className="mt-2 text-[10px] text-muted-foreground">
                                  ID: {entity.id}
                                </p>
                              </HoverCardContent>
                            </HoverCard>
                          )}
                        </TableCell>
                      ))}
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon-sm">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            {onViewRecord && (
                              <DropdownMenuItem onClick={() => onViewRecord(entity)}>
                                <Eye className="mr-2 h-3.5 w-3.5" />
                                View
                              </DropdownMenuItem>
                            )}
                            {onEditRecord && (
                              <DropdownMenuItem onClick={() => onEditRecord(entity)}>
                                <Pencil className="mr-2 h-3.5 w-3.5" />
                                Edit
                              </DropdownMenuItem>
                            )}
                            <DropdownMenuItem
                              onClick={() => {
                                navigator.clipboard.writeText(entity.id)
                                toast.success("ID copied")
                              }}
                            >
                              <Copy className="mr-2 h-3.5 w-3.5" />
                              Copy ID
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                              className="text-destructive focus:text-destructive"
                              onClick={() => handleDelete(entity)}
                            >
                              <Trash2 className="mr-2 h-3.5 w-3.5" />
                              Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  </ContextMenuTrigger>
                  <ContextMenuContent>
                    {onViewRecord && (
                      <ContextMenuItem onClick={() => onViewRecord(entity)}>
                        <Eye className="mr-2 h-3.5 w-3.5" />
                        View Details
                        <ContextMenuShortcut>Enter</ContextMenuShortcut>
                      </ContextMenuItem>
                    )}
                    {onEditRecord && (
                      <ContextMenuItem onClick={() => onEditRecord(entity)}>
                        <Pencil className="mr-2 h-3.5 w-3.5" />
                        Edit Record
                        <ContextMenuShortcut>E</ContextMenuShortcut>
                      </ContextMenuItem>
                    )}
                    <ContextMenuItem>
                      <Link2 className="mr-2 h-3.5 w-3.5" />
                      Link to Entity
                    </ContextMenuItem>
                    <ContextMenuItem
                      onClick={() => {
                        navigator.clipboard.writeText(entity.id)
                        toast.success("ID copied")
                      }}
                    >
                      <Copy className="mr-2 h-3.5 w-3.5" />
                      Copy ID
                      <ContextMenuShortcut>Ctrl+C</ContextMenuShortcut>
                    </ContextMenuItem>
                    <ContextMenuSeparator />
                    <ContextMenuItem
                      className="text-destructive focus:text-destructive"
                      onClick={() => handleDelete(entity)}
                    >
                      <Trash2 className="mr-2 h-3.5 w-3.5" />
                      Delete
                      <ContextMenuShortcut>Del</ContextMenuShortcut>
                    </ContextMenuItem>
                  </ContextMenuContent>
                </ContextMenu>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <div className="flex items-center justify-between text-sm text-muted-foreground">
        <p>
          {data.total > 0
            ? `Showing ${page * pageSize + 1}–${Math.min(
                (page + 1) * pageSize,
                data.total
              )} of ${data.total}`
            : "No records"}
        </p>
        {totalPages > 1 && (
          <Pagination>
            <PaginationContent>
              <PaginationItem>
                <PaginationPrevious
                  onClick={() => setPage((p) => Math.max(0, p - 1))}
                  aria-disabled={page === 0}
                  className={page === 0 ? "pointer-events-none opacity-50" : "cursor-pointer"}
                />
              </PaginationItem>
              {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                const pageNum =
                  totalPages <= 5
                    ? i
                    : Math.max(0, Math.min(page - 2, totalPages - 5)) + i
                return (
                  <PaginationItem key={pageNum}>
                    <PaginationLink
                      isActive={page === pageNum}
                      onClick={() => setPage(pageNum)}
                      className="cursor-pointer"
                    >
                      {pageNum + 1}
                    </PaginationLink>
                  </PaginationItem>
                )
              })}
              {totalPages > 5 && page < totalPages - 3 && (
                <PaginationItem>
                  <PaginationEllipsis />
                </PaginationItem>
              )}
              <PaginationItem>
                <PaginationNext
                  onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
                  aria-disabled={page === totalPages - 1}
                  className={
                    page === totalPages - 1 ? "pointer-events-none opacity-50" : "cursor-pointer"
                  }
                />
              </PaginationItem>
            </PaginationContent>
          </Pagination>
        )}
      </div>
    </div>
  )
}
