"use client"

import { useState, useEffect } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { toast } from "sonner"
import {
  Save,
  Trash2,
  Link2,
  History,
  Loader2,
  Plus,
  ExternalLink,
  AlertTriangle,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Switch } from "@/components/ui/switch"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { Slider } from "@/components/ui/slider"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@/components/ui/hover-card"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useEntityGet, useRecordUpdate, useRecordDelete, useEntityLink } from "@/lib/mcp-pool/hooks"
import type { SpineEntity } from "@/lib/types/spine"

interface RecordEditorProps {
  entityType: string
  entityId: string
  open: boolean
  onOpenChange: (open: boolean) => void
  onSaved?: () => void
  onDeleted?: () => void
}

const ENTITY_SCHEMAS: Record<string, z.ZodObject<any>> = {
  account: z.object({
    name: z.string().min(1, "Name is required"),
    industry: z.string().optional(),
    size: z.string().optional(),
    arr: z.coerce.number().min(0).optional(),
    healthScore: z.coerce.number().min(0).max(100).optional(),
    ownerId: z.string().optional(),
  }),
  contact: z.object({
    name: z.string().min(1, "Name is required"),
    email: z.string().email("Invalid email").optional().or(z.literal("")),
    phone: z.string().optional(),
    accountId: z.string().min(1, "Account is required"),
    role: z.string().optional(),
  }),
  deal: z.object({
    name: z.string().min(1, "Name is required"),
    accountId: z.string().min(1, "Account is required"),
    amount: z.coerce.number().min(0).optional(),
    stage: z.string().min(1, "Stage is required"),
    closeDate: z.string().optional(),
    probability: z.coerce.number().min(0).max(100).optional(),
  }),
  task: z.object({
    title: z.string().min(1, "Title is required"),
    description: z.string().optional(),
    status: z.enum(["todo", "in-progress", "done"]),
    priority: z.enum(["low", "medium", "high", "urgent"]),
    dueDate: z.string().optional(),
    assignedTo: z.string().optional(),
  }),
}

const STAGE_OPTIONS = [
  "Discovery",
  "Qualification",
  "Proposal",
  "Negotiation",
  "Closed Won",
  "Closed Lost",
]

const PRIORITY_OPTIONS = [
  { value: "low", label: "Low", color: "bg-slate-500" },
  { value: "medium", label: "Medium", color: "bg-blue-500" },
  { value: "high", label: "High", color: "bg-orange-500" },
  { value: "urgent", label: "Urgent", color: "bg-red-500" },
]

const STATUS_OPTIONS = [
  { value: "todo", label: "To Do" },
  { value: "in-progress", label: "In Progress" },
  { value: "done", label: "Done" },
]

export function RecordEditor({
  entityType,
  entityId,
  open,
  onOpenChange,
  onSaved,
  onDeleted,
}: RecordEditorProps) {
  const { data: entityData, isLoading: loadingEntity } = useEntityGet(
    open ? { entityType, entityId } : null
  )
  const { update, isLoading: saving } = useRecordUpdate()
  const { remove, isLoading: deleting } = useRecordDelete()
  const { link, isLoading: linking } = useEntityLink()
  const [deleteReason, setDeleteReason] = useState("")

  const schema = ENTITY_SCHEMAS[entityType] || ENTITY_SCHEMAS.account
  const form = useForm({
    resolver: zodResolver(schema),
    defaultValues: {},
  })

  useEffect(() => {
    if (entityData?.entity?.data) {
      form.reset(entityData.entity.data as Record<string, unknown>)
    }
  }, [entityData, form])

  async function handleSave(values: Record<string, unknown>) {
    try {
      const result = await update({
        entityType,
        entityId,
        fields: values,
        reasoning: "User updated record via Record Editor",
      })

      if (result.governanceStatus === "pending_review") {
        toast.info("Update submitted for review", {
          description: "Changes require approval before taking effect.",
        })
      } else {
        toast.success("Record updated", {
          description: `${entityType} record saved successfully.`,
        })
      }
      onSaved?.()
    } catch {
      toast.error("Failed to update record")
    }
  }

  async function handleDelete() {
    try {
      const result = await remove({
        entityType,
        entityId,
        reasoning: deleteReason || "User deleted via Record Editor",
      })

      if (result.governanceStatus === "pending_review") {
        toast.info("Deletion submitted for review")
      } else {
        toast.success("Record deleted")
        onOpenChange(false)
        onDeleted?.()
      }
    } catch {
      toast.error("Failed to delete record")
    }
  }

  async function handleLinkEntity(targetId: string, targetType: string) {
    try {
      await link({
        sourceId: entityId,
        sourceType: entityType,
        targetId,
        targetType,
        relationshipType: "related_to",
      })
      toast.success("Entity linked")
    } catch {
      toast.error("Failed to link entity")
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90dvh]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 capitalize">
            Edit {entityType}
            {entityData?.entity && (
              <Badge variant="outline" className="text-xs font-normal">
                {entityData.entity.id.slice(0, 8)}
              </Badge>
            )}
          </DialogTitle>
          <DialogDescription>
            Update record fields. Changes route through governance for approval.
          </DialogDescription>
        </DialogHeader>

        {loadingEntity ? (
          <div className="space-y-4 py-4">
            <Skeleton className="h-8 w-full" />
            <Skeleton className="h-8 w-full" />
            <Skeleton className="h-8 w-3/4" />
            <Skeleton className="h-20 w-full" />
          </div>
        ) : (
          <Tabs defaultValue="fields" className="mt-2">
            <TabsList className="w-full">
              <TabsTrigger value="fields" className="flex-1">Fields</TabsTrigger>
              <TabsTrigger value="relationships" className="flex-1">
                <Link2 className="mr-1.5 h-3.5 w-3.5" />
                Links
              </TabsTrigger>
              <TabsTrigger value="history" className="flex-1">
                <History className="mr-1.5 h-3.5 w-3.5" />
                History
              </TabsTrigger>
            </TabsList>

            <TabsContent value="fields">
              <ScrollArea className="max-h-[50dvh] pr-4">
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(handleSave)} className="space-y-4 py-2">
                    {renderFields(entityType, form)}
                  </form>
                </Form>
              </ScrollArea>
            </TabsContent>

            <TabsContent value="relationships">
              <ScrollArea className="max-h-[50dvh]">
                <div className="space-y-3 py-2">
                  {entityData?.relationships?.length ? (
                    entityData.relationships.map((rel) => (
                      <div
                        key={`${rel.targetId}-${rel.relationshipType}`}
                        className="flex items-center justify-between rounded-md border p-3"
                      >
                        <div>
                          <p className="text-sm font-medium capitalize">
                            {rel.targetType}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {rel.relationshipType} · {rel.targetId.slice(0, 12)}...
                          </p>
                        </div>
                        <HoverCard>
                          <HoverCardTrigger asChild>
                            <Button variant="ghost" size="icon-sm">
                              <ExternalLink className="h-3.5 w-3.5" />
                            </Button>
                          </HoverCardTrigger>
                          <HoverCardContent className="w-48">
                            <p className="text-sm font-medium capitalize">{rel.targetType}</p>
                            <p className="text-xs text-muted-foreground">{rel.targetId}</p>
                            <p className="mt-1 text-xs">Type: {rel.relationshipType}</p>
                          </HoverCardContent>
                        </HoverCard>
                      </div>
                    ))
                  ) : (
                    <p className="py-8 text-center text-sm text-muted-foreground">
                      No linked entities yet
                    </p>
                  )}

                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full"
                    onClick={() => handleLinkEntity("new-entity", "account")}
                    disabled={linking}
                  >
                    <Plus className="mr-2 h-3.5 w-3.5" />
                    Link Entity
                  </Button>
                </div>
              </ScrollArea>
            </TabsContent>

            <TabsContent value="history">
              <ScrollArea className="max-h-[50dvh]">
                <div className="space-y-2 py-2">
                  {entityData?.timeline?.length ? (
                    entityData.timeline.map((event, i) => (
                      <div
                        key={i}
                        className="flex items-start gap-3 rounded-md border p-3 text-sm"
                      >
                        <div className="mt-0.5 h-2 w-2 rounded-full bg-primary" />
                        <div className="min-w-0 flex-1">
                          <p className="font-medium capitalize">{event.action}</p>
                          <p className="text-xs text-muted-foreground">
                            {event.changedBy} · {event.timestamp}
                          </p>
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="py-8 text-center text-sm text-muted-foreground">
                      No history available
                    </p>
                  )}
                </div>
              </ScrollArea>
            </TabsContent>
          </Tabs>
        )}

        <Separator />

        <DialogFooter className="flex-row justify-between">
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="ghost" size="sm" className="text-destructive hover:text-destructive">
                <Trash2 className="mr-2 h-3.5 w-3.5" />
                Delete
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle className="flex items-center gap-2">
                  <AlertTriangle className="h-5 w-5 text-destructive" />
                  Delete {entityType}?
                </AlertDialogTitle>
                <AlertDialogDescription>
                  This action requires governance approval and cannot be undone. The
                  record will be soft-deleted and archived in the Spine timeline.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <div className="py-2">
                <Input
                  placeholder="Reason for deletion (required for audit)"
                  value={deleteReason}
                  onChange={(e) => setDeleteReason(e.target.value)}
                />
              </div>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction
                  onClick={handleDelete}
                  disabled={deleting || !deleteReason}
                  className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                >
                  {deleting ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <Trash2 className="mr-2 h-4 w-4" />
                  )}
                  Delete
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>

          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button
              size="sm"
              disabled={saving}
              onClick={form.handleSubmit(handleSave)}
            >
              {saving ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Save className="mr-2 h-4 w-4" />
              )}
              Save Changes
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

function renderFields(entityType: string, form: any) {
  switch (entityType) {
    case "deal":
      return (
        <>
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Deal Name</FormLabel>
                <FormControl>
                  <Input {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="accountId"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Account</FormLabel>
                <FormControl>
                  <Input placeholder="Account ID" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <div className="grid grid-cols-2 gap-4">
            <FormField
              control={form.control}
              name="amount"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Amount ($)</FormLabel>
                  <FormControl>
                    <Input type="number" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="stage"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Stage</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select stage" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {STAGE_OPTIONS.map((stage) => (
                        <SelectItem key={stage} value={stage}>
                          {stage}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
          <FormField
            control={form.control}
            name="probability"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Win Probability: {field.value ?? 0}%</FormLabel>
                <FormControl>
                  <Slider
                    min={0}
                    max={100}
                    step={5}
                    value={[field.value ?? 0]}
                    onValueChange={([v]) => field.onChange(v)}
                  />
                </FormControl>
                <FormDescription>
                  Estimated probability of closing this deal
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />
        </>
      )
    case "task":
      return (
        <>
          <FormField
            control={form.control}
            name="title"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Title</FormLabel>
                <FormControl>
                  <Input {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="description"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Description</FormLabel>
                <FormControl>
                  <Textarea className="min-h-[80px]" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <div className="grid grid-cols-2 gap-4">
            <FormField
              control={form.control}
              name="status"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Status</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {STATUS_OPTIONS.map((s) => (
                        <SelectItem key={s.value} value={s.value}>
                          {s.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="priority"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Priority</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {PRIORITY_OPTIONS.map((p) => (
                        <SelectItem key={p.value} value={p.value}>
                          <div className="flex items-center gap-2">
                            <div className={`h-2 w-2 rounded-full ${p.color}`} />
                            {p.label}
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        </>
      )
    default:
      return (
        <>
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Name</FormLabel>
                <FormControl>
                  <Input {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <Accordion type="single" collapsible>
            <AccordionItem value="advanced">
              <AccordionTrigger>Advanced Fields</AccordionTrigger>
              <AccordionContent className="space-y-4">
                <FormField
                  control={form.control}
                  name="industry"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Industry</FormLabel>
                      <FormControl>
                        <Input {...field} />
                      </FormControl>
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="arr"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>ARR ($)</FormLabel>
                      <FormControl>
                        <Input type="number" {...field} />
                      </FormControl>
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="healthScore"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Health Score: {field.value ?? 0}</FormLabel>
                      <FormControl>
                        <Slider
                          min={0}
                          max={100}
                          value={[field.value ?? 0]}
                          onValueChange={([v]) => field.onChange(v)}
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </>
      )
  }
}
