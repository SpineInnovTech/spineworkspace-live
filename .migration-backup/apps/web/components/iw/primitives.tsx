'use client'

import type { ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'
import { ArrowDownRight, ArrowUpRight } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { cn } from '@/lib/utils'

export function PageHeader({
  title,
  description,
  actions,
}: {
  title: string
  description?: string
  actions?: ReactNode
}) {
  return (
    <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
      <div className="flex flex-col gap-1">
        <h1 className="text-xl font-semibold tracking-tight text-balance">{title}</h1>
        {description ? (
          <p className="text-sm text-muted-foreground text-pretty">{description}</p>
        ) : null}
      </div>
      {actions ? <div className="flex items-center gap-2">{actions}</div> : null}
    </div>
  )
}

export function Stat({
  label,
  value,
  delta,
  trend,
  hint,
}: {
  label: string
  value: string
  delta?: string
  trend?: 'up' | 'down'
  hint?: string
}) {
  return (
    <Card>
      <CardHeader>
        <CardDescription className="text-xs text-muted-foreground font-medium">
          {label}
        </CardDescription>
        <CardTitle className="text-2xl font-semibold tabular-nums">{value}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          {delta ? (
            <Badge variant="secondary" className="gap-1">
              {trend === 'down' ? (
                <ArrowDownRight className="text-destructive" />
              ) : (
                <ArrowUpRight className="text-primary" />
              )}
              {delta}
            </Badge>
          ) : null}
          {hint ? <span>{hint}</span> : null}
        </div>
      </CardContent>
    </Card>
  )
}

const STATUS_STYLES: Record<string, string> = {
  positive: 'border-primary/40 text-primary',
  neutral: 'border-border text-muted-foreground',
  warning: 'border-chart-2/50 text-chart-2',
  negative: 'border-destructive/50 text-destructive',
}

export function StatusBadge({
  tone = 'neutral',
  children,
}: {
  tone?: 'positive' | 'neutral' | 'warning' | 'negative'
  children: ReactNode
}) {
  return (
    <Badge variant="outline" className={cn('font-normal', STATUS_STYLES[tone])}>
      {children}
    </Badge>
  )
}

export type Column = { key: string; label: string; className?: string }

export function DataTable({
  columns,
  headers,
  rows,
  caption,
}: {
  columns?: Column[]
  headers?: string[]
  rows: Record<string, ReactNode>[] | (string | number)[][]
  caption?: string
}) {
  // Normalize: if headers+array-rows provided, convert to columns+record-rows
  const resolvedColumns: Column[] = columns ?? (headers ?? []).map((h, i) => ({ key: `col_${i}`, label: h }))
  const resolvedRows: Record<string, ReactNode>[] = rows.length > 0 && Array.isArray(rows[0])
    ? (rows as (string | number)[][]).map((row) => {
        const record: Record<string, ReactNode> = {}
        row.forEach((cell, i) => { record[`col_${i}`] = String(cell) })
        return record
      })
    : rows as Record<string, ReactNode>[]
  return (
    <div className="rounded-lg border bg-card">
      <Table>
        {caption ? <caption className="sr-only">{caption}</caption> : null}
        <TableHeader>
          <TableRow className="hover:bg-transparent">
            {resolvedColumns.map((col) => (
              <TableHead
                key={col.key}
                className={cn('text-xs text-muted-foreground font-medium', col.className)}
              >
                {col.label}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {resolvedRows.map((row, i) => (
            <TableRow key={i}>
              {resolvedColumns.map((col) => (
                <TableCell key={col.key} className={col.className}>
                  {row[col.key]}
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}

export function FeedList({
  items,
}: {
  items: {
    actor: string
    action: string
    target: string
    time: string
    icon?: LucideIcon
  }[]
}) {
  return (
    <div className="flex flex-col rounded-lg border bg-card">
      {items.map((item, i) => (
        <div
          key={i}
          className={cn(
            'flex items-start gap-3 px-4 py-3',
            i > 0 && 'border-t border-border',
          )}
        >
          <Avatar className="size-8">
            <AvatarFallback className="text-xs">
              {item.actor
                .split(' ')
                .map((w) => w[0])
                .slice(0, 2)
                .join('')}
            </AvatarFallback>
          </Avatar>
          <div className="flex min-w-0 flex-1 flex-col gap-0.5">
            <p className="text-sm leading-relaxed">
              <span className="font-medium">{item.actor}</span>{' '}
              <span className="text-muted-foreground">{item.action}</span>{' '}
              <span className="font-medium">{item.target}</span>
            </p>
            <span className="text-xs text-muted-foreground">{item.time}</span>
          </div>
        </div>
      ))}
    </div>
  )
}

export function EntityCard({
  icon: Icon,
  title,
  description,
  meta,
  status,
  tone,
  action,
}: {
  icon: LucideIcon
  title: string
  description: string
  meta?: string
  status?: string
  tone?: 'positive' | 'neutral' | 'warning' | 'negative'
  action?: string
}) {
  return (
    <Card className="justify-between">
      <CardHeader>
        <div className="flex items-start justify-between gap-2">
          <div className="flex size-9 shrink-0 items-center justify-center rounded-md border bg-secondary">
            <Icon className="size-4 text-primary" aria-hidden="true" />
          </div>
          {status ? <StatusBadge tone={tone}>{status}</StatusBadge> : null}
        </div>
        <CardTitle className="text-sm">{title}</CardTitle>
        <CardDescription className="leading-relaxed">{description}</CardDescription>
      </CardHeader>
      <CardContent className="flex items-center justify-between gap-2">
        {meta ? <span className="text-xs text-muted-foreground">{meta}</span> : null}
        {action ? (
          <Button variant="outline" size="sm">
            {action}
          </Button>
        ) : null}
      </CardContent>
    </Card>
  )
}

export function CardGrid({ children }: { children: ReactNode }) {
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">{children}</div>
  )
}

export function StatRow({ children }: { children: ReactNode }) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">{children}</div>
  )
}
