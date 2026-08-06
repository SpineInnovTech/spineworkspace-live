import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it } from "vitest"
import { CustomerZeroWorkbench } from "@/components/customer-zero/customer-zero-workbench"

describe("Customer Zero Workbench", () => {
  it("opens on the cross-domain operating view", () => {
    render(<CustomerZeroWorkbench embedded />)

    expect(
      screen.getByRole("heading", { name: "Customer Zero Workbench" }),
    ).toBeInTheDocument()
    expect(screen.getByText("How IntegrateWise is operating today")).toBeInTheDocument()
    expect(screen.queryByText("GTM Command Center")).not.toBeInTheDocument()
    expect(screen.getByText("Website narrative refresh")).toBeInTheDocument()
  })

  it("opens Content Studio and previews a presentation", async () => {
    const user = userEvent.setup()
    render(<CustomerZeroWorkbench embedded />)

    await user.click(screen.getByRole("button", { name: "Content Studio" }))
    await user.click(screen.getByRole("button", { name: /Design-partner sales deck/ }))

    expect(screen.getByRole("heading", { name: "Design-partner sales deck" })).toBeInTheDocument()
    expect(screen.getByText("Slide 1 — The operating gap")).toBeInTheDocument()
  })

  it("filters the priority queue to one workspace", async () => {
    const user = userEvent.setup()
    render(<CustomerZeroWorkbench embedded />)

    await user.selectOptions(screen.getByLabelText("Domain"), "Technology")

    expect(screen.getByText("Spine schema migration")).toBeInTheDocument()
    expect(screen.queryByText("Website narrative refresh")).not.toBeInTheDocument()
  })

  it("opens exact approval evidence", async () => {
    const user = userEvent.setup()
    render(<CustomerZeroWorkbench embedded />)

    await user.click(screen.getByRole("button", { name: "Review approval" }))

    expect(screen.getByRole("dialog", { name: "Approval review" })).toBeInTheDocument()
    expect(screen.getByText("Partner Onboarding DB (Drive)")).toBeInTheDocument()
    expect(screen.getByText("v1.3")).toBeInTheDocument()
  })

  it("can hide and restore the Twin pane", async () => {
    const user = userEvent.setup()
    render(<CustomerZeroWorkbench embedded />)

    await user.click(screen.getByRole("button", { name: "Hide Twin" }))
    expect(screen.queryByRole("complementary", { name: "Twin" })).not.toBeInTheDocument()

    await user.click(screen.getByRole("button", { name: "Show Twin" }))
    expect(screen.getByRole("complementary", { name: "Twin" })).toBeInTheDocument()
  })
})
