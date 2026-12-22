import { useEffect, useState } from 'preact/hooks';
import { cleanTroopTrackHtml } from '../../core/clean-trooptrack';

interface AspectPreset {
  id: string;
  label: string;
  width: number;
  height: number;
}

const PRESETS: AspectPreset[] = [
  { id: '16-10', label: '16:10 (1080 x 675)', width: 1080, height: 675 },
  { id: '4-3', label: '4:3 (1080 x 810)', width: 1080, height: 810 },
  { id: '3-2', label: '3:2 (1080 x 720)', width: 1080, height: 720 },
];

function cropToDataUrl(
  img: HTMLImageElement,
  outW: number,
  outH: number,
  focusX: number,
  focusY: number,
): string {
  const canvas = document.createElement('canvas');
  canvas.width = outW;
  canvas.height = outH;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  const targetRatio = outW / outH;
  const srcRatio = img.naturalWidth / img.naturalHeight;
  let sx = 0;
  let sy = 0;
  let sw = img.naturalWidth;
  let sh = img.naturalHeight;

  if (srcRatio > targetRatio) {
    sw = Math.round(img.naturalHeight * targetRatio);
    sx = Math.round((img.naturalWidth - sw) * (focusX / 100));
  } else {
    sh = Math.round(img.naturalWidth / targetRatio);
    sy = Math.round((img.naturalHeight - sh) * (focusY / 100));
  }

  ctx.drawImage(img, sx, sy, sw, sh, 0, 0, outW, outH);
  return canvas.toDataURL('image/jpeg', 0.92);
}

function downloadDataUrl(dataUrl: string, filename: string): void {
  const a = document.createElement('a');
  a.href = dataUrl;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
}

const DEFAULT_PRESET: AspectPreset = {
  id: '16-10',
  label: '16:10 (1080 x 675)',
  width: 1080,
  height: 675,
};

export function PhotoTools() {
  const [preset, setPreset] = useState<AspectPreset>(DEFAULT_PRESET);
  const [leftImg, setLeftImg] = useState<HTMLImageElement | null>(null);
  const [rightImg, setRightImg] = useState<HTMLImageElement | null>(null);
  const [leftFocus, setLeftFocus] = useState({ x: 50, y: 50 });
  const [rightFocus, setRightFocus] = useState({ x: 50, y: 50 });
  const [leftPreview, setLeftPreview] = useState('');
  const [rightPreview, setRightPreview] = useState('');

  const [rawHtml, setRawHtml] = useState('');
  const [cleanedHtml, setCleanedHtml] = useState('');
  const [cleanSummary, setCleanSummary] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (leftImg) {
      setLeftPreview(cropToDataUrl(leftImg, preset.width, preset.height, leftFocus.x, leftFocus.y));
    }
  }, [leftImg, preset, leftFocus]);

  useEffect(() => {
    if (rightImg) {
      setRightPreview(
        cropToDataUrl(rightImg, preset.width, preset.height, rightFocus.x, rightFocus.y),
      );
    }
  }, [rightImg, preset, rightFocus]);

  function loadImage(file: File | undefined, side: 'left' | 'right') {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        if (side === 'left') setLeftImg(img);
        else setRightImg(img);
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  }

  function runClean() {
    const res = cleanTroopTrackHtml(rawHtml);
    setCleanedHtml(res.html);
    setCleanSummary(
      `Removed ${res.removedArtifacts} TroopTrack artifact${res.removedArtifacts === 1 ? '' : 's'} and updated ${res.fixedImages} image tag${res.fixedImages === 1 ? '' : 's'}.`,
    );
    setCopied(false);
  }

  async function copyCleaned() {
    try {
      await navigator.clipboard.writeText(cleanedHtml);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div class="st-tools">
      <section class="st-panel">
        <div class="st-panel-head">
          <h2>Equal Photo Pair Cropper</h2>
          <p class="st-muted">
            Match any two photos to the exact same size so side-by-side rows sit flush in emails.
            Photos stay 100% on your device and EXIF location metadata is stripped automatically.
          </p>
        </div>

        <div class="st-preset-bar">
          <span class="st-group-title">Output size:</span>
          {PRESETS.map((p) => (
            <button
              key={p.id}
              type="button"
              class={`st-pill-btn ${preset.id === p.id ? 'is-active' : ''}`}
              onClick={() => setPreset(p)}
            >
              {p.label}
            </button>
          ))}
        </div>

        <div class="st-crop-grid">
          <div class="st-crop-card">
            <label class="st-label">
              Left photo
              <input
                type="file"
                accept="image/*"
                class="st-file"
                onChange={(e) => loadImage((e.target as HTMLInputElement).files?.[0], 'left')}
              />
            </label>
            {leftPreview && (
              <>
                <img src={leftPreview} alt="Cropped left preview" class="st-crop-preview" />
                <label class="st-label st-mt-6">
                  Horizontal focus ({leftFocus.x}%)
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={leftFocus.x}
                    onInput={(e) =>
                      setLeftFocus({
                        ...leftFocus,
                        x: Number((e.target as HTMLInputElement).value),
                      })
                    }
                  />
                </label>
                <label class="st-label">
                  Vertical focus ({leftFocus.y}%)
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={leftFocus.y}
                    onInput={(e) =>
                      setLeftFocus({
                        ...leftFocus,
                        y: Number((e.target as HTMLInputElement).value),
                      })
                    }
                  />
                </label>
                <button
                  type="button"
                  class="st-btn st-btn-primary st-mt-6"
                  onClick={() => downloadDataUrl(leftPreview, 'pair-left.jpg')}
                >
                  Download pair-left.jpg
                </button>
              </>
            )}
          </div>

          <div class="st-crop-card">
            <label class="st-label">
              Right photo
              <input
                type="file"
                accept="image/*"
                class="st-file"
                onChange={(e) => loadImage((e.target as HTMLInputElement).files?.[0], 'right')}
              />
            </label>
            {rightPreview && (
              <>
                <img src={rightPreview} alt="Cropped right preview" class="st-crop-preview" />
                <label class="st-label st-mt-6">
                  Horizontal focus ({rightFocus.x}%)
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={rightFocus.x}
                    onInput={(e) =>
                      setRightFocus({
                        ...rightFocus,
                        x: Number((e.target as HTMLInputElement).value),
                      })
                    }
                  />
                </label>
                <label class="st-label">
                  Vertical focus ({rightFocus.y}%)
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={rightFocus.y}
                    onInput={(e) =>
                      setRightFocus({
                        ...rightFocus,
                        y: Number((e.target as HTMLInputElement).value),
                      })
                    }
                  />
                </label>
                <button
                  type="button"
                  class="st-btn st-btn-primary st-mt-6"
                  onClick={() => downloadDataUrl(rightPreview, 'pair-right.jpg')}
                >
                  Download pair-right.jpg
                </button>
              </>
            )}
          </div>
        </div>
      </section>

      <section class="st-panel">
        <div class="st-panel-head">
          <h2>TroopTrack HTML Cleaner</h2>
          <p class="st-muted">
            After uploading images inside TroopTrack&apos;s editor, paste the code view HTML here to
            strip <code>fr-*</code> classes, <code>status=&quot;OK&quot;</code>, and{' '}
            <code>isPasted</code> IDs while restoring responsive mobile image sizing.
          </p>
        </div>

        <label class="st-label">
          Paste HTML from TroopTrack
          <textarea
            class="st-textarea st-mono"
            rows={6}
            placeholder="Paste HTML copied from TroopTrack's <> code view..."
            value={rawHtml}
            onInput={(e) => setRawHtml((e.target as HTMLTextAreaElement).value)}
          />
        </label>

        <div class="st-actions-row">
          <button
            type="button"
            class="st-btn st-btn-primary"
            disabled={!rawHtml.trim()}
            onClick={runClean}
          >
            Clean HTML
          </button>
          {cleanSummary && <span class="st-status-ok">{cleanSummary}</span>}
        </div>

        {cleanedHtml && (
          <div class="st-mt-10">
            <div class="st-actions-row">
              <button type="button" class="st-btn st-btn-primary" onClick={copyCleaned}>
                {copied ? 'Copied cleaned HTML!' : 'Copy cleaned HTML'}
              </button>
            </div>
            <textarea class="st-textarea st-mono st-mt-6" rows={8} readOnly value={cleanedHtml} />
          </div>
        )}
      </section>
    </div>
  );
}
