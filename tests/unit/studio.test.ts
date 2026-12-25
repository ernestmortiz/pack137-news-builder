import { describe, expect, it } from 'vitest';
import { cleanTroopTrackHtml } from '../../src/core/clean-trooptrack';
import { EM_DASH, lintOutput } from '../../src/core/lint-output';
import {
  CARD_KIND_META,
  createEmptyCard,
  parseStudioDraft,
  serializeStudioDraft,
  studioReadTimeText,
  studioWordCount,
  type StudioCardKind,
  type StudioDocument,
} from '../../src/core/studio';
import { STUDIO_TEMPLATES } from '../../src/core/studio-templates';
import { renderStudio } from '../../src/templates/studio/render-studio';

describe('Studio templates & renderer', () => {
  it('renders every starter template with zero lintOutput violations', () => {
    for (const tpl of STUDIO_TEMPLATES) {
      const doc = tpl.build();
      const html = renderStudio(doc);
      expect(lintOutput(html, { monthly: true })).toEqual([]);
      expect(html).not.toContain(EM_DASH);
      expect(html).not.toContain('<!--');
      expect(html).not.toContain('v:roundrect');
      expect(html).not.toContain('display:none');
      expect(html).not.toContain('mso-hide');
      expect(html).not.toContain('&zwnj;');
      expect(studioWordCount(doc)).toBeGreaterThan(0);
      expect(studioReadTimeText(doc)).toMatch(/^About (a|an) \d+ minute read\.$/);
    }
  });

  it('renders every card kind cleanly in all 7 themes', () => {
    const kinds = Object.keys(CARD_KIND_META) as StudioCardKind[];
    const themes = ['standard', 'holiday', 'fall', 'camping', 'derby', 'spring', 'summer'] as const;
    for (const theme of themes) {
      const doc: StudioDocument = {
        kind: 'pack137-studio-draft',
        version: 2,
        theme,
        issue: 'Test Issue',
        cards: kinds.map((k) => createEmptyCard(k)),
      };
      const html = renderStudio(doc);
      expect(lintOutput(html, { monthly: true })).toEqual([]);
      if (theme === 'derby') {
        expect(html).toContain('table-layout:fixed');
      }
    }
  });

  it('renders equal side-by-side photo pairs with valign middle and 270px max width', () => {
    const card = createEmptyCard('den-spotlight');
    if (card.kind !== 'den-spotlight') throw new Error('expected den-spotlight');
    card.pairLeft = {
      url: 'https://styles.trooptrack.com/uploads/left.jpg',
      alt: 'Left scout photo',
      width: 270,
    };
    card.pairRight = {
      url: 'https://styles.trooptrack.com/uploads/right.jpg',
      alt: 'Right scout photo',
      width: 270,
    };
    const doc: StudioDocument = {
      kind: 'pack137-studio-draft',
      version: 2,
      theme: 'holiday',
      issue: 'December 2026',
      cards: [card],
    };
    const html = renderStudio(doc);
    expect(html).toContain('width="49%" valign="middle"');
    expect(html).toContain('max-width:270px');
    expect(lintOutput(html, { monthly: true })).toEqual([]);
  });

  it('round-trips draft JSON and rejects malformed input', () => {
    const first = STUDIO_TEMPLATES[0];
    if (!first) throw new Error('expected template');
    const doc = first.build();
    const roundTripped = parseStudioDraft(serializeStudioDraft(doc));
    expect(roundTripped).not.toBeNull();
    expect(roundTripped?.theme).toBe('holiday');
    expect(roundTripped?.cards.length).toBe(doc.cards.length);
    expect(parseStudioDraft('not json')).toBeNull();
    expect(parseStudioDraft('{"kind":"other"}')).toBeNull();
  });
});

describe('cleanTroopTrackHtml', () => {
  it('strips Froala/TroopTrack artifacts and restores responsive image styles', () => {
    const dirty =
      '<p id="isPasted"><a data-fr-linked="true" href="https://example.com">Link</a>' +
      '<img src="https://styles.trooptrack.com/uploads/pic.jpg" style="width: 300px;" class="fr-fic fr-dib" status="OK"></p>';
    const res = cleanTroopTrackHtml(dirty);
    expect(res.removedArtifacts).toBe(4);
    expect(res.fixedImages).toBeGreaterThanOrEqual(1);
    expect(res.html).not.toContain('fr-fic');
    expect(res.html).not.toContain('status="OK"');
    expect(res.html).not.toContain('isPasted');
    expect(res.html).not.toContain('data-fr-linked');
    expect(res.html).toContain('max-width:100%');
    expect(res.html).toContain('height:auto');
    expect(res.html).toContain('display:block');
    expect(res.html).toContain('alt="Pack 137 photo"');
  });

  it('strips HTML comments, MSO/VML blocks, hidden preheaders, and zero-width entities', () => {
    const dirty =
      '<!--[if mso]><noscript><xml><o:OfficeDocumentSettings><o:PixelsPerInch>96</o:PixelsPerInch></o:OfficeDocumentSettings></xml></noscript><![endif]-->' +
      '<!-- Preview text -->' +
      '<div style="display:none;mso-hide:all;">Hidden &#847;&zwnj;&nbsp;</div>' +
      '<!--[if mso]><v:roundrect href="https://example.org"><w:anchorlock/></v:roundrect><![endif]-->' +
      '<!--[if !mso]><!--><a href="https://example.org" style="border-radius:8px;">Click</a><!--<![endif]-->';
    const res = cleanTroopTrackHtml(dirty);
    expect(res.removedArtifacts).toBeGreaterThanOrEqual(4);
    expect(res.html).not.toContain('<!--');
    expect(res.html).not.toContain('v:roundrect');
    expect(res.html).not.toContain('o:OfficeDocumentSettings');
    expect(res.html).not.toContain('display:none');
    expect(res.html).not.toContain('&zwnj;');
    expect(res.html).toContain('border-radius:8px;');
    expect(res.html).toContain('<a href="https://example.org"');
  });
});
