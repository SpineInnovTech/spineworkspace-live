"use client"

import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { toast } from "sonner"
import {
  Send,
  Paperclip,
  X,
  Reply,
  ReplyAll,
  Forward,
  ChevronDown,
  Bold,
  Italic,
  Link,
  List,
  ListOrdered,
  Loader2,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { useEmailSend } from "@/lib/mcp-pool/hooks"

const emailSchema = z.object({
  to: z.string().min(1, "At least one recipient is required"),
  cc: z.string().optional(),
  bcc: z.string().optional(),
  subject: z.string().min(1, "Subject is required"),
  body: z.string().min(1, "Message body is required"),
})

type EmailFormValues = z.infer<typeof emailSchema>

interface EmailComposerProps {
  mode?: "compose" | "reply" | "reply-all" | "forward"
  replyTo?: {
    messageId: string
    from: string
    to: string[]
    cc?: string[]
    subject: string
    body: string
    timestamp: string
  }
  linkedEntityIds?: string[]
  trigger?: React.ReactNode
  onSent?: () => void
}

export function EmailComposer({
  mode = "compose",
  replyTo,
  linkedEntityIds,
  trigger,
  onSent,
}: EmailComposerProps) {
  const [open, setOpen] = useState(false)
  const [showCc, setShowCc] = useState(false)
  const [showBcc, setShowBcc] = useState(false)
  const { send, isLoading } = useEmailSend()

  const defaultValues = getDefaults(mode, replyTo)

  const form = useForm<EmailFormValues>({
    resolver: zodResolver(emailSchema),
    defaultValues,
  })

  async function onSubmit(values: EmailFormValues) {
    try {
      await send({
        to: values.to.split(",").map((e) => e.trim()),
        cc: values.cc ? values.cc.split(",").map((e) => e.trim()) : undefined,
        bcc: values.bcc ? values.bcc.split(",").map((e) => e.trim()) : undefined,
        subject: values.subject,
        body: values.body,
        replyToMessageId: replyTo?.messageId,
        linkedEntityIds,
      })
      toast.success("Email sent", {
        description: `Sent to ${values.to}`,
      })
      form.reset()
      setOpen(false)
      onSent?.()
    } catch {
      toast.error("Failed to send email", {
        description: "Please try again or check your connection.",
      })
    }
  }

  const modeLabel =
    mode === "reply"
      ? "Reply"
      : mode === "reply-all"
        ? "Reply All"
        : mode === "forward"
          ? "Forward"
          : "New Email"

  const ModeIcon =
    mode === "reply"
      ? Reply
      : mode === "reply-all"
        ? ReplyAll
        : mode === "forward"
          ? Forward
          : Send

  return (
    <Drawer open={open} onOpenChange={setOpen}>
      <DrawerTrigger asChild>
        {trigger || (
          <Button variant="outline" size="sm">
            <ModeIcon className="mr-2 h-4 w-4" />
            {modeLabel}
          </Button>
        )}
      </DrawerTrigger>
      <DrawerContent className="max-h-[85dvh]">
        <DrawerHeader className="pb-2">
          <DrawerTitle className="flex items-center gap-2">
            <ModeIcon className="h-5 w-5" />
            {modeLabel}
          </DrawerTitle>
          <DrawerDescription>
            {mode === "compose"
              ? "Compose a new email — routed through governance"
              : `${modeLabel} to ${replyTo?.from ?? "sender"}`}
          </DrawerDescription>
        </DrawerHeader>

        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="flex flex-1 flex-col gap-3 overflow-y-auto px-4"
          >
            <FormField
              control={form.control}
              name="to"
              render={({ field }) => (
                <FormItem>
                  <div className="flex items-center gap-2">
                    <FormLabel className="w-12 shrink-0 text-right text-xs text-muted-foreground">
                      To
                    </FormLabel>
                    <FormControl>
                      <Input
                        placeholder="recipient@example.com"
                        className="h-8"
                        {...field}
                      />
                    </FormControl>
                    {!showCc && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="h-6 px-2 text-xs text-muted-foreground"
                        onClick={() => setShowCc(true)}
                      >
                        Cc
                      </Button>
                    )}
                    {!showBcc && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="h-6 px-2 text-xs text-muted-foreground"
                        onClick={() => setShowBcc(true)}
                      >
                        Bcc
                      </Button>
                    )}
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />

            {showCc && (
              <FormField
                control={form.control}
                name="cc"
                render={({ field }) => (
                  <FormItem>
                    <div className="flex items-center gap-2">
                      <FormLabel className="w-12 shrink-0 text-right text-xs text-muted-foreground">
                        Cc
                      </FormLabel>
                      <FormControl>
                        <Input placeholder="cc@example.com" className="h-8" {...field} />
                      </FormControl>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        onClick={() => {
                          setShowCc(false)
                          form.setValue("cc", "")
                        }}
                      >
                        <X className="h-3 w-3" />
                      </Button>
                    </div>
                  </FormItem>
                )}
              />
            )}

            {showBcc && (
              <FormField
                control={form.control}
                name="bcc"
                render={({ field }) => (
                  <FormItem>
                    <div className="flex items-center gap-2">
                      <FormLabel className="w-12 shrink-0 text-right text-xs text-muted-foreground">
                        Bcc
                      </FormLabel>
                      <FormControl>
                        <Input placeholder="bcc@example.com" className="h-8" {...field} />
                      </FormControl>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        onClick={() => {
                          setShowBcc(false)
                          form.setValue("bcc", "")
                        }}
                      >
                        <X className="h-3 w-3" />
                      </Button>
                    </div>
                  </FormItem>
                )}
              />
            )}

            <FormField
              control={form.control}
              name="subject"
              render={({ field }) => (
                <FormItem>
                  <div className="flex items-center gap-2">
                    <FormLabel className="w-12 shrink-0 text-right text-xs text-muted-foreground">
                      Subject
                    </FormLabel>
                    <FormControl>
                      <Input className="h-8" {...field} />
                    </FormControl>
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />

            <Separator />

            <div className="flex items-center gap-1 rounded-md border bg-muted/30 p-1">
              <ToggleGroup type="multiple" size="sm">
                <Tooltip>
                  <TooltipTrigger asChild>
                    <ToggleGroupItem value="bold" aria-label="Bold">
                      <Bold className="h-3.5 w-3.5" />
                    </ToggleGroupItem>
                  </TooltipTrigger>
                  <TooltipContent>Bold</TooltipContent>
                </Tooltip>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <ToggleGroupItem value="italic" aria-label="Italic">
                      <Italic className="h-3.5 w-3.5" />
                    </ToggleGroupItem>
                  </TooltipTrigger>
                  <TooltipContent>Italic</TooltipContent>
                </Tooltip>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <ToggleGroupItem value="link" aria-label="Link">
                      <Link className="h-3.5 w-3.5" />
                    </ToggleGroupItem>
                  </TooltipTrigger>
                  <TooltipContent>Insert Link</TooltipContent>
                </Tooltip>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <ToggleGroupItem value="ul" aria-label="Bullet list">
                      <List className="h-3.5 w-3.5" />
                    </ToggleGroupItem>
                  </TooltipTrigger>
                  <TooltipContent>Bullet List</TooltipContent>
                </Tooltip>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <ToggleGroupItem value="ol" aria-label="Numbered list">
                      <ListOrdered className="h-3.5 w-3.5" />
                    </ToggleGroupItem>
                  </TooltipTrigger>
                  <TooltipContent>Numbered List</TooltipContent>
                </Tooltip>
              </ToggleGroup>
            </div>

            <FormField
              control={form.control}
              name="body"
              render={({ field }) => (
                <FormItem className="flex-1">
                  <FormControl>
                    <Textarea
                      placeholder="Write your message..."
                      className="min-h-[200px] resize-none"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {replyTo && (
              <div className="rounded-md border-l-2 border-muted-foreground/30 bg-muted/30 p-3 text-xs text-muted-foreground">
                <p className="mb-1 font-medium">
                  On {replyTo.timestamp}, {replyTo.from} wrote:
                </p>
                <p className="line-clamp-4 whitespace-pre-wrap">{replyTo.body}</p>
              </div>
            )}

            {linkedEntityIds && linkedEntityIds.length > 0 && (
              <div className="flex items-center gap-2">
                <span className="text-xs text-muted-foreground">Linked:</span>
                {linkedEntityIds.map((id) => (
                  <Badge key={id} variant="secondary" className="text-xs">
                    {id.slice(0, 8)}...
                  </Badge>
                ))}
              </div>
            )}
          </form>
        </Form>

        <DrawerFooter className="flex-row justify-between border-t pt-3">
          <div className="flex items-center gap-2">
            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="ghost" size="icon-sm" type="button">
                  <Paperclip className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Attach file</TooltipContent>
            </Tooltip>
          </div>
          <div className="flex items-center gap-2">
            <DrawerClose asChild>
              <Button variant="ghost" size="sm">
                Discard
              </Button>
            </DrawerClose>
            <div className="flex">
              <Button
                size="sm"
                disabled={isLoading}
                onClick={form.handleSubmit(onSubmit)}
                className="rounded-r-none"
              >
                {isLoading ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Send className="mr-2 h-4 w-4" />
                )}
                Send
              </Button>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    size="sm"
                    className="rounded-l-none border-l border-primary-foreground/20 px-2"
                    disabled={isLoading}
                  >
                    <ChevronDown className="h-3 w-3" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={form.handleSubmit(onSubmit)}>
                    Send now
                  </DropdownMenuItem>
                  <DropdownMenuItem>Schedule send</DropdownMenuItem>
                  <DropdownMenuItem>Save as draft</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  )
}

function getDefaults(
  mode: string,
  replyTo?: EmailComposerProps["replyTo"]
): EmailFormValues {
  if (!replyTo) return { to: "", subject: "", body: "" }

  switch (mode) {
    case "reply":
      return {
        to: replyTo.from,
        subject: `Re: ${replyTo.subject}`,
        body: "",
      }
    case "reply-all":
      return {
        to: [replyTo.from, ...replyTo.to].join(", "),
        cc: replyTo.cc?.join(", ") || "",
        subject: `Re: ${replyTo.subject}`,
        body: "",
      }
    case "forward":
      return {
        to: "",
        subject: `Fwd: ${replyTo.subject}`,
        body: `\n\n---------- Forwarded message ----------\nFrom: ${replyTo.from}\nDate: ${replyTo.timestamp}\nSubject: ${replyTo.subject}\n\n${replyTo.body}`,
      }
    default:
      return { to: "", subject: "", body: "" }
  }
}
