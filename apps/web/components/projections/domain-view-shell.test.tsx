// @vitest-environment jsdom

import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { getProjection } from '@/lib/projection-registry/registry'
import { DomainViewShell } from './domain-view-shell'

describe('DomainViewShell', () => {
  it('renders an operational view, canvas, and execution modes for a donor-backed projection', () => {
    const projection = getProjection('sales')
    const view = projection.views.find((candidate) => candidate.path === 'pipeline')!

    render(<DomainViewShell projection={projection} view={view} />)

    expect(screen.getByRole('heading', { name: 'Pipeline' })).toBeTruthy()
    expect(screen.getByText(/shell preview/i)).toBeTruthy()
    expect(screen.getByRole('tab', { name: /view/i })).toBeTruthy()
    expect(screen.getByRole('tab', { name: /canvas/i })).toBeTruthy()
    expect(screen.getByRole('tab', { name: /execution/i })).toBeTruthy()
    expect(screen.getByText(/integratewise\/iw-spine-network-mcp/i)).toBeTruthy()
  })
})
