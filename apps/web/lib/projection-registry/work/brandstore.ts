import type { ProjectionManifest } from '../types'

export const brandstore: ProjectionManifest = {
  id: 'brandstore',
  host: 'brandstore',
  name: 'Brand Store',
  description: 'Brand Store — brand assets, guidelines, templates',
  icon: 'Palette',
  color: '#D946EF',
  views: [
    { id: 'assets', label: 'Brand Assets', path: 'assets', icon: 'Image', kind: 'table', entity: 'asset', description: 'Logos, images, media' },
    { id: 'guidelines', label: 'Brand Guidelines', path: 'guidelines', icon: 'FileText', kind: 'canvas', entity: 'guideline', description: 'Brand standards' },
    { id: 'templates', label: 'Templates', path: 'templates', icon: 'Layout', kind: 'table', entity: 'template', description: 'Branded templates' },
  ],
  skills: [
    { id: 'brand-check', label: 'Brand Check', capabilityRef: 'twin.brand-check', description: 'Check content against brand guidelines' },
  ],
  agents: [
    { id: 'brand-twin', label: 'Brand Twin', capabilityRef: 'twin.brand', description: 'Brand consistency intelligence' },
  ],
  workflows: [
    { id: 'asset-approval', label: 'Asset Approval', trigger: 'manual', description: 'Brand asset approval workflow' },
  ],
  capabilityRefs: ['marketing.*', 'knowledge.*'],
  roleRules: ['brand', 'marketing', 'design'],
  industryRules: [],
}
