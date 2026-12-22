import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { lintOutput } from '../../core/lint-output';
import type { PackSettings } from '../../core/settings';
import {
  CARD_KIND_META,
  cardSummaryTitle,
  createEmptyCard,
  duplicateCard,
  parseStudioDraft,
  serializeStudioDraft,
  studioReadTimeText,
  studioWordCount,
  type StudioCard,
  type StudioCardKind,
  type StudioDocument,
} from '../../core/studio';
import { STUDIO_TEMPLATES } from '../../core/studio-templates';
import { renderStudio } from '../../templates/studio/render-studio';
import { previewDocument } from '../preview';
import { CardInspector } from './CardInspector';

const STORAGE_KEY = 'pack137:studio-draft-v2';

const ADDABLE_KINDS: StudioCardKind[] = [
  'story',
  'den-spotlight',
  'service-recap',
  'stats',
  'directory',
  'dates',
  'horizon',
  'photo-ask',
  'feedback',
  'masthead',
  'footer',
];

interface Props {
  getSettings: () => PackSettings;
}

function loadSavedDoc(): StudioDocument | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? parseStudioDraft(raw) : null;
  } catch {
    return null;
  }
}

function saveDoc(doc: StudioDocument): void {
  try {
    localStorage.setItem(STORAGE_KEY, serializeStudioDraft(doc));
  } catch {
    // Ignore quota/storage errors in private browsing.
  }
}

export function StudioApp({ getSettings }: Props) {
  const [doc, setDoc] = useState<StudioDocument | null>(() => loadSavedDoc());
  const [history, setHistory] = useState<{ past: StudioDocument[]; future: StudioDocument[] }>({
    past: [],
    future: [],
  });
  const [selectedId, setSelectedId] = useState<string>('');
  const [previewWidth, setPreviewWidth] = useState<360 | 390 | 600>(600);
  const [showAddMenu, setShowAddMenu] = useState(false);
  const [showTemplates, setShowTemplates] = useState(() => loadSavedDoc() === null);
  const [showCode, setShowCode] = useState(false);
  const [copyLabel, setCopyLabel] = useState('Copy HTML for TroopTrack');
  const [savedAt, setSavedAt] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (doc && !doc.cards.some((c) => c.id === selectedId)) {
      setSelectedId(doc.cards[0]?.id ?? '');
    }
  }, [doc, selectedId]);

  useEffect(() => {
    if (!doc) return;
    const timer = window.setTimeout(() => {
      saveDoc(doc);
      const t = new Date();
      setSavedAt(
        t.toLocaleTimeString([], {
          hour: 'numeric',
          minute: '2-digit',
        }),
      );
    }, 350);
    return () => window.clearTimeout(timer);
  }, [doc]);

  function commit(next: StudioDocument) {
    if (doc) {
      setHistory((h) => ({ past: [...h.past.slice(-24), doc], future: [] }));
    }
    setDoc(next);
  }

  function startTemplate(next: StudioDocument) {
    setHistory({ past: [], future: [] });
    setDoc(next);
    setSelectedId(next.cards[0]?.id ?? '');
    setShowTemplates(false);
    setShowAddMenu(false);
    saveDoc(next);
  }

  function undo() {
    setHistory((h) => {
      const prev = h.past[h.past.length - 1];
      if (!prev || !doc) return h;
      setDoc(prev);
      return { past: h.past.slice(0, -1), future: [doc, ...h.future] };
    });
  }

  function redo() {
    setHistory((h) => {
      const next = h.future[0];
      if (!next || !doc) return h;
      setDoc(next);
      return { past: [...h.past, doc], future: h.future.slice(1) };
    });
  }

  function updateCard(updated: StudioCard) {
    if (!doc) return;
    commit({
      ...doc,
      issue: updated.kind === 'masthead' ? updated.issue : doc.issue,
      cards: doc.cards.map((c) => (c.id === updated.id ? updated : c)),
    });
  }

  function moveCard(index: number, delta: -1 | 1) {
    if (!doc) return;
    const target = index + delta;
    if (target < 0 || target >= doc.cards.length) return;
    const next = [...doc.cards];
    const [item] = next.splice(index, 1);
    if (!item) return;
    next.splice(target, 0, item);
    commit({ ...doc, cards: next });
  }

  function removeCard(id: string) {
    if (!doc || doc.cards.length <= 1) return;
    const remaining = doc.cards.filter((c) => c.id !== id);
    commit({ ...doc, cards: remaining });
    if (selectedId === id) setSelectedId(remaining[0]?.id ?? '');
  }

  function dupCard(index: number) {
    if (!doc) return;
    const source = doc.cards[index];
    if (!source) return;
    const copy = duplicateCard(source);
    const next = [...doc.cards];
    next.splice(index + 1, 0, copy);
    commit({ ...doc, cards: next });
    setSelectedId(copy.id);
  }

  function addCard(kind: StudioCardKind) {
    if (!doc) return;
    const card = createEmptyCard(kind);
    const footerIdx = doc.cards.findIndex((c) => c.kind === 'footer');
    const next = [...doc.cards];
    if (footerIdx >= 0 && kind !== 'footer') next.splice(footerIdx, 0, card);
    else next.push(card);
    commit({ ...doc, cards: next });
    setSelectedId(card.id);
    setShowAddMenu(false);
  }

  function downloadDraft() {
    if (!doc) return;
    const blob = new Blob([serializeStudioDraft(doc)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const slug =
      doc.issue
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '') || 'draft';
    a.href = url;
    a.download = `pack137-studio-${slug}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  function openDraftFile(file: File | undefined) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const parsed = parseStudioDraft(String(reader.result));
      if (parsed) startTemplate(parsed);
    };
    reader.readAsText(file);
  }

  const outputHtml = useMemo(() => {
    if (!doc) return '';
    return renderStudio(doc, getSettings());
  }, [doc, getSettings]);

  const lintIssues = useMemo(() => {
    if (!outputHtml) return [];
    return lintOutput(outputHtml, { monthly: true });
  }, [outputHtml]);

  const previewSrcDoc = useMemo(() => {
    if (!outputHtml) return '';
    return previewDocument(outputHtml);
  }, [outputHtml]);

  async function copyHtml() {
    try {
      await navigator.clipboard.writeText(outputHtml);
      setCopyLabel('Copied!');
      window.setTimeout(() => setCopyLabel('Copy HTML for TroopTrack'), 2000);
    } catch {
      setShowCode(true);
      setCopyLabel('Select & copy below');
      window.setTimeout(() => setCopyLabel('Copy HTML for TroopTrack'), 2500);
    }
  }

  if (!doc || showTemplates) {
    return (
      <div class="st-welcome">
        <div class="st-welcome-head">
          <div>
            <h2>Start a compliant newsletter in one click</h2>
            <p class="st-muted">
              Pick a ready-made Pack 137 layout below. Every template produces TroopTrack-safe HTML
              automatically with zero coding required.
            </p>
          </div>
          {doc && (
            <button type="button" class="st-btn" onClick={() => setShowTemplates(false)}>
              Back to current draft
            </button>
          )}
        </div>

        <div class="st-template-grid">
          {STUDIO_TEMPLATES.map((tpl) => (
            <button
              key={tpl.id}
              type="button"
              class="st-template-card"
              onClick={() => startTemplate(tpl.build())}
            >
              <span class="st-template-badge">{tpl.badge}</span>
              <h3>{tpl.name}</h3>
              <p>{tpl.description}</p>
              <span class="st-template-cta">Use this template &rarr;</span>
            </button>
          ))}
        </div>

        <div class="st-welcome-foot">
          <button type="button" class="st-btn" onClick={() => fileRef.current?.click()}>
            Open saved draft (.json)
          </button>
          <input
            ref={fileRef}
            type="file"
            accept=".json,application/json"
            hidden
            onChange={(e) => openDraftFile((e.target as HTMLInputElement).files?.[0])}
          />
        </div>
      </div>
    );
  }

  const selectedCard = doc.cards.find((c) => c.id === selectedId) ?? doc.cards[0];
  const words = studioWordCount(doc);
  const readTime = studioReadTimeText(doc);

  return (
    <div class="st-shell">
      {/* Top Studio toolbar */}
      <div class="st-toolbar">
        <div class="st-toolbar-left">
          <button type="button" class="st-btn" onClick={() => setShowTemplates(true)}>
            Templates
          </button>
          <div class="st-segmented" role="group" aria-label="Newsletter theme">
            <button
              type="button"
              class={`st-seg-btn ${doc.theme === 'standard' ? 'is-active' : ''}`}
              onClick={() => commit({ ...doc, theme: 'standard' })}
            >
              Standard
            </button>
            <button
              type="button"
              class={`st-seg-btn ${doc.theme === 'holiday' ? 'is-active' : ''}`}
              onClick={() => commit({ ...doc, theme: 'holiday' })}
            >
              Holiday Edition
            </button>
          </div>
          <button
            type="button"
            class="st-btn"
            disabled={history.past.length === 0}
            onClick={undo}
            title="Undo"
          >
            Undo
          </button>
          <button
            type="button"
            class="st-btn"
            disabled={history.future.length === 0}
            onClick={redo}
            title="Redo"
          >
            Redo
          </button>
        </div>

        <div class="st-toolbar-right">
          <span class="st-meta">
            {readTime} ({words} words){savedAt ? ` \u00b7 Saved ${savedAt}` : ''}
          </span>
          <span class={`st-compliance ${lintIssues.length === 0 ? 'is-ok' : 'is-warn'}`}>
            {lintIssues.length === 0
              ? 'Compliant'
              : `${lintIssues.length} issue${lintIssues.length === 1 ? '' : 's'}`}
          </span>
          <button type="button" class="st-btn" onClick={downloadDraft}>
            Save draft
          </button>
          <button type="button" class="st-btn" onClick={() => setShowCode((v) => !v)}>
            {showCode ? 'Hide HTML' : 'Show HTML'}
          </button>
          <button type="button" class="st-btn st-btn-primary" onClick={copyHtml}>
            {copyLabel}
          </button>
        </div>
      </div>

      {lintIssues.length > 0 && (
        <div class="st-alert">
          <strong>Checks to review:</strong> {lintIssues.join('; ')}
        </div>
      )}

      {showCode && (
        <div class="st-code-drawer">
          <textarea class="st-textarea st-mono" rows={8} readOnly value={outputHtml} />
        </div>
      )}

      {/* 3-pane Studio workspace */}
      <div class="st-grid">
        {/* Left rail: Section list */}
        <aside class="st-pane st-sections">
          <div class="st-pane-head">
            <h3>Sections</h3>
            <button
              type="button"
              class="st-mini-btn st-mini-primary"
              onClick={() => setShowAddMenu((v) => !v)}
            >
              {showAddMenu ? 'Close' : '+ Add'}
            </button>
          </div>

          {showAddMenu && (
            <div class="st-add-menu">
              {ADDABLE_KINDS.map((kind) => (
                <button key={kind} type="button" class="st-add-item" onClick={() => addCard(kind)}>
                  <strong>{CARD_KIND_META[kind].label}</strong>
                  <span>{CARD_KIND_META[kind].description}</span>
                </button>
              ))}
            </div>
          )}

          <div class="st-card-list">
            {doc.cards.map((card, idx) => (
              <div
                key={card.id}
                class={`st-card-item ${card.id === selectedCard?.id ? 'is-selected' : ''} ${card.enabled ? '' : 'is-hidden'}`}
              >
                <button type="button" class="st-card-select" onClick={() => setSelectedId(card.id)}>
                  <span class="st-card-kind">{CARD_KIND_META[card.kind].label}</span>
                  <span class="st-card-name">{cardSummaryTitle(card)}</span>
                </button>
                <div class="st-card-controls">
                  <button
                    type="button"
                    class="st-icon-btn"
                    aria-label="Move up"
                    disabled={idx === 0}
                    onClick={() => moveCard(idx, -1)}
                  >
                    &uarr;
                  </button>
                  <button
                    type="button"
                    class="st-icon-btn"
                    aria-label="Move down"
                    disabled={idx === doc.cards.length - 1}
                    onClick={() => moveCard(idx, 1)}
                  >
                    &darr;
                  </button>
                  <button
                    type="button"
                    class="st-icon-btn"
                    aria-label={card.enabled ? 'Hide section' : 'Show section'}
                    onClick={() => updateCard({ ...card, enabled: !card.enabled })}
                  >
                    {card.enabled ? 'On' : 'Off'}
                  </button>
                  <button
                    type="button"
                    class="st-icon-btn"
                    aria-label="Duplicate section"
                    onClick={() => dupCard(idx)}
                  >
                    +
                  </button>
                  <button
                    type="button"
                    class="st-icon-btn st-danger"
                    aria-label="Remove section"
                    disabled={doc.cards.length <= 1}
                    onClick={() => removeCard(card.id)}
                  >
                    &times;
                  </button>
                </div>
              </div>
            ))}
          </div>
        </aside>

        {/* Center stage: Single live email preview */}
        <section class="st-pane st-preview-pane">
          <div class="st-pane-head">
            <h3>Live preview</h3>
            <div class="st-segmented" role="group" aria-label="Preview width">
              {([360, 390, 600] as const).map((w) => (
                <button
                  key={w}
                  type="button"
                  class={`st-seg-btn ${previewWidth === w ? 'is-active' : ''}`}
                  onClick={() => setPreviewWidth(w)}
                >
                  {w}px
                </button>
              ))}
            </div>
          </div>
          <div class="st-preview-stage">
            <iframe
              title="Live newsletter preview"
              sandbox=""
              srcDoc={previewSrcDoc}
              class="st-preview-frame"
              style={{ width: `${previewWidth}px` }}
            />
          </div>
        </section>

        {/* Right rail: Focused inspector */}
        <aside class="st-pane st-inspector">
          <div class="st-pane-head">
            <h3>{selectedCard ? CARD_KIND_META[selectedCard.kind].label : 'Edit section'}</h3>
          </div>
          {selectedCard && <CardInspector card={selectedCard} onChange={updateCard} />}
        </aside>
      </div>
    </div>
  );
}
