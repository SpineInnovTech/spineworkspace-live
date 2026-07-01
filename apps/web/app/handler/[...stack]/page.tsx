import { StackHandler } from "@stackframe/stack"
import { stackServerApp } from "@/stack/server"

// Auth handler must run at request time (never prerendered at build).
export const dynamic = "force-dynamic"

export default function Handler(props: unknown) {
  return <StackHandler fullPage app={stackServerApp} routeProps={props} />
}
