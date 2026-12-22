import {
  makeId,
  type StudioCard,
  type StudioDateItem,
  type StudioDirectoryEntry,
  type StudioPhotoRef,
  type StudioQuote,
  type StudioRow,
  type StudioStat,
} from '../../core/studio';

interface Props {
  card: StudioCard;
  onChange: (next: StudioCard) => void;
}

function PhotoFields({
  label,
  value,
  onChange,
  showCaption = false,
  defaultWidth = 552,
}: {
  label: string;
  value: StudioPhotoRef;
  onChange: (next: StudioPhotoRef) => void;
  showCaption?: boolean;
  defaultWidth?: number;
}) {
  return (
    <div class="st-group">
      <div class="st-group-title">{label}</div>
      <label class="st-label">
        Image URL (from TroopTrack)
        <input
          class="st-input"
          type="url"
          placeholder="https://styles.trooptrack.com/uploads/..."
          value={value.url}
          onInput={(e) => onChange({ ...value, url: (e.target as HTMLInputElement).value })}
        />
      </label>
      <label class="st-label">
        Alt text (describe the scene, never name children)
        <input
          class="st-input"
          type="text"
          placeholder="Cub Scouts holding a pack banner"
          value={value.alt}
          onInput={(e) => onChange({ ...value, alt: (e.target as HTMLInputElement).value })}
        />
      </label>
      <div class="st-row-2">
        <label class="st-label">
          Width (px)
          <input
            class="st-input"
            type="number"
            min={120}
            max={600}
            value={value.width || defaultWidth}
            onInput={(e) =>
              onChange({
                ...value,
                width: Number((e.target as HTMLInputElement).value) || defaultWidth,
              })
            }
          />
        </label>
        {showCaption && (
          <label class="st-label">
            Caption (optional)
            <input
              class="st-input"
              type="text"
              value={value.caption ?? ''}
              onInput={(e) => onChange({ ...value, caption: (e.target as HTMLInputElement).value })}
            />
          </label>
        )}
      </div>
    </div>
  );
}

function QuotesEditor({
  quotes,
  onChange,
}: {
  quotes: StudioQuote[];
  onChange: (next: StudioQuote[]) => void;
}) {
  return (
    <div class="st-group">
      <div class="st-group-head">
        <span class="st-group-title">Quotes</span>
        <button
          type="button"
          class="st-mini-btn"
          onClick={() =>
            onChange([...quotes, { id: makeId('q'), text: '', attribution: '', italic: true }])
          }
        >
          + Add quote
        </button>
      </div>
      {quotes.map((q, idx) => (
        <div class="st-subcard" key={q.id}>
          <textarea
            class="st-textarea"
            rows={2}
            placeholder="Quote text"
            value={q.text}
            onInput={(e) => {
              const next = [...quotes];
              next[idx] = { ...q, text: (e.target as HTMLTextAreaElement).value };
              onChange(next);
            }}
          />
          <div class="st-row-2 st-mt-6">
            <input
              class="st-input"
              type="text"
              placeholder="Who said it"
              value={q.attribution}
              onInput={(e) => {
                const next = [...quotes];
                next[idx] = { ...q, attribution: (e.target as HTMLInputElement).value };
                onChange(next);
              }}
            />
            <div class="st-inline-actions">
              <label class="st-check">
                <input
                  type="checkbox"
                  checked={q.italic}
                  onChange={(e) => {
                    const next = [...quotes];
                    next[idx] = { ...q, italic: (e.target as HTMLInputElement).checked };
                    onChange(next);
                  }}
                />
                Italic
              </label>
              <button
                type="button"
                class="st-mini-btn st-danger"
                onClick={() => onChange(quotes.filter((_, i) => i !== idx))}
              >
                Remove
              </button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

function DateItemsEditor({
  items,
  onChange,
}: {
  items: StudioDateItem[];
  onChange: (next: StudioDateItem[]) => void;
}) {
  return (
    <div class="st-group">
      <div class="st-group-head">
        <span class="st-group-title">Dates</span>
        <button
          type="button"
          class="st-mini-btn"
          onClick={() =>
            onChange([
              ...items,
              { id: makeId('dt'), dateLabel: '', title: '', url: '', tag: '', detail: '' },
            ])
          }
        >
          + Add date
        </button>
      </div>
      {items.map((item, idx) => (
        <div class="st-subcard" key={item.id}>
          <div class="st-row-2">
            <input
              class="st-input"
              type="text"
              placeholder="Sat Jan 23"
              value={item.dateLabel}
              onInput={(e) => {
                const next = [...items];
                next[idx] = { ...item, dateLabel: (e.target as HTMLInputElement).value };
                onChange(next);
              }}
            />
            <input
              class="st-input"
              type="text"
              placeholder="Tag (e.g. Volunteers needed)"
              value={item.tag}
              onInput={(e) => {
                const next = [...items];
                next[idx] = { ...item, tag: (e.target as HTMLInputElement).value };
                onChange(next);
              }}
            />
          </div>
          <input
            class="st-input st-mt-6"
            type="text"
            placeholder="Event title"
            value={item.title}
            onInput={(e) => {
              const next = [...items];
              next[idx] = { ...item, title: (e.target as HTMLInputElement).value };
              onChange(next);
            }}
          />
          <input
            class="st-input st-mt-6"
            type="url"
            placeholder="Event link (optional)"
            value={item.url}
            onInput={(e) => {
              const next = [...items];
              next[idx] = { ...item, url: (e.target as HTMLInputElement).value };
              onChange(next);
            }}
          />
          <input
            class="st-input st-mt-6"
            type="text"
            placeholder="Short detail (time, location, RSVP cutoff)"
            value={item.detail}
            onInput={(e) => {
              const next = [...items];
              next[idx] = { ...item, detail: (e.target as HTMLInputElement).value };
              onChange(next);
            }}
          />
          <div class="st-right st-mt-6">
            <button
              type="button"
              class="st-mini-btn st-danger"
              onClick={() => onChange(items.filter((_, i) => i !== idx))}
            >
              Remove
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}

export function CardInspector({ card, onChange }: Props) {
  switch (card.kind) {
    case 'masthead':
      return (
        <div class="st-inspector-body">
          <label class="st-label">
            Eyebrow
            <input
              class="st-input"
              value={card.eyebrow}
              onInput={(e) => onChange({ ...card, eyebrow: (e.target as HTMLInputElement).value })}
            />
          </label>
          <label class="st-label">
            Newsletter title
            <input
              class="st-input"
              value={card.title}
              onInput={(e) => onChange({ ...card, title: (e.target as HTMLInputElement).value })}
            />
          </label>
          <label class="st-label">
            Issue label (e.g. December 2026)
            <input
              class="st-input"
              value={card.issue}
              onInput={(e) => onChange({ ...card, issue: (e.target as HTMLInputElement).value })}
            />
          </label>
          <div class="st-group">
            <div class="st-group-title">Animated banner GIF (optional)</div>
            <input
              class="st-input"
              type="url"
              placeholder="https://styles.trooptrack.com/uploads/pack137-holiday-banner.gif"
              value={card.bannerUrl}
              onInput={(e) =>
                onChange({ ...card, bannerUrl: (e.target as HTMLInputElement).value })
              }
            />
            <input
              class="st-input st-mt-6"
              type="text"
              placeholder="Banner alt text"
              value={card.bannerAlt}
              onInput={(e) =>
                onChange({ ...card, bannerAlt: (e.target as HTMLInputElement).value })
              }
            />
          </div>
          <label class="st-label">
            Summary line (shown under banner and in inbox preview)
            <input
              class="st-input"
              value={card.summary}
              onInput={(e) => onChange({ ...card, summary: (e.target as HTMLInputElement).value })}
            />
          </label>
          <label class="st-label">
            Greeting
            <input
              class="st-input"
              value={card.greeting}
              onInput={(e) => onChange({ ...card, greeting: (e.target as HTMLInputElement).value })}
            />
          </label>
          <label class="st-label">
            Intro paragraph
            <textarea
              class="st-textarea"
              rows={4}
              value={card.intro}
              onInput={(e) => onChange({ ...card, intro: (e.target as HTMLTextAreaElement).value })}
            />
          </label>
        </div>
      );

    case 'story':
      return (
        <div class="st-inspector-body">
          <div class="st-row-2">
            <label class="st-label">
              Badge label
              <input
                class="st-input"
                value={card.badge}
                onInput={(e) => onChange({ ...card, badge: (e.target as HTMLInputElement).value })}
              />
            </label>
            <label class="st-label">
              Title
              <input
                class="st-input"
                value={card.title}
                onInput={(e) => onChange({ ...card, title: (e.target as HTMLInputElement).value })}
              />
            </label>
          </div>
          <div class="st-group">
            <div class="st-group-head">
              <span class="st-group-title">Paragraphs</span>
              <button
                type="button"
                class="st-mini-btn"
                onClick={() => onChange({ ...card, paragraphs: [...card.paragraphs, ''] })}
              >
                + Add paragraph
              </button>
            </div>
            {card.paragraphs.map((p, idx) => (
              <div class="st-subcard" key={idx}>
                <textarea
                  class="st-textarea"
                  rows={3}
                  value={p}
                  onInput={(e) => {
                    const next = [...card.paragraphs];
                    next[idx] = (e.target as HTMLTextAreaElement).value;
                    onChange({ ...card, paragraphs: next });
                  }}
                />
                {card.paragraphs.length > 1 && (
                  <div class="st-right st-mt-6">
                    <button
                      type="button"
                      class="st-mini-btn st-danger"
                      onClick={() =>
                        onChange({
                          ...card,
                          paragraphs: card.paragraphs.filter((_, i) => i !== idx),
                        })
                      }
                    >
                      Remove
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
          <PhotoFields
            label="Photo or GIF (optional)"
            value={card.photo}
            showCaption
            onChange={(photo) => onChange({ ...card, photo })}
          />
          <div class="st-group">
            <div class="st-group-title">Highlight callout box (optional)</div>
            <select
              class="st-input"
              value={card.calloutTone}
              onChange={(e) =>
                onChange({
                  ...card,
                  calloutTone: (e.target as HTMLSelectElement).value as
                    'none' | 'lavender' | 'goldPale',
                })
              }
            >
              <option value="none">No callout box</option>
              <option value="lavender">Lavender panel</option>
              <option value="goldPale">Soft gold panel</option>
            </select>
            {card.calloutTone !== 'none' && (
              <>
                <input
                  class="st-input st-mt-6"
                  placeholder="Callout heading"
                  value={card.calloutTitle}
                  onInput={(e) =>
                    onChange({ ...card, calloutTitle: (e.target as HTMLInputElement).value })
                  }
                />
                <textarea
                  class="st-textarea st-mt-6"
                  rows={2}
                  placeholder="Callout text"
                  value={card.calloutText}
                  onInput={(e) =>
                    onChange({ ...card, calloutText: (e.target as HTMLTextAreaElement).value })
                  }
                />
              </>
            )}
          </div>
          <div class="st-row-2">
            <label class="st-label">
              Button label (optional)
              <input
                class="st-input"
                value={card.buttonLabel}
                onInput={(e) =>
                  onChange({ ...card, buttonLabel: (e.target as HTMLInputElement).value })
                }
              />
            </label>
            <label class="st-label">
              Button URL
              <input
                class="st-input"
                type="url"
                value={card.buttonUrl}
                onInput={(e) =>
                  onChange({ ...card, buttonUrl: (e.target as HTMLInputElement).value })
                }
              />
            </label>
          </div>
        </div>
      );

    case 'den-spotlight':
      return (
        <div class="st-inspector-body">
          <div class="st-row-2">
            <label class="st-label">
              Badge
              <input
                class="st-input"
                value={card.badge}
                onInput={(e) => onChange({ ...card, badge: (e.target as HTMLInputElement).value })}
              />
            </label>
            <label class="st-label">
              Title
              <input
                class="st-input"
                value={card.title}
                onInput={(e) => onChange({ ...card, title: (e.target as HTMLInputElement).value })}
              />
            </label>
          </div>
          <div class="st-group">
            <div class="st-group-title">Animated spotlight GIF (optional)</div>
            <input
              class="st-input"
              type="url"
              placeholder="https://styles.trooptrack.com/uploads/pack137-den-spotlight.gif"
              value={card.spotlightUrl}
              onInput={(e) =>
                onChange({ ...card, spotlightUrl: (e.target as HTMLInputElement).value })
              }
            />
            <input
              class="st-input st-mt-6"
              placeholder="Spotlight alt text"
              value={card.spotlightAlt}
              onInput={(e) =>
                onChange({ ...card, spotlightAlt: (e.target as HTMLInputElement).value })
              }
            />
          </div>
          <PhotoFields
            label="Hero photo"
            value={card.heroPhoto}
            onChange={(heroPhoto) => onChange({ ...card, heroPhoto })}
          />
          <label class="st-label">
            Intro paragraph
            <textarea
              class="st-textarea"
              rows={3}
              value={card.intro}
              onInput={(e) => onChange({ ...card, intro: (e.target as HTMLTextAreaElement).value })}
            />
          </label>
          <PhotoFields
            label="Side-by-side photo (Left)"
            value={card.pairLeft}
            defaultWidth={270}
            onChange={(pairLeft) => onChange({ ...card, pairLeft })}
          />
          <PhotoFields
            label="Side-by-side photo (Right)"
            value={card.pairRight}
            defaultWidth={270}
            onChange={(pairRight) => onChange({ ...card, pairRight })}
          />
          <QuotesEditor quotes={card.quotes} onChange={(quotes) => onChange({ ...card, quotes })} />
          <PhotoFields
            label="Closing photo (optional)"
            value={card.closingPhoto}
            onChange={(closingPhoto) => onChange({ ...card, closingPhoto })}
          />
          <label class="st-label">
            Leaders line
            <input
              class="st-input"
              value={card.leadersLine}
              onInput={(e) =>
                onChange({ ...card, leadersLine: (e.target as HTMLInputElement).value })
              }
            />
          </label>
          <label class="st-label">
            Committee line (optional)
            <input
              class="st-input"
              value={card.committeeLine}
              onInput={(e) =>
                onChange({ ...card, committeeLine: (e.target as HTMLInputElement).value })
              }
            />
          </label>
        </div>
      );

    case 'service-recap':
      return (
        <div class="st-inspector-body">
          <div class="st-row-2">
            <label class="st-label">
              Badge
              <input
                class="st-input"
                value={card.badge}
                onInput={(e) => onChange({ ...card, badge: (e.target as HTMLInputElement).value })}
              />
            </label>
            <label class="st-label">
              Title
              <input
                class="st-input"
                value={card.title}
                onInput={(e) => onChange({ ...card, title: (e.target as HTMLInputElement).value })}
              />
            </label>
          </div>
          <PhotoFields
            label="Hero photo"
            value={card.heroPhoto}
            onChange={(heroPhoto) => onChange({ ...card, heroPhoto })}
          />
          <label class="st-label">
            Summary
            <textarea
              class="st-textarea"
              rows={3}
              value={card.summary}
              onInput={(e) =>
                onChange({ ...card, summary: (e.target as HTMLTextAreaElement).value })
              }
            />
          </label>
          <PhotoFields
            label="Side-by-side photo (Left)"
            value={card.pairLeft}
            defaultWidth={270}
            onChange={(pairLeft) => onChange({ ...card, pairLeft })}
          />
          <PhotoFields
            label="Side-by-side photo (Right)"
            value={card.pairRight}
            defaultWidth={270}
            onChange={(pairRight) => onChange({ ...card, pairRight })}
          />
          <QuotesEditor quotes={card.quotes} onChange={(quotes) => onChange({ ...card, quotes })} />
          <div class="st-group">
            <div class="st-group-title">Animated highlight GIF (optional, 460px native)</div>
            <input
              class="st-input"
              type="url"
              placeholder="https://styles.trooptrack.com/uploads/event-highlight.gif"
              value={card.highlightGifUrl}
              onInput={(e) =>
                onChange({ ...card, highlightGifUrl: (e.target as HTMLInputElement).value })
              }
            />
            <input
              class="st-input st-mt-6"
              placeholder="GIF alt text"
              value={card.highlightGifAlt}
              onInput={(e) =>
                onChange({ ...card, highlightGifAlt: (e.target as HTMLInputElement).value })
              }
            />
          </div>
          <label class="st-label">
            Shout-out callout
            <textarea
              class="st-textarea"
              rows={2}
              value={card.shoutoutText}
              onInput={(e) =>
                onChange({ ...card, shoutoutText: (e.target as HTMLTextAreaElement).value })
              }
            />
          </label>
        </div>
      );

    case 'stats':
      return (
        <div class="st-inspector-body">
          <div class="st-row-2">
            <label class="st-label">
              Badge
              <input
                class="st-input"
                value={card.badge}
                onInput={(e) => onChange({ ...card, badge: (e.target as HTMLInputElement).value })}
              />
            </label>
            <label class="st-label">
              Title
              <input
                class="st-input"
                value={card.title}
                onInput={(e) => onChange({ ...card, title: (e.target as HTMLInputElement).value })}
              />
            </label>
          </div>
          <label class="st-label">
            Intro
            <textarea
              class="st-textarea"
              rows={2}
              value={card.intro}
              onInput={(e) => onChange({ ...card, intro: (e.target as HTMLTextAreaElement).value })}
            />
          </label>
          <div class="st-group">
            <div class="st-group-title">3-column stat band</div>
            {card.stats.map((s: StudioStat, idx: number) => (
              <div class="st-row-2 st-mt-6" key={s.id}>
                <input
                  class="st-input"
                  placeholder="Value (e.g. $180)"
                  value={s.value}
                  onInput={(e) => {
                    const next = [...card.stats];
                    next[idx] = { ...s, value: (e.target as HTMLInputElement).value };
                    onChange({ ...card, stats: next });
                  }}
                />
                <input
                  class="st-input"
                  placeholder="Label"
                  value={s.label}
                  onInput={(e) => {
                    const next = [...card.stats];
                    next[idx] = { ...s, label: (e.target as HTMLInputElement).value };
                    onChange({ ...card, stats: next });
                  }}
                />
              </div>
            ))}
          </div>
          <div class="st-group">
            <div class="st-group-head">
              <span class="st-group-title">Data rows</span>
              <button
                type="button"
                class="st-mini-btn"
                onClick={() =>
                  onChange({
                    ...card,
                    tableRows: [...card.tableRows, { id: makeId('r'), left: '', right: '' }],
                  })
                }
              >
                + Add row
              </button>
            </div>
            {card.tableRows.map((r: StudioRow, idx: number) => (
              <div class="st-row-2 st-mt-6" key={r.id}>
                <input
                  class="st-input"
                  placeholder="Left column"
                  value={r.left}
                  onInput={(e) => {
                    const next = [...card.tableRows];
                    next[idx] = { ...r, left: (e.target as HTMLInputElement).value };
                    onChange({ ...card, tableRows: next });
                  }}
                />
                <input
                  class="st-input"
                  placeholder="Right column"
                  value={r.right}
                  onInput={(e) => {
                    const next = [...card.tableRows];
                    next[idx] = { ...r, right: (e.target as HTMLInputElement).value };
                    onChange({ ...card, tableRows: next });
                  }}
                />
              </div>
            ))}
          </div>
          <PhotoFields
            label="Infographic / photo (optional)"
            value={card.image}
            showCaption
            onChange={(image) => onChange({ ...card, image })}
          />
          <label class="st-label">
            Thank-you callout (optional)
            <textarea
              class="st-textarea"
              rows={2}
              value={card.calloutText}
              onInput={(e) =>
                onChange({ ...card, calloutText: (e.target as HTMLTextAreaElement).value })
              }
            />
          </label>
        </div>
      );

    case 'directory':
      return (
        <div class="st-inspector-body">
          <div class="st-row-2">
            <label class="st-label">
              Badge
              <input
                class="st-input"
                value={card.badge}
                onInput={(e) => onChange({ ...card, badge: (e.target as HTMLInputElement).value })}
              />
            </label>
            <label class="st-label">
              Title
              <input
                class="st-input"
                value={card.title}
                onInput={(e) => onChange({ ...card, title: (e.target as HTMLInputElement).value })}
              />
            </label>
          </div>
          <label class="st-label">
            Intro
            <textarea
              class="st-textarea"
              rows={2}
              value={card.intro}
              onInput={(e) => onChange({ ...card, intro: (e.target as HTMLTextAreaElement).value })}
            />
          </label>
          <PhotoFields
            label="Preview image (optional)"
            value={card.previewImage}
            defaultWidth={520}
            onChange={(previewImage) => onChange({ ...card, previewImage })}
          />
          <div class="st-group">
            <div class="st-group-head">
              <span class="st-group-title">Team emails</span>
              <button
                type="button"
                class="st-mini-btn"
                onClick={() =>
                  onChange({
                    ...card,
                    entries: [...card.entries, { id: makeId('d'), department: '', email: '' }],
                  })
                }
              >
                + Add team
              </button>
            </div>
            {card.entries.map((entry: StudioDirectoryEntry, idx: number) => (
              <div class="st-row-2 st-mt-6" key={entry.id}>
                <input
                  class="st-input"
                  placeholder="Department"
                  value={entry.department}
                  onInput={(e) => {
                    const next = [...card.entries];
                    next[idx] = { ...entry, department: (e.target as HTMLInputElement).value };
                    onChange({ ...card, entries: next });
                  }}
                />
                <input
                  class="st-input"
                  type="email"
                  placeholder="team@cranfordcubscouts.org"
                  value={entry.email}
                  onInput={(e) => {
                    const next = [...card.entries];
                    next[idx] = { ...entry, email: (e.target as HTMLInputElement).value };
                    onChange({ ...card, entries: next });
                  }}
                />
              </div>
            ))}
          </div>
        </div>
      );

    case 'dates':
      return (
        <div class="st-inspector-body">
          <div class="st-row-2">
            <label class="st-label">
              Badge
              <input
                class="st-input"
                value={card.badge}
                onInput={(e) => onChange({ ...card, badge: (e.target as HTMLInputElement).value })}
              />
            </label>
            <label class="st-label">
              Title
              <input
                class="st-input"
                value={card.title}
                onInput={(e) => onChange({ ...card, title: (e.target as HTMLInputElement).value })}
              />
            </label>
          </div>
          <DateItemsEditor items={card.items} onChange={(items) => onChange({ ...card, items })} />
          <div class="st-row-2">
            <label class="st-label">
              Button label
              <input
                class="st-input"
                value={card.buttonLabel}
                onInput={(e) =>
                  onChange({ ...card, buttonLabel: (e.target as HTMLInputElement).value })
                }
              />
            </label>
            <label class="st-label">
              Button URL
              <input
                class="st-input"
                type="url"
                value={card.buttonUrl}
                onInput={(e) =>
                  onChange({ ...card, buttonUrl: (e.target as HTMLInputElement).value })
                }
              />
            </label>
          </div>
          <label class="st-label">
            Footer note
            <input
              class="st-input"
              value={card.noteText}
              onInput={(e) => onChange({ ...card, noteText: (e.target as HTMLInputElement).value })}
            />
          </label>
        </div>
      );

    case 'horizon':
      return (
        <div class="st-inspector-body">
          <div class="st-row-2">
            <label class="st-label">
              Badge
              <input
                class="st-input"
                value={card.badge}
                onInput={(e) => onChange({ ...card, badge: (e.target as HTMLInputElement).value })}
              />
            </label>
            <label class="st-label">
              Title
              <input
                class="st-input"
                value={card.title}
                onInput={(e) => onChange({ ...card, title: (e.target as HTMLInputElement).value })}
              />
            </label>
          </div>
          <label class="st-label">
            Subtitle
            <input
              class="st-input"
              value={card.intro}
              onInput={(e) => onChange({ ...card, intro: (e.target as HTMLInputElement).value })}
            />
          </label>
          <DateItemsEditor items={card.items} onChange={(items) => onChange({ ...card, items })} />
          <div class="st-row-2">
            <label class="st-label">
              Bottom link label
              <input
                class="st-input"
                value={card.footerLinkLabel}
                onInput={(e) =>
                  onChange({ ...card, footerLinkLabel: (e.target as HTMLInputElement).value })
                }
              />
            </label>
            <label class="st-label">
              Bottom link URL
              <input
                class="st-input"
                type="url"
                value={card.footerLinkUrl}
                onInput={(e) =>
                  onChange({ ...card, footerLinkUrl: (e.target as HTMLInputElement).value })
                }
              />
            </label>
          </div>
        </div>
      );

    case 'photo-ask':
      return (
        <div class="st-inspector-body">
          <label class="st-label">
            Prompt text
            <textarea
              class="st-textarea"
              rows={3}
              value={card.text}
              onInput={(e) => onChange({ ...card, text: (e.target as HTMLTextAreaElement).value })}
            />
          </label>
          <div class="st-row-2">
            <label class="st-label">
              Link label
              <input
                class="st-input"
                value={card.linkLabel}
                onInput={(e) =>
                  onChange({ ...card, linkLabel: (e.target as HTMLInputElement).value })
                }
              />
            </label>
            <label class="st-label">
              Upload form URL
              <input
                class="st-input"
                type="url"
                value={card.linkUrl}
                onInput={(e) =>
                  onChange({ ...card, linkUrl: (e.target as HTMLInputElement).value })
                }
              />
            </label>
          </div>
          <label class="st-label">
            Animated divider GIF URL (optional)
            <input
              class="st-input"
              type="url"
              placeholder="https://styles.trooptrack.com/uploads/pack137-holiday-divider.gif"
              value={card.dividerUrl}
              onInput={(e) =>
                onChange({ ...card, dividerUrl: (e.target as HTMLInputElement).value })
              }
            />
          </label>
        </div>
      );

    case 'feedback':
      return (
        <div class="st-inspector-body">
          <label class="st-label">
            Question
            <input
              class="st-input"
              value={card.question}
              onInput={(e) => onChange({ ...card, question: (e.target as HTMLInputElement).value })}
            />
          </label>
          <div class="st-row-2">
            <label class="st-label">
              Reply link label
              <input
                class="st-input"
                value={card.linkLabel}
                onInput={(e) =>
                  onChange({ ...card, linkLabel: (e.target as HTMLInputElement).value })
                }
              />
            </label>
            <label class="st-label">
              Reply email
              <input
                class="st-input"
                type="email"
                value={card.email}
                onInput={(e) => onChange({ ...card, email: (e.target as HTMLInputElement).value })}
              />
            </label>
          </div>
          <label class="st-label">
            Note underneath
            <input
              class="st-input"
              value={card.note}
              onInput={(e) => onChange({ ...card, note: (e.target as HTMLInputElement).value })}
            />
          </label>
          <label class="st-label">
            Animated divider GIF URL (optional)
            <input
              class="st-input"
              type="url"
              placeholder="https://styles.trooptrack.com/uploads/pack137-holiday-divider.gif"
              value={card.dividerUrl}
              onInput={(e) =>
                onChange({ ...card, dividerUrl: (e.target as HTMLInputElement).value })
              }
            />
          </label>
          <label class="st-label">
            Closing message
            <textarea
              class="st-textarea"
              rows={2}
              value={card.closingText}
              onInput={(e) =>
                onChange({ ...card, closingText: (e.target as HTMLTextAreaElement).value })
              }
            />
          </label>
          <label class="st-label">
            Sign-off line
            <input
              class="st-input"
              value={card.signer}
              onInput={(e) => onChange({ ...card, signer: (e.target as HTMLInputElement).value })}
            />
          </label>
        </div>
      );

    case 'footer':
      return (
        <div class="st-inspector-body">
          <label class="st-label">
            Holiday Edition label (shown in Holiday theme)
            <input
              class="st-input"
              value={card.holidayLabel}
              onInput={(e) =>
                onChange({ ...card, holidayLabel: (e.target as HTMLInputElement).value })
              }
            />
          </label>
          <label class="st-label">
            Contact email
            <input
              class="st-input"
              type="email"
              value={card.contactEmail}
              onInput={(e) =>
                onChange({ ...card, contactEmail: (e.target as HTMLInputElement).value })
              }
            />
          </label>
        </div>
      );
  }
}
