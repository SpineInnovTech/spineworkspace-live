import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';

import type { SlideManifestEntry } from '../src/.sdm/core/slidesManifest';
import {
  validateDeckCanon,
  validateMarketingCanon,
  validateSpeakerNotes,
  type CanonValidationIo,
} from './canonValidation';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '..');

function makeSlide(
  overrides: Partial<SlideManifestEntry> = {},
): SlideManifestEntry {
  return {
    id: 'slide-1',
    position: 1,
    filepath: 'src/pages/slides/Cover.tsx',
    title: 'SpineWorkspace',
    description: 'Cover',
    speakerNotes:
      '- Open with "Humans govern the business. AI helps the work."',
    ...overrides,
  };
}

function makeDeck(
  files: Record<string, string>,
  overrides?: {
    cover?: Partial<SlideManifestEntry>;
    closing?: Partial<SlideManifestEntry>;
    extraSlides?: Array<SlideManifestEntry>;
  },
): { slides: Array<SlideManifestEntry>; io: CanonValidationIo } {
  const cover = makeSlide({
    id: 'cover',
    position: 1,
    filepath: 'src/pages/slides/Cover.tsx',
    title: 'SpineWorkspace',
    description: 'Cover',
    speakerNotes:
      '- Open with the canonical positioning and explain the shared workspace first.',
    ...overrides?.cover,
  });
  const extras = overrides?.extraSlides ?? [];
  const closing = makeSlide({
    id: 'closing',
    position: 2 + extras.length,
    filepath: 'src/pages/slides/Closing.tsx',
    title: 'Start with one account',
    description: 'Close',
    speakerNotes:
      '- Close with a focused evaluation discussion; do not quote unapproved pricing plans, free trials, or SLA terms.',
    ...overrides?.closing,
  });

  const defaultFiles: Record<string, string> = {
    'src/pages/slides/Cover.tsx': `
      export default function Cover() {
        return (
          <div>
            <p>SpineWorkspace</p>
            <p>SPINE INNOVTECH</p>
            <h1>Humans govern the business. <span>AI helps the work.</span></h1>
            <p>The governed workspace where humans and AI share one view of the business.</p>
            <p>Source systems stay authoritative. Authority stays with people. Context stays with the work.</p>
          </div>
        );
      }
    `,
    'src/pages/slides/Closing.tsx': `
      export default function Closing() {
        return (
          <div>
            <img src="images/spine-logo-mark.png" alt="SpineWorkspace logo" />
            <p>Humans govern the business. AI helps the work. · Spine InnovTech</p>
          </div>
        );
      }
    `,
    ...files,
  };

  return {
    slides: [cover, ...extras, closing],
    io: {
      readFile: (relativePath) => defaultFiles[relativePath] ?? null,
    },
  };
}

describe('validateSpeakerNotes', () => {
  it('fails when speakerNotes is missing, empty, or whitespace-only', () => {
    const slides = [
      makeSlide({ position: 1, title: 'Missing', speakerNotes: undefined }),
      makeSlide({ position: 2, title: 'Empty', speakerNotes: '' }),
      makeSlide({ position: 3, title: 'Blank', speakerNotes: '   \n\t  ' }),
      makeSlide({ position: 4, title: 'Valid', speakerNotes: '- Good note.' }),
    ];

    const issues = validateSpeakerNotes(slides);
    assert.equal(issues.length, 3);
    assert.match(issues[0].message, /Slide 1 \("Missing"/);
    assert.match(issues[1].message, /Slide 2 \("Empty"/);
    assert.match(issues[2].message, /Slide 3 \("Blank"/);
  });
});

describe('validateMarketingCanon', () => {
  it('rejects spaced "Spine Workspace" in slide copy and speakerNotes', () => {
    const { slides, io } = makeDeck(
      {
        'src/pages/slides/Extra.tsx': `
          export default function Extra() {
            return <p>Welcome to Spine Workspace for enterprise teams.</p>;
          }
        `,
      },
      {
        extraSlides: [
          makeSlide({
            id: 'extra',
            position: 2,
            filepath: 'src/pages/slides/Extra.tsx',
            title: 'Spine Workspace overview',
            speakerNotes: '- Introduce Spine Workspace to the audience.',
          }),
        ],
      },
    );

    const issues = validateMarketingCanon(slides, io);
    assert.ok(
      issues.some((i) => i.message.includes('(manifest title)') && i.message.includes('Spine Workspace')),
    );
    assert.ok(
      issues.some((i) => i.message.includes('(speakerNotes)') && i.message.includes('Spine Workspace')),
    );
    assert.ok(
      issues.some((i) => i.message.includes('(slide copy)') && i.message.includes('Spine Workspace')),
    );
  });

  it('rejects legacy IntegrateWise and superseded headline phrasing', () => {
    const { slides, io } = makeDeck(
      {
        'src/pages/slides/Extra.tsx': `
          export default function Extra() {
            return <p>IntegrateWise: One workbench for people and AI.</p>;
          }
        `,
      },
      {
        extraSlides: [
          makeSlide({
            id: 'extra',
            position: 2,
            filepath: 'src/pages/slides/Extra.tsx',
            title: 'Overview',
            speakerNotes: '- Walk through the slide.',
          }),
        ],
      },
    );

    const issues = validateMarketingCanon(slides, io);
    assert.ok(issues.some((i) => i.message.includes('IntegrateWise')));
    assert.ok(
      issues.some((i) => i.message.includes('One workbench for people and AI')),
    );
  });

  it('rejects affirmative off-canon positioning while allowing explicit presenter negations', () => {
    const { slides, io } = makeDeck(
      {
        'src/pages/slides/Bad.tsx': `
          export default function Bad() {
            return <p>SpineWorkspace is your single source of truth and an unrestricted autonomous agent.</p>;
          }
        `,
      },
      {
        extraSlides: [
          makeSlide({
            id: 'bad',
            position: 2,
            filepath: 'src/pages/slides/Bad.tsx',
            title: 'Architecture',
            speakerNotes:
              '- Clarify that it is not a single source of truth or a universal integration service, and never an ambient gateway.',
          }),
        ],
      },
    );

    const issues = validateMarketingCanon(slides, io);
    assert.ok(
      issues.some((i) => i.message.includes('(slide copy)') && i.message.includes('single source of truth')),
    );
    assert.ok(
      issues.some((i) => i.message.includes('(slide copy)') && i.message.includes('unrestricted autonomous agent')),
    );
    assert.equal(
      issues.some((i) => i.message.includes('(speakerNotes)')),
      false,
      'Explicitly negated presenter guardrails in speakerNotes should pass',
    );
  });

  it('rejects unapproved pricing, free trials, certifications, and fabricated metrics', () => {
    const { slides, io } = makeDeck(
      {
        'src/pages/slides/Pricing.tsx': `
          export default function Pricing() {
            return (
              <div>
                <p>Starts at $49/month with a free trial and 99.99% SLA.</p>
                <p>SOC 2 Type II certified with 40% faster renewals.</p>
              </div>
            );
          }
        `,
      },
      {
        extraSlides: [
          makeSlide({
            id: 'pricing',
            position: 2,
            filepath: 'src/pages/slides/Pricing.tsx',
            title: 'Commercials',
            speakerNotes: '- Offer a free trial at $49/month.',
          }),
        ],
      },
    );

    const issues = validateMarketingCanon(slides, io);
    assert.ok(issues.some((i) => i.message.includes('$49/month')));
    assert.ok(issues.some((i) => i.message.includes('free trial')));
    assert.ok(issues.some((i) => i.message.includes('SOC 2 Type II certified')));
    assert.ok(issues.some((i) => i.message.includes('40% faster')));
  });

  it('requires illustrative-example disclaimer on slides with product UI images', () => {
    const { slides, io } = makeDeck(
      {
        'src/pages/slides/MissingDisclaimer.tsx': `
          export default function MissingDisclaimer() {
            return (
              <div>
                <img src="images/workbench-dashboard.png" alt="Workbench dashboard" />
              </div>
            );
          }
        `,
      },
      {
        extraSlides: [
          makeSlide({
            id: 'missing-disclaimer',
            position: 2,
            filepath: 'src/pages/slides/MissingDisclaimer.tsx',
            title: 'Workbench',
            speakerNotes: '- Preview the workbench.',
          }),
        ],
      },
    );

    const issues = validateMarketingCanon(slides, io);
    assert.ok(
      issues.some((i) => i.message.includes('Illustrative example · Fictional account scenario')),
    );
  });

  it('enforces founder story and evaluation-domain availability boundaries', () => {
    const { slides, io } = makeDeck(
      {
        'src/pages/slides/Story.tsx': `
          export default function Story() {
            return <p>Saved an $8M renewal across Sales, Finance, and Operations.</p>;
          }
        `,
      },
      {
        extraSlides: [
          makeSlide({
            id: 'story',
            position: 2,
            filepath: 'src/pages/slides/Story.tsx',
            title: 'Impact',
            speakerNotes: '- Share the $8M renewal story.',
          }),
        ],
      },
    );

    const issues = validateMarketingCanon(slides, io);
    assert.ok(
      issues.some((i) => i.message.includes('founder origin/experience')),
    );
    assert.ok(
      issues.some((i) => i.message.includes('not evidence of a SpineWorkspace customer result')),
    );
    assert.ok(
      issues.some((i) => i.message.includes('evaluation conversations')),
    );
  });

  it('passes cleanly on the current pitch deck manifest and slides', () => {
    const manifest = JSON.parse(
      readFileSync(
        path.join(projectRoot, 'src/data/slides-manifest.json'),
        'utf8',
      ),
    ) as Array<SlideManifestEntry>;

    const issues = validateDeckCanon(manifest, {
      readFile: (relativePath) => {
        try {
          return readFileSync(path.join(projectRoot, relativePath), 'utf8');
        } catch {
          return null;
        }
      },
    });

    assert.deepEqual(issues, []);
  });
});
