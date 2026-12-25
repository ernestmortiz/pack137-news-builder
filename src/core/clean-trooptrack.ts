/**
 * Cleans TroopTrack Froala editor artifacts from pasted HTML without using a live DOM.
 * Removes fr-* classes, status="OK", id="isPasted", and data-fr-* attributes,
 * and restores safe responsive styling on <img> tags.
 */
export interface CleanTroopTrackResult {
  html: string;
  removedArtifacts: number;
  fixedImages: number;
}

export function cleanTroopTrackHtml(input: string): CleanTroopTrackResult {
  let removedArtifacts = 0;
  let fixedImages = 0;

  let out = input;

  // Strip TroopTrack send blockers: hidden preheaders, VML/MSO conditional blocks, HTML comments,
  // and zero-width filler entities (while preserving border-radius, fonts, GIFs, and safe attributes).
  const sendBlockerPatterns: RegExp[] = [
    /<!--\s*Preview text\s*-->\s*<div[^>]*display\s*:\s*none[^>]*>[\s\S]*?<\/div>\s*/gi,
    /<div[^>]*display\s*:\s*none[^>]*>[\s\S]*?<\/div>\s*/gi,
    /<!--\[if\s+mso\]>\s*<v:roundrect[\s\S]*?<!\[endif\]-->/gi,
    /<!--[\s\S]*?-->/g,
    /&#847;|&zwnj;|&#8203;|&zwj;|\u034f|\u200c|\u200b/gi,
  ];

  for (const pat of sendBlockerPatterns) {
    out = out.replace(pat, () => {
      removedArtifacts += 1;
      return '';
    });
  }

  const stripPatterns: RegExp[] = [
    /\s+class="[^"]*\bfr-[^"]*"/gi,
    /\s+status="OK"/gi,
    /\s+id="isPasted"/gi,
    /\s+data-fr-[a-z-]+="[^"]*"/gi,
  ];

  for (const pat of stripPatterns) {
    out = out.replace(pat, () => {
      removedArtifacts += 1;
      return '';
    });
  }

  // Ensure every <img> has max-width, height:auto, display:block, and border:0
  out = out.replace(/<img\b([^>]*)>/gi, (_full, attrs: string) => {
    let nextAttrs = attrs;
    const styleMatch = /\sstyle="([^"]*)"/i.exec(nextAttrs);
    const currentStyle = styleMatch ? (styleMatch[1] ?? '') : '';

    const needsMaxWidth = !/max-width\s*:/i.test(currentStyle);
    const needsHeightAuto = !/height\s*:/i.test(currentStyle);
    const needsBlock = !/display\s*:\s*block/i.test(currentStyle);
    const needsBorder = !/border\s*:/i.test(currentStyle);

    if (needsMaxWidth || needsHeightAuto || needsBlock || needsBorder) {
      fixedImages += 1;
      const extras: string[] = [];
      if (needsBlock) extras.push('display:block');
      if (needsMaxWidth) extras.push('max-width:100%');
      if (needsHeightAuto) extras.push('height:auto');
      if (needsBorder) extras.push('border:0');
      const cleaned = currentStyle.trim().replace(/;+$/, '');
      const merged = cleaned ? `${cleaned};${extras.join(';')};` : `${extras.join(';')};`;

      if (styleMatch) {
        nextAttrs = nextAttrs.replace(styleMatch[0], ` style="${merged}"`);
      } else {
        nextAttrs = `${nextAttrs} style="${merged}"`;
      }
    }

    if (!/\balt\s*=/i.test(nextAttrs)) {
      nextAttrs = `${nextAttrs} alt="Pack 137 photo"`;
      fixedImages += 1;
    }

    return `<img${nextAttrs}>`;
  });

  return { html: out, removedArtifacts, fixedImages };
}
