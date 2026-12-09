import type { SlideManifestEntry } from '../src/.sdm/core/slidesManifest';

export type CanonValidationIssue = {
  message: string;
};

export type CanonValidationIo = {
  readFile: (relativePath: string) => string | null;
};

type ForbiddenRule = {
  pattern: RegExp;
  reason: string;
};

const UNCONDITIONAL_FORBIDDEN_RULES: ReadonlyArray<ForbiddenRule> = [
  {
    pattern: /\bSpine\s+Workspace\b/i,
    reason:
      'Use one-word "SpineWorkspace" instead of spaced "Spine Workspace" (MARKETING_CANON.md §2).',
  },
  {
    pattern: /\bIntegrateWise\b/i,
    reason:
      'Remove legacy "IntegrateWise" reference; use "SpineWorkspace" or "Spine InnovTech" (MARKETING_CANON.md §2).',
  },
  {
    pattern: /\bOne\s+workbench\s+for\s+people\s+and\s+AI\b/i,
    reason:
      'Remove superseded positioning phrase "One workbench for people and AI" (MARKETING_CANON.md).',
  },
  {
    pattern: /\b(?:biological\s+spine|spinal\s+cord|vertebrae?)\b/i,
    reason:
      'Avoid anatomical or biological spine phrasing; "Spine" refers to connected business context (MARKETING_CANON.md §7).',
  },
];

const POSITIONING_BOUNDARY_RULES: ReadonlyArray<ForbiddenRule> = [
  {
    pattern: /\bsingle\s+source\s+of\s+truth\b/i,
    reason:
      'Do not position SpineWorkspace as a "single source of truth" (MARKETING_CANON.md §3).',
  },
  {
    pattern: /\buniversal\s+integration\s+service\b/i,
    reason:
      'Do not position SpineWorkspace as a "universal integration service" (MARKETING_CANON.md §3).',
  },
  {
    pattern: /\b(?:unrestricted|fully)\s+autonomous\s+agent\b/i,
    reason:
      'Do not position SpineWorkspace or the Twin as an unrestricted/fully autonomous agent (MARKETING_CANON.md §3).',
  },
  {
    pattern: /\bambient\s+gateway\b/i,
    reason:
      'Do not position SpineWorkspace as an "ambient gateway" into host files, models, or conversations (MARKETING_CANON.md §3).',
  },
];

const UNAPPROVED_COMMERCIAL_OR_RESULT_RULES: ReadonlyArray<ForbiddenRule> = [
  {
    pattern:
      /\$\s*\d+(?:,\d{3})*(?:\.\d+)?\s*(?:\/\s*(?:month|mo|year|yr|seat|user)\b|per\s+(?:month|year|seat|user)\b)/i,
    reason:
      'Do not include unapproved pricing plans or per-seat pricing figures (MARKETING_CANON.md §1, §6).',
  },
  {
    pattern:
      /\b(?:free\s+trials?|free\s+plans?|free\s+tier|no\s+credit\s+card|credit\s+card\s+required|\d+%\s+off|money[- ]back|99\.9\d*%\s*(?:uptime|SLA)|SLA\s+(?:guarantee|terms))\b/i,
    reason:
      'Do not quote unapproved free trials, discounts, credit-card terms, or SLA guarantees (MARKETING_CANON.md §6).',
  },
  {
    pattern:
      /\b(?:SOC\s*2(?:\s+Type\s+(?:I|II|1|2))?\s+(?:certified|compliant)|ISO\s*27001\s+(?:certified|compliant)|HIPAA\s+(?:certified|compliant)|FedRAMP\s+authorized|GDPR\s+certified)\b/i,
    reason:
      'Do not publish unverified compliance or certification claims (MARKETING_CANON.md §1, §6).',
  },
  {
    pattern:
      /\b\d+%\s+(?:faster|reduction|increase|improvement|savings|higher|lower|more\s+efficient|ROI)\b/i,
    reason:
      'Do not publish fabricated performance percentages or customer-outcome metrics (MARKETING_CANON.md §1, §7).',
  },
  {
    pattern: /\b\d+x\s+(?:faster|ROI|return|productivity)\b/i,
    reason:
      'Do not publish fabricated multiplier claims or customer-outcome metrics (MARKETING_CANON.md §1, §7).',
  },
];

const NEGATION_CLAUSE_PATTERN =
  /\b(?:not|never|isn't|is\s+not|are\s+not|aren't|cannot\s+be|no|without|avoid|do\s+not|don't)\b/i;

const PRESENTER_PROHIBITION_PATTERN =
  /\b(?:do\s+not|don't|never|avoid)\s+(?:quote|promise|promising|claim|claiming|offer|imply|implying)\b/i;

function decodeHtmlEntities(text: string): string {
  return text
    .replaceAll('&amp;', '&')
    .replaceAll('&middot;', '·')
    .replaceAll('&mdash;', '—')
    .replaceAll('&ndash;', '–')
    .replaceAll('&apos;', "'")
    .replaceAll('&quot;', '"')
    .replaceAll('&nbsp;', ' ');
}

function normalizeWhitespace(text: string): string {
  return text.replace(/\s+/g, ' ').trim();
}

export function extractSlideVisibleText(source: string): string {
  const withoutComments = source
    .replace(/\/\*[\s\S]*?\*\//g, ' ')
    .replace(/(^|[^:])\/\/[^\n]*/g, '$1 ');

  const textChunks: Array<string> = [];

  for (const match of withoutComments.matchAll(/>([^<>]+)</g)) {
    const raw = match[1];
    if (raw === undefined) {
      continue;
    }
    const cleaned = normalizeWhitespace(
      decodeHtmlEntities(raw.replace(/\{[^}]*\}/g, ' ')),
    );
    if (cleaned.length > 0) {
      textChunks.push(cleaned);
    }
  }

  for (const match of withoutComments.matchAll(
    /\balt\s*=\s*(?:"([^"]*)"|'([^']*)')/g,
  )) {
    const alt = match[1] ?? match[2] ?? '';
    const cleaned = normalizeWhitespace(decodeHtmlEntities(alt));
    if (cleaned.length > 0) {
      textChunks.push(cleaned);
    }
  }

  return normalizeWhitespace(textChunks.join(' '));
}

export function hasProductVisualImage(source: string): boolean {
  for (const match of source.matchAll(/<img\b([^>]*)>/gi)) {
    const attrs = match[1] ?? '';
    const isLogoSrc = /logo/i.test(attrs) && /src\s*=/i.test(attrs);
    const isLogoAlt = /\balt\s*=\s*["'][^"']*logo[^"']*["']/i.test(attrs);
    if (!isLogoSrc && !isLogoAlt) {
      return true;
    }
  }
  return false;
}

function leadingClause(text: string, matchIndex: number, maxWindow: number): string {
  const start = Math.max(0, matchIndex - maxWindow);
  const prefix = text.slice(start, matchIndex);
  const lastSentenceBreak = Math.max(
    prefix.lastIndexOf('.'),
    prefix.lastIndexOf('!'),
    prefix.lastIndexOf('?'),
    prefix.lastIndexOf('\n'),
  );
  return lastSentenceBreak >= 0 ? prefix.slice(lastSentenceBreak + 1) : prefix;
}

function findUnnegatedMatch(
  text: string,
  pattern: RegExp,
  negationPattern: RegExp | null,
  windowSize = 80,
): string | null {
  const flags = pattern.flags.includes('g') ? pattern.flags : `${pattern.flags}g`;
  const globalPattern = new RegExp(pattern.source, flags);
  for (const match of text.matchAll(globalPattern)) {
    const matched = match[0];
    const index = match.index ?? 0;
    if (negationPattern !== null) {
      const clause = leadingClause(text, index, windowSize);
      if (negationPattern.test(clause)) {
        continue;
      }
    }
    return matched;
  }
  return null;
}

function slideLabel(slide: SlideManifestEntry): string {
  return `Slide ${slide.position} ("${slide.title}", ${slide.filepath})`;
}

export function validateSpeakerNotes(
  slides: ReadonlyArray<SlideManifestEntry>,
): Array<CanonValidationIssue> {
  const issues: Array<CanonValidationIssue> = [];
  for (const slide of slides) {
    if (
      typeof slide.speakerNotes !== 'string' ||
      slide.speakerNotes.trim().length === 0
    ) {
      issues.push({
        message: `${slideLabel(slide)}: missing or empty speakerNotes — every slide must include presenter speaker notes.`,
      });
    }
  }
  return issues;
}

function checkTextAgainstRules(
  issues: Array<CanonValidationIssue>,
  label: string,
  surface: string,
  text: string,
  rules: ReadonlyArray<ForbiddenRule>,
  negationPattern: RegExp | null,
) {
  for (const rule of rules) {
    const matched = findUnnegatedMatch(text, rule.pattern, negationPattern);
    if (matched !== null) {
      issues.push({
        message: `${label} (${surface}): off-canon phrasing "${matched}" — ${rule.reason}`,
      });
    }
  }
}

export function validateMarketingCanon(
  slides: ReadonlyArray<SlideManifestEntry>,
  io: CanonValidationIo,
): Array<CanonValidationIssue> {
  const issues: Array<CanonValidationIssue> = [];
  const sortedSlides = [...slides].sort((a, b) => a.position - b.position);
  const slideTextByPosition = new Map<number, string>();

  for (const slide of sortedSlides) {
    const label = slideLabel(slide);
    const notes = slide.speakerNotes ?? '';

    // 1. Check manifest metadata & speaker notes
    checkTextAgainstRules(
      issues,
      label,
      'manifest title',
      slide.title,
      UNCONDITIONAL_FORBIDDEN_RULES,
      null,
    );
    checkTextAgainstRules(
      issues,
      label,
      'manifest description',
      slide.description,
      UNCONDITIONAL_FORBIDDEN_RULES,
      null,
    );
    checkTextAgainstRules(
      issues,
      label,
      'speakerNotes',
      notes,
      UNCONDITIONAL_FORBIDDEN_RULES,
      null,
    );

    checkTextAgainstRules(
      issues,
      label,
      'manifest title',
      slide.title,
      POSITIONING_BOUNDARY_RULES,
      null,
    );
    checkTextAgainstRules(
      issues,
      label,
      'manifest description',
      slide.description,
      POSITIONING_BOUNDARY_RULES,
      null,
    );
    checkTextAgainstRules(
      issues,
      label,
      'speakerNotes',
      notes,
      POSITIONING_BOUNDARY_RULES,
      NEGATION_CLAUSE_PATTERN,
    );

    checkTextAgainstRules(
      issues,
      label,
      'manifest title',
      slide.title,
      UNAPPROVED_COMMERCIAL_OR_RESULT_RULES,
      null,
    );
    checkTextAgainstRules(
      issues,
      label,
      'manifest description',
      slide.description,
      UNAPPROVED_COMMERCIAL_OR_RESULT_RULES,
      null,
    );
    checkTextAgainstRules(
      issues,
      label,
      'speakerNotes',
      notes,
      UNAPPROVED_COMMERCIAL_OR_RESULT_RULES,
      PRESENTER_PROHIBITION_PATTERN,
    );

    // 2. Check JSX slide copy when the file is readable
    if (slide.kind !== 'sdm') {
      const source = io.readFile(slide.filepath);
      if (source !== null) {
        const visibleText = extractSlideVisibleText(source);
        slideTextByPosition.set(slide.position, visibleText);

        checkTextAgainstRules(
          issues,
          label,
          'slide copy',
          visibleText,
          UNCONDITIONAL_FORBIDDEN_RULES,
          null,
        );
        checkTextAgainstRules(
          issues,
          label,
          'slide copy',
          visibleText,
          POSITIONING_BOUNDARY_RULES,
          NEGATION_CLAUSE_PATTERN,
        );
        checkTextAgainstRules(
          issues,
          label,
          'slide copy',
          visibleText,
          UNAPPROVED_COMMERCIAL_OR_RESULT_RULES,
          null,
        );

        // Illustrative example disclaimer on slides with product screenshots
        if (hasProductVisualImage(source)) {
          const hasIllustrative = /Illustrative example/i.test(visibleText);
          const hasFictional = /Fictional account scenario/i.test(visibleText);
          if (!hasIllustrative || !hasFictional) {
            issues.push({
              message: `${label}: product visual is missing the required "Illustrative example · Fictional account scenario" disclaimer (MARKETING_CANON.md §7).`,
            });
          }
        }

        // Founder story boundary (§5)
        const mentionsEightMillionInCopy = /\$8\s*(?:M|million)\b/i.test(
          visibleText,
        );
        const mentionsEightMillionInNotes = /\$8\s*(?:M|million)\b/i.test(notes);
        if (mentionsEightMillionInCopy && !/\bfounder\b/i.test(visibleText)) {
          issues.push({
            message: `${label} (slide copy): $8M renewal story must be explicitly framed as founder origin/experience (MARKETING_CANON.md §5).`,
          });
        }
        if (
          (mentionsEightMillionInCopy || mentionsEightMillionInNotes) &&
          notes.trim().length > 0 &&
          (!/\bfounder\b/i.test(notes) ||
            !/\bnot\b[^.\n]*\bcustomer\s+result\b/i.test(notes))
        ) {
          issues.push({
            message: `${label} (speakerNotes): $8M renewal story must clarify it is founder experience and not evidence of a SpineWorkspace customer result (MARKETING_CANON.md §5).`,
          });
        }

        // Evaluation-domain availability boundary (§6)
        const mentionsAllEvalDomains =
          /\bSales\b/i.test(visibleText) &&
          /\bFinance\b/i.test(visibleText) &&
          /\bOperations\b/i.test(visibleText);
        if (mentionsAllEvalDomains && !/\bevaluation\b/i.test(visibleText)) {
          issues.push({
            message: `${label} (slide copy): Sales, Finance, and Operations must be explicitly qualified as evaluation conversations, not implied general availability (MARKETING_CANON.md §6).`,
          });
        }
      }
    }
  }

  // 3. Deck-level canonical positioning anchors (MARKETING_CANON.md §2)
  if (sortedSlides.length > 0) {
    const coverSlide = sortedSlides[0];
    const coverText = slideTextByPosition.get(coverSlide.position);
    if (coverText !== undefined) {
      if (!coverText.includes('SpineWorkspace')) {
        issues.push({
          message: `${slideLabel(coverSlide)}: cover slide must display the one-word "SpineWorkspace" brand (MARKETING_CANON.md §2).`,
        });
      }
      if (!/Spine\s+InnovTech/i.test(coverText)) {
        issues.push({
          message: `${slideLabel(coverSlide)}: cover slide must identify the company as "Spine InnovTech" (MARKETING_CANON.md §2).`,
        });
      }
      if (
        !coverText.includes('Humans govern the business.') ||
        !coverText.includes('AI helps the work.')
      ) {
        issues.push({
          message: `${slideLabel(coverSlide)}: cover slide must include the canonical headline "Humans govern the business. AI helps the work." (MARKETING_CANON.md §2).`,
        });
      }
      if (
        !/\bgoverned\s+workspace\b/i.test(coverText) &&
        !/\bshare\s+one\s+view\s+of\s+the\s+business\b/i.test(coverText)
      ) {
        issues.push({
          message: `${slideLabel(coverSlide)}: cover slide must establish the shared governed workspace positioning first (MARKETING_CANON.md §2).`,
        });
      }
      const coverListsAllLayers =
        /\bFabric\b/.test(coverText) &&
        /\bRuntime\b/.test(coverText) &&
        /\bSpine\s+Network\b/.test(coverText);
      if (coverListsAllLayers) {
        issues.push({
          message: `${slideLabel(coverSlide)}: introduce the shared workspace before introducing Fabric, Workbench, Twin, Runtime, and Spine Network (MARKETING_CANON.md §2).`,
        });
      }
    }

    const closingSlide = sortedSlides[sortedSlides.length - 1];
    const closingText = slideTextByPosition.get(closingSlide.position);
    if (closingText !== undefined && sortedSlides.length > 1) {
      if (
        !closingText.includes('Humans govern the business.') ||
        !closingText.includes('AI helps the work.')
      ) {
        issues.push({
          message: `${slideLabel(closingSlide)}: closing slide must include the canonical statement "Humans govern the business. AI helps the work." (MARKETING_CANON.md §2).`,
        });
      }
      if (!/Spine\s+InnovTech/i.test(closingText)) {
        issues.push({
          message: `${slideLabel(closingSlide)}: closing slide must include "Spine InnovTech" (MARKETING_CANON.md §2).`,
        });
      }
    }

    const allSlideText = [...slideTextByPosition.values()].join(' ');
    if (
      slideTextByPosition.size > 0 &&
      (!allSlideText.includes('Source systems stay authoritative.') ||
        !allSlideText.includes('Authority stays with people.') ||
        !allSlideText.includes('Context stays with the work.'))
    ) {
      issues.push({
        message:
          'Deck positioning: missing canonical core principle "Source systems stay authoritative. Authority stays with people. Context stays with the work." (MARKETING_CANON.md §2).',
      });
    }
  }

  return issues;
}

export function validateDeckCanon(
  slides: ReadonlyArray<SlideManifestEntry>,
  io: CanonValidationIo,
): Array<CanonValidationIssue> {
  return [...validateSpeakerNotes(slides), ...validateMarketingCanon(slides, io)];
}
