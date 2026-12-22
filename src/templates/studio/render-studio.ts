/**
 * Pure, TroopTrack-safe HTML renderer for StudioDocument.
 * Strict rules:
 * - Table layout only, inline styles only, role="presentation", no classes/ids/data-*.
 * - Colors come exclusively from src/config/tokens.ts.
 * - Inline-block buttons (>=44px tall) so TroopTrack never stretches them wide.
 * - Every emitted string passes lintOutput(html, { monthly: true }).
 */
import { color, fontStack, maxEmailWidth, radius } from '../../config/tokens';
import { defaultSettings, isBareEmail, type PackSettings } from '../../core/settings';
import {
  studioReadTimeText,
  type StudioCard,
  type StudioDatesCard,
  type StudioDenSpotlightCard,
  type StudioDirectoryCard,
  type StudioDocument,
  type StudioFeedbackCard,
  type StudioFooterCard,
  type StudioHorizonCard,
  type StudioMastheadCard,
  type StudioPhotoAskCard,
  type StudioPhotoRef,
  type StudioQuote,
  type StudioServiceRecapCard,
  type StudioStatsCard,
  type StudioStoryCard,
  type StudioTheme,
} from '../../core/studio';
import { anchor, esc, escAttr, lines, safeUrl } from '../components';

const FONT = `font-family:${fontStack};`;
const R_CARD = `${radius.panel}px`;
const R_CTRL = `${radius.control}px`;

function smallTag(label: string, tone: 'navy' | 'white' | 'lavender' = 'navy'): string {
  if (label.trim() === '') return '';
  const bg = tone === 'navy' ? color.navy : tone === 'white' ? color.white : color.lavender;
  const fg = tone === 'navy' ? color.goldLight : color.navy;
  return `<span style="display:inline-block;white-space:nowrap;background-color:${bg};color:${fg};font-size:11px;font-weight:700;text-transform:uppercase;padding:2px 8px;border-radius:${R_CTRL};">${esc(label.trim())}</span>`;
}

function inlineButton(label: string, url: string, tone: 'navy' | 'lavender' = 'navy'): string {
  const href = safeUrl(url);
  if (href === null || label.trim() === '') return '';
  const bg = tone === 'navy' ? color.navy : color.lavender;
  const fg = tone === 'navy' ? color.white : color.navy;
  const style = `display:inline-block;background-color:${bg};padding:13px 22px;color:${fg};font-size:16px;font-weight:700;line-height:18px;text-decoration:none;border-radius:${R_CTRL};`;
  return lines(
    '<!--[if mso]>',
    `<v:roundrect xmlns:v="urn:schemas-microsoft-com:vml" xmlns:w="urn:schemas-microsoft-com:office:word" href="${escAttr(href)}" style="height:44px;v-text-anchor:middle;width:240px;" arcsize="18%" stroke="f" fillcolor="${bg}">`,
    '  <w:anchorlock/>',
    `  <center style="color:${fg};font-family:Arial,Helvetica,sans-serif;font-size:16px;font-weight:bold;">${esc(label.trim())}</center>`,
    '</v:roundrect>',
    '<![endif]-->',
    '<!--[if !mso]><!-->',
    anchor(href, style, esc(label.trim())),
    '<!--<![endif]-->',
  );
}

function renderPhoto(photo: StudioPhotoRef, fallbackWidth = 552, margin = '0 0 14px 0'): string {
  const src = safeUrl(photo.url);
  if (src === null) return '';
  const w = photo.width > 0 ? photo.width : fallbackWidth;
  const alt = photo.alt.trim() || 'Pack 137 photo';
  const img = `<img src="${escAttr(src)}" width="${w}" alt="${escAttr(alt)}" style="display:block;width:${w}px;max-width:100%;height:auto;border:0;border-radius:${R_CTRL};margin:0 auto;">`;
  const cap =
    photo.caption && photo.caption.trim() !== ''
      ? `\n<p style="margin:6px 0 0 0;color:${color.muted};font-size:13px;font-style:italic;line-height:1.5;">${esc(photo.caption.trim())}</p>`
      : '';
  return `<p style="margin:${margin};">${img}</p>${cap}`;
}

function renderPhotoPair(left: StudioPhotoRef, right: StudioPhotoRef): string {
  const lSrc = safeUrl(left.url);
  const rSrc = safeUrl(right.url);
  if (lSrc === null && rSrc === null) return '';
  if (lSrc !== null && rSrc === null)
    return renderPhoto({ ...left, width: 552 }, 552, '0 0 14px 0');
  if (lSrc === null && rSrc !== null)
    return renderPhoto({ ...right, width: 552 }, 552, '0 0 14px 0');
  if (lSrc === null || rSrc === null) return '';

  const lAlt = left.alt.trim() || 'Pack 137 photo';
  const rAlt = right.alt.trim() || 'Pack 137 photo';
  return lines(
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;border:0;border-collapse:collapse;">',
    '  <tr>',
    '    <td width="49%" valign="middle" style="border:0;padding:0;width:49%;">',
    `      <img src="${escAttr(lSrc)}" width="270" alt="${escAttr(lAlt)}" style="display:block;width:100%;max-width:270px;height:auto;border:0;border-radius:${R_CTRL};margin:0 auto;">`,
    '    </td>',
    '    <td width="2%" style="border:0;padding:0;width:2%;font-size:1px;line-height:1px;">&nbsp;</td>',
    '    <td width="49%" valign="middle" style="border:0;padding:0;width:49%;">',
    `      <img src="${escAttr(rSrc)}" width="270" alt="${escAttr(rAlt)}" style="display:block;width:100%;max-width:270px;height:auto;border:0;border-radius:${R_CTRL};margin:0 auto;">`,
    '    </td>',
    '  </tr>',
    '</table>',
  );
}

function renderQuotes(heading: string, quotes: StudioQuote[]): string {
  const valid = quotes.filter((q) => q.text.trim() !== '');
  if (valid.length === 0) return '';
  const blocks = valid.map((q, idx) => {
    const top = idx === 0 ? '' : 'margin-top:10px;';
    const italic = q.italic ? 'font-style:italic;' : '';
    const quoteText = q.italic ? `&quot;${esc(q.text.trim())}&quot;` : esc(q.text.trim());
    return lines(
      `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${color.lavender}" style="width:100%;background-color:${color.lavender};border:0;border-left:4px solid ${color.navy};border-radius:0 ${R_CTRL} ${R_CTRL} 0;${top}">`,
      '  <tr>',
      `    <td style="border:0;padding:12px 16px;${FONT}color:${color.ink};font-size:15px;line-height:1.5;">`,
      `      <p style="margin:0 0 4px 0;${italic}">${quoteText}</p>`,
      q.attribution.trim() !== '' &&
        `      <div style="color:${color.navy};font-size:13px;font-weight:700;">${esc(q.attribution.trim())}</div>`,
      '    </td>',
      '  </tr>',
      '</table>',
    );
  });
  return lines(
    heading.trim() !== '' &&
      `<div style="color:${color.navy};font-size:17px;font-weight:700;padding:18px 0 8px 0;">${esc(heading.trim())}</div>`,
    ...blocks,
  );
}

interface ThemeStyle {
  mastheadBg: string;
  headerBg: string;
  trimColor: string;
  trimStyle: string;
  badgeBg: string;
  badgeFg: string;
  editionLabel: string;
  hasAccent: boolean;
  checkered?: boolean;
}

const THEME_STYLES: Record<StudioTheme, ThemeStyle> = {
  standard: {
    mastheadBg: color.navyMasthead,
    headerBg: color.navy,
    trimColor: color.gold,
    trimStyle: '',
    badgeBg: color.gold,
    badgeFg: color.navy,
    editionLabel: '',
    hasAccent: false,
  },
  holiday: {
    mastheadBg: color.navyMasthead,
    headerBg: color.navy,
    trimColor: color.gold,
    trimStyle: `border-bottom:3px solid ${color.gold};`,
    badgeBg: color.gold,
    badgeFg: color.navy,
    editionLabel: 'Holiday Edition',
    hasAccent: true,
  },
  fall: {
    mastheadBg: color.navyMasthead,
    headerBg: color.navy,
    trimColor: color.gold,
    trimStyle: `border-bottom:3px solid ${color.gold};`,
    badgeBg: color.goldLight,
    badgeFg: color.navy,
    editionLabel: 'Fall Edition',
    hasAccent: true,
  },
  camping: {
    mastheadBg: color.navyMasthead,
    headerBg: color.navyMasthead,
    trimColor: color.gold,
    trimStyle: `border-bottom:4px dashed ${color.gold};`,
    badgeBg: color.gold,
    badgeFg: color.navyMasthead,
    editionLabel: 'Campout Edition',
    hasAccent: true,
  },
  derby: {
    mastheadBg: color.navyMasthead,
    headerBg: color.navy,
    trimColor: color.gold,
    trimStyle: `border-bottom:3px solid ${color.gold};`,
    badgeBg: color.gold,
    badgeFg: color.navy,
    editionLabel: 'Race Day Edition',
    hasAccent: true,
    checkered: true,
  },
  spring: {
    mastheadBg: color.navy,
    headerBg: color.navy,
    trimColor: color.goldLight,
    trimStyle: `border-bottom:3px solid ${color.goldLight};`,
    badgeBg: color.goldPale,
    badgeFg: color.navy,
    editionLabel: 'Spring Edition',
    hasAccent: true,
  },
  summer: {
    mastheadBg: color.navy,
    headerBg: color.navy,
    trimColor: color.gold,
    trimStyle: `border-bottom:4px double ${color.gold};`,
    badgeBg: color.gold,
    badgeFg: color.navy,
    editionLabel: 'Summer Edition',
    hasAccent: true,
  },
};

function checkeredStripe(): string {
  const row1 = Array.from({ length: 20 }, (_, i) => {
    const bg = i % 2 === 0 ? color.white : color.navy;
    return `<td bgcolor="${bg}" style="height:6px;line-height:6px;font-size:1px;padding:0;background-color:${bg};">&nbsp;</td>`;
  }).join('');
  const row2 = Array.from({ length: 20 }, (_, i) => {
    const bg = i % 2 === 0 ? color.navy : color.white;
    return `<td bgcolor="${bg}" style="height:6px;line-height:6px;font-size:1px;padding:0;background-color:${bg};">&nbsp;</td>`;
  }).join('');
  return lines(
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;border:0;border-collapse:collapse;table-layout:fixed;margin-top:10px;">',
    `  <tr>${row1}</tr>`,
    `  <tr>${row2}</tr>`,
    '</table>',
  );
}

function themedBadge(label: string, theme: StudioTheme): string {
  if (label.trim() === '') return '';
  const ts = THEME_STYLES[theme];
  return `<span style="display:inline-block;white-space:nowrap;background-color:${ts.badgeBg};color:${ts.badgeFg};font-size:11px;font-weight:700;letter-spacing:0.5px;text-transform:uppercase;padding:3px 10px;border-radius:${R_CTRL};">${esc(label.trim())}</span>`;
}

function cardHeader(badge: string, title: string, theme: StudioTheme, subtitle = ''): string {
  const ts = THEME_STYLES[theme];
  const checker = ts.checkered ? checkeredStripe() : '';
  return lines(
    '<tr>',
    `  <td bgcolor="${ts.headerBg}" style="background-color:${ts.headerBg};border:0;${ts.trimStyle}border-radius:${R_CARD} ${R_CARD} 0 0;padding:16px 20px;${FONT}">`,
    badge.trim() !== '' && `    ${themedBadge(badge, theme)}`,
    `    <h2 style="margin:6px 0 ${subtitle.trim() !== '' ? '4px' : '0'} 0;color:${color.white};font-size:20px;font-weight:700;line-height:1.3;">${esc(title.trim())}</h2>`,
    subtitle.trim() !== '' &&
      `    <div style="color:${color.lavender};font-size:13px;line-height:1.5;">${esc(subtitle.trim())}</div>`,
    checker,
    '  </td>',
    '</tr>',
  );
}

function wrapCard(
  innerRows: string,
  opts: { topGap: boolean; bg?: string; goldTop?: boolean; theme?: StudioTheme },
): string {
  const pad = opts.topGap ? 'padding:16px 0 0 0;' : 'padding:0;';
  const bg = opts.bg ?? color.white;
  const trimColor = opts.theme ? THEME_STYLES[opts.theme].trimColor : color.gold;
  const border =
    opts.bg === undefined
      ? `border:1px solid ${color.lavender};${opts.goldTop ? `border-top:4px solid ${trimColor};` : ''}`
      : `border:0;${opts.goldTop ? `border-top:4px solid ${trimColor};` : ''}`;
  return lines(
    '<tr>',
    `  <td style="border:0;${pad}">`,
    `    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${bg}" style="width:100%;background-color:${bg};${border}border-radius:${R_CARD};border-collapse:separate;${FONT}">`,
    innerRows,
    '    </table>',
    '  </td>',
    '</tr>',
  );
}

function renderMasthead(
  card: StudioMastheadCard,
  theme: StudioTheme,
  doc: StudioDocument,
  settings: PackSettings,
  topGap: boolean,
): string {
  const ts = THEME_STYLES[theme];
  const logoSrc = safeUrl(settings.logoUrl);
  const eyebrowText = ts.editionLabel
    ? `${esc(card.eyebrow.trim())} &middot; ${esc(ts.editionLabel)}`
    : esc(card.eyebrow.trim());
  const mastheadTrim = ts.hasAccent ? `border-bottom:4px solid ${ts.trimColor};` : '';
  const bannerSrc = safeUrl(card.bannerUrl);
  const readTime = studioReadTimeText(doc);
  const summaryLine = [card.summary.trim(), readTime].filter(Boolean).join(' ');

  const rows = lines(
    '<tr>',
    `  <td bgcolor="${ts.mastheadBg}" style="background-color:${ts.mastheadBg};border:0;${mastheadTrim}border-radius:${R_CARD} ${R_CARD} 0 0;padding:0;">`,
    '    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;border:0;border-collapse:collapse;">',
    '      <tr>',
    logoSrc !== null &&
      `        <td valign="middle" align="center" width="110" style="border:0;padding:16px 8px 16px 20px;width:110px;"><img src="${escAttr(logoSrc)}" width="90" height="90" alt="Cranford Cub Scouts Pack 137 logo" style="width:90px;max-width:100%;height:auto;display:block;border:0;border-radius:50%;"></td>`,
    `        <td valign="middle" style="border:0;padding:16px 20px 16px ${logoSrc !== null ? '8px' : '20px'};${FONT}">`,
    `          <div style="color:${color.goldLight};font-size:11px;font-weight:700;letter-spacing:1px;text-transform:uppercase;">${eyebrowText}</div>`,
    `          <h1 style="margin:0;padding-top:4px;color:${color.white};font-size:22px;font-weight:700;line-height:1.3;">${esc(card.title.trim())}</h1>`,
    card.issue.trim() !== '' &&
      `          <div style="color:${color.lavender};font-size:13px;padding-top:4px;">${esc(card.issue.trim())}</div>`,
    '        </td>',
    '      </tr>',
    '    </table>',
    '  </td>',
    '</tr>',
    bannerSrc !== null &&
      lines(
        '<tr>',
        `  <td bgcolor="${ts.mastheadBg}" style="background-color:${ts.mastheadBg};border:0;padding:0;">`,
        `    <img src="${escAttr(bannerSrc)}" width="598" alt="${escAttr(card.bannerAlt.trim() || 'Seasonal banner')}" style="display:block;width:100%;max-width:598px;height:auto;border:0;margin:0 auto;">`,
        '  </td>',
        '</tr>',
      ),
    summaryLine !== '' &&
      lines(
        '<tr>',
        `  <td style="border:0;padding:12px 20px 0 20px;${FONT}color:${color.muted};font-size:14px;line-height:1.5;">${esc(summaryLine)}</td>`,
        '</tr>',
      ),
    (card.greeting.trim() !== '' || card.intro.trim() !== '') &&
      lines(
        '<tr>',
        `  <td style="border:0;padding:14px 20px 20px 20px;${FONT}color:${color.ink};font-size:16px;line-height:1.6;">`,
        card.greeting.trim() !== '' &&
          `<p style="margin:0 0 12px 0;">${esc(card.greeting.trim())}</p>`,
        card.intro.trim() !== '' && `<p style="margin:0;">${esc(card.intro.trim())}</p>`,
        '  </td>',
        '</tr>',
      ),
  );
  return wrapCard(rows, { topGap });
}

function renderStory(card: StudioStoryCard, theme: StudioTheme, topGap: boolean): string {
  const paras = card.paragraphs
    .map((p) => p.trim())
    .filter(Boolean)
    .map((p, i) => `<p style="margin:${i === 0 ? '0' : '12px 0 0 0'};">${esc(p)}</p>`);
  const photo = renderPhoto(card.photo, 552, '14px 0 0 0');
  const callout =
    card.calloutTone !== 'none' &&
    (card.calloutTitle.trim() !== '' || card.calloutText.trim() !== '')
      ? lines(
          `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${color[card.calloutTone]}" style="width:100%;background-color:${color[card.calloutTone]};border:0;border-radius:${R_CARD};margin-top:16px;">`,
          '  <tr>',
          `    <td style="border:0;padding:16px;${FONT}color:${color.ink};font-size:15px;line-height:1.6;">`,
          card.calloutTitle.trim() !== '' &&
            `      <div style="font-size:16px;font-weight:700;color:${color.navy};padding-bottom:4px;">${esc(card.calloutTitle.trim())}</div>`,
          card.calloutText.trim() !== '' &&
            `      <p style="margin:0;color:${color.ink};">${esc(card.calloutText.trim())}</p>`,
          '    </td>',
          '  </tr>',
          '</table>',
        )
      : '';
  const btn = inlineButton(card.buttonLabel, card.buttonUrl, 'navy');
  const inner = lines(
    cardHeader(card.badge, card.title, theme),
    '<tr>',
    `  <td style="border:0;padding:18px 20px 22px 20px;${FONT}color:${color.ink};font-size:16px;line-height:1.6;">`,
    ...paras,
    photo,
    callout,
    btn !== '' && `<div style="margin-top:16px;">${btn}</div>`,
    '  </td>',
    '</tr>',
  );
  return wrapCard(inner, { topGap });
}

function renderDenSpotlight(
  card: StudioDenSpotlightCard,
  theme: StudioTheme,
  topGap: boolean,
): string {
  const spotlightSrc = safeUrl(card.spotlightUrl);
  const spotlightGif =
    spotlightSrc !== null
      ? `<p style="margin:0 0 14px 0;"><img src="${escAttr(spotlightSrc)}" width="552" alt="${escAttr(card.spotlightAlt.trim() || 'Den spotlight banner')}" style="display:block;width:552px;max-width:100%;height:auto;border:0;border-radius:${R_CTRL};margin:0 auto;"></p>`
      : '';
  const hero = renderPhoto(card.heroPhoto, 552, '0 0 14px 0');
  const intro =
    card.intro.trim() !== '' ? `<p style="margin:0 0 14px 0;">${esc(card.intro.trim())}</p>` : '';
  const pair = renderPhotoPair(card.pairLeft, card.pairRight);
  const quotes = renderQuotes(card.quotesHeading, card.quotes);
  const closing = renderPhoto(card.closingPhoto, 552, '16px 0 0 0');
  const inviteHref = isBareEmail(card.inviteEmail.trim())
    ? safeUrl(`mailto:${card.inviteEmail.trim()}`)
    : null;
  const credits = lines(
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;border:0;border-collapse:collapse;margin-top:16px;">',
    '  <tr>',
    `    <td style="border:0;border-top:1px solid ${color.lavender};padding:12px 0 0 0;${FONT}color:${color.ink};font-size:14px;line-height:1.6;">`,
    card.leadersLine.trim() !== '' &&
      `      <p style="margin:0 0 4px 0;">${esc(card.leadersLine.trim())}</p>`,
    card.committeeLine.trim() !== '' &&
      `      <p style="margin:0 0 10px 0;">${esc(card.committeeLine.trim())}</p>`,
    card.inviteText.trim() !== '' &&
      `      <p style="margin:0;color:${color.muted};font-size:13px;font-style:italic;">${esc(card.inviteText.trim())}${inviteHref !== null ? ` ${anchor(inviteHref, `color:${color.navy};font-weight:700;text-decoration:underline;`, esc(card.inviteEmail.trim()))}.` : ''}</p>`,
    '    </td>',
    '  </tr>',
    '</table>',
  );
  const inner = lines(
    cardHeader(card.badge, card.title, theme),
    '<tr>',
    `  <td style="border:0;padding:18px 20px 22px 20px;${FONT}color:${color.ink};font-size:16px;line-height:1.6;">`,
    spotlightGif,
    hero,
    intro,
    pair,
    quotes,
    closing,
    credits,
    '  </td>',
    '</tr>',
  );
  return wrapCard(inner, { topGap });
}

function renderServiceRecap(
  card: StudioServiceRecapCard,
  theme: StudioTheme,
  topGap: boolean,
): string {
  const hero = renderPhoto(card.heroPhoto, 552, '0 0 14px 0');
  const summary =
    card.summary.trim() !== ''
      ? `<p style="margin:0 0 14px 0;">${esc(card.summary.trim())}</p>`
      : '';
  const pair = renderPhotoPair(card.pairLeft, card.pairRight);
  const quotes = renderQuotes(card.quotesHeading, card.quotes);
  const gifSrc = safeUrl(card.highlightGifUrl);
  const gif =
    gifSrc !== null
      ? `<p style="margin:16px 0 0 0;"><img src="${escAttr(gifSrc)}" width="460" alt="${escAttr(card.highlightGifAlt.trim() || 'Animated highlight')}" style="display:block;width:460px;max-width:100%;height:auto;border:0;border-radius:${R_CTRL};margin:0 auto;"></p>`
      : '';
  const shoutout =
    card.shoutoutText.trim() !== ''
      ? lines(
          `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${color.goldPale}" style="width:100%;background-color:${color.goldPale};border:0;border-radius:${R_CARD};margin-top:16px;">`,
          '  <tr>',
          `    <td style="border:0;padding:16px;${FONT}color:${color.ink};font-size:15px;line-height:1.6;"><strong>Shout-out:</strong> ${esc(card.shoutoutText.trim())}</td>`,
          '  </tr>',
          '</table>',
        )
      : '';
  const inner = lines(
    cardHeader(card.badge, card.title, theme),
    '<tr>',
    `  <td style="border:0;padding:18px 20px 22px 20px;${FONT}color:${color.ink};font-size:16px;line-height:1.6;">`,
    hero,
    summary,
    pair,
    quotes,
    gif,
    shoutout,
    '  </td>',
    '</tr>',
  );
  return wrapCard(inner, { topGap });
}

function renderStats(card: StudioStatsCard, theme: StudioTheme, topGap: boolean): string {
  const validStats = card.stats.filter((s) => s.value.trim() !== '' || s.label.trim() !== '');
  const statBand =
    validStats.length > 0
      ? lines(
          `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${color.navy}" style="width:100%;background-color:${color.navy};border:0;border-radius:${R_CARD};margin-top:${card.intro.trim() !== '' ? '16px' : '0'};">`,
          '  <tr>',
          ...validStats.map(
            (s) =>
              `    <td valign="top" style="border:0;padding:16px 12px 16px 18px;${FONT}"><div style="color:${color.gold};font-size:22px;font-weight:700;line-height:1.2;">${esc(s.value.trim())}</div><div style="color:${color.lavender};font-size:13px;line-height:1.4;">${esc(s.label.trim())}</div></td>`,
          ),
          '  </tr>',
          '</table>',
        )
      : '';

  const validRows = card.tableRows.filter((r) => r.left.trim() !== '' || r.right.trim() !== '');
  const table =
    validRows.length > 0
      ? lines(
          card.tableHeading.trim() !== '' &&
            `<div style="color:${color.navy};font-size:17px;font-weight:700;padding:20px 0 6px 0;">${esc(card.tableHeading.trim())}</div>`,
          `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;border:0;border-collapse:collapse;${FONT}font-size:14px;color:${color.ink};">`,
          ...validRows.map((r, i) => {
            const bottom =
              i === validRows.length - 1 ? `border-bottom:1px solid ${color.lavender};` : '';
            return lines(
              '  <tr>',
              `    <td style="padding:8px 0;border-top:1px solid ${color.lavender};${bottom}"><strong>${esc(r.left.trim())}</strong></td>`,
              `    <td align="right" style="padding:8px 0;border-top:1px solid ${color.lavender};${bottom}color:${color.muted};font-size:13px;">${esc(r.right.trim())}</td>`,
              '  </tr>',
            );
          }),
          '</table>',
        )
      : '';

  const validList = card.listItems.map((i) => i.trim()).filter(Boolean);
  const list =
    validList.length > 0
      ? lines(
          card.listHeading.trim() !== '' &&
            `<div style="color:${color.navy};font-size:17px;font-weight:700;padding:20px 0 6px 0;">${esc(card.listHeading.trim())}</div>`,
          '<ol style="margin:0;padding-left:22px;font-size:15px;line-height:1.6;">',
          ...validList.map((item) => `  <li style="margin:0 0 4px 0;">${esc(item)}</li>`),
          '</ol>',
        )
      : '';

  const photo = renderPhoto(card.image, 552, '18px 0 0 0');
  const callout =
    card.calloutText.trim() !== ''
      ? lines(
          `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${color.lavender}" style="width:100%;background-color:${color.lavender};border:0;border-radius:${R_CARD};margin-top:16px;">`,
          '  <tr>',
          `    <td style="border:0;padding:16px;${FONT}color:${color.navy};font-size:15px;line-height:1.6;">${esc(card.calloutText.trim())}</td>`,
          '  </tr>',
          '</table>',
        )
      : '';

  const linkHref = safeUrl(card.linkUrl);
  const link =
    linkHref !== null && card.linkLabel.trim() !== ''
      ? `<p style="margin:14px 0 0 0;">${anchor(linkHref, `color:${color.navy};font-weight:700;text-decoration:underline;`, esc(card.linkLabel.trim()))}</p>`
      : '';

  const inner = lines(
    cardHeader(card.badge, card.title, theme),
    '<tr>',
    `  <td style="border:0;padding:18px 20px 22px 20px;${FONT}color:${color.ink};font-size:16px;line-height:1.6;">`,
    card.intro.trim() !== '' && `<p style="margin:0;">${esc(card.intro.trim())}</p>`,
    statBand,
    table,
    list,
    photo,
    callout,
    link,
    '  </td>',
    '</tr>',
  );
  return wrapCard(inner, { topGap });
}

function renderDirectory(card: StudioDirectoryCard, theme: StudioTheme, topGap: boolean): string {
  const hasPreview =
    card.previewHeading.trim() !== '' ||
    card.previewText.trim() !== '' ||
    safeUrl(card.previewImage.url) !== null;
  const preview = hasPreview
    ? lines(
        `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${color.lavender}" style="width:100%;background-color:${color.lavender};border:0;border-radius:${R_CARD};margin-top:16px;">`,
        '  <tr>',
        `    <td style="border:0;padding:16px;${FONT}color:${color.navy};font-size:15px;line-height:1.6;">`,
        card.previewHeading.trim() !== '' &&
          `      <div style="font-size:17px;font-weight:700;color:${color.navy};padding-bottom:6px;">${esc(card.previewHeading.trim())}</div>`,
        card.previewText.trim() !== '' &&
          `      <p style="margin:0 0 12px 0;color:${color.ink};">${esc(card.previewText.trim())}</p>`,
        renderPhoto(card.previewImage, 520, '0'),
        '    </td>',
        '  </tr>',
        '</table>',
      )
    : '';

  const validEntries = card.entries.filter(
    (e) => e.department.trim() !== '' && isBareEmail(e.email.trim()),
  );
  const table =
    validEntries.length > 0
      ? lines(
          card.listHeading.trim() !== '' &&
            `<div style="color:${color.navy};font-size:17px;font-weight:700;padding:20px 0 6px 0;">${esc(card.listHeading.trim())}</div>`,
          card.listIntro.trim() !== '' &&
            `<p style="margin:0 0 10px 0;font-size:15px;line-height:1.5;">${esc(card.listIntro.trim())}</p>`,
          `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;border:0;border-collapse:collapse;${FONT}font-size:14px;color:${color.ink};">`,
          ...validEntries.map((e, i) => {
            const bottom =
              i === validEntries.length - 1 ? `border-bottom:1px solid ${color.lavender};` : '';
            const href = safeUrl(`mailto:${e.email.trim()}`);
            return `  <tr><td style="padding:6px 0;border-top:1px solid ${color.lavender};${bottom}"><strong>${esc(e.department.trim())}:</strong> ${href ? anchor(href, `color:${color.navy};font-weight:700;text-decoration:underline;`, esc(e.email.trim())) : esc(e.email.trim())}</td></tr>`;
          }),
          '</table>',
        )
      : '';

  const inner = lines(
    cardHeader(card.badge, card.title, theme),
    '<tr>',
    `  <td style="border:0;padding:18px 20px 22px 20px;${FONT}color:${color.ink};font-size:16px;line-height:1.6;">`,
    card.intro.trim() !== '' && `<p style="margin:0;">${esc(card.intro.trim())}</p>`,
    preview,
    table,
    '  </td>',
    '</tr>',
  );
  return wrapCard(inner, { topGap });
}

function renderDates(card: StudioDatesCard, theme: StudioTheme, topGap: boolean): string {
  const rows = card.items
    .filter((i) => i.title.trim() !== '' || i.dateLabel.trim() !== '')
    .map((item, idx) => {
      const topBorder = idx === 0 ? '' : `border-top:1px solid ${color.white};`;
      const href = safeUrl(item.url);
      const titleHtml =
        href !== null
          ? anchor(
              href,
              `color:${color.navy};font-weight:700;font-size:16px;text-decoration:underline;`,
              esc(item.title.trim()),
            )
          : esc(item.title.trim());
      const tagTone = /volunteer/i.test(item.tag) ? 'navy' : 'white';
      return lines(
        '  <tr>',
        `    <td style="border:0;${topBorder}padding:10px 0;${FONT}">`,
        item.dateLabel.trim() !== '' &&
          `      <div style="font-size:13px;font-weight:700;color:${color.navy};padding-bottom:2px;">${esc(item.dateLabel.trim())}</div>`,
        `      <div style="color:${color.navy};font-weight:700;font-size:16px;">${titleHtml}${item.tag.trim() !== '' ? ` ${smallTag(item.tag, tagTone)}` : ''}</div>`,
        item.detail.trim() !== '' &&
          `      <div style="font-size:14px;color:${color.ink};padding-top:4px;">${esc(item.detail.trim())}</div>`,
        '    </td>',
        '  </tr>',
      );
    });

  const btn = inlineButton(card.buttonLabel, card.buttonUrl, 'navy');
  const inner = lines(
    cardHeader(card.badge, card.title, theme),
    '<tr>',
    `  <td bgcolor="${color.goldPale}" style="background-color:${color.goldPale};border:0;border-radius:0 0 ${R_CARD} ${R_CARD};padding:12px 20px 20px 20px;${FONT}">`,
    rows.length > 0 &&
      lines(
        '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;border:0;border-collapse:collapse;">',
        ...rows,
        '</table>',
      ),
    btn !== '' && `<div style="margin-top:12px;">${btn}</div>`,
    card.noteText.trim() !== '' &&
      `<div style="font-size:14px;color:${color.ink};padding-top:10px;">${esc(card.noteText.trim())}</div>`,
    '  </td>',
    '</tr>',
  );
  return wrapCard(inner, { topGap, bg: color.goldPale });
}

function renderHorizon(card: StudioHorizonCard, theme: StudioTheme, topGap: boolean): string {
  const validItems = card.items.filter((i) => i.title.trim() !== '' || i.dateLabel.trim() !== '');
  const rows = validItems.map((item, idx) => {
    const bg = idx % 2 === 0 ? color.white : color.lavender;
    const href = safeUrl(item.url);
    const titleHtml =
      href !== null
        ? anchor(
            href,
            `color:${color.navy};font-weight:700;text-decoration:underline;`,
            esc(item.title.trim()),
          )
        : esc(item.title.trim());
    return lines(
      '  <tr>',
      `    <td bgcolor="${bg}" style="background-color:${bg};border:0;padding:12px 20px;${FONT}">`,
      item.dateLabel.trim() !== '' &&
        `      <div style="color:${color.navy};font-size:13px;font-weight:700;">${esc(item.dateLabel.trim())}</div>`,
      `      <div style="color:${color.navy};font-size:15px;font-weight:700;">${titleHtml}${item.tag.trim() !== '' ? ` ${smallTag(item.tag, 'navy')}` : ''}</div>`,
      item.detail.trim() !== '' &&
        `      <div style="color:${color.ink};font-size:13px;padding-top:2px;">${esc(item.detail.trim())}</div>`,
      '    </td>',
      '  </tr>',
    );
  });

  const footerHref = safeUrl(card.footerLinkUrl);
  const footerRow =
    footerHref !== null && card.footerLinkLabel.trim() !== ''
      ? lines(
          '  <tr>',
          `    <td bgcolor="${color.white}" style="background-color:${color.white};border:0;border-radius:0 0 ${R_CARD} ${R_CARD};padding:12px 20px;${FONT}">`,
          `      ${anchor(footerHref, `color:${color.navy};font-weight:700;font-size:14px;text-decoration:underline;`, esc(card.footerLinkLabel.trim()))}`,
          '    </td>',
          '  </tr>',
        )
      : '';

  const inner = lines(
    cardHeader(card.badge, card.title, theme, card.intro),
    '<tr>',
    '  <td style="padding:0;border:0;">',
    '    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;border:0;border-collapse:collapse;">',
    ...rows,
    footerRow,
    '    </table>',
    '  </td>',
    '</tr>',
  );
  return wrapCard(inner, { topGap });
}

function renderPhotoAsk(card: StudioPhotoAskCard, theme: StudioTheme, topGap: boolean): string {
  const linkHref = safeUrl(card.linkUrl);
  const linkHtml =
    linkHref !== null && card.linkLabel.trim() !== ''
      ? ` ${anchor(linkHref, `color:${color.navy};font-weight:700;text-decoration:underline;`, esc(card.linkLabel.trim()))}.`
      : '';
  const divSrc = safeUrl(card.dividerUrl);
  const inner = lines(
    '<tr>',
    `  <td style="border:0;padding:16px 20px ${divSrc !== null ? '10px' : '16px'} 20px;${FONT}color:${color.ink};font-size:15px;line-height:1.6;">`,
    `    <p style="margin:0;font-style:italic;">${esc(card.text.trim())}${linkHtml}</p>`,
    '  </td>',
    '</tr>',
    divSrc !== null &&
      lines(
        '<tr>',
        '  <td style="border:0;padding:0 20px 14px 20px;">',
        `    <img src="${escAttr(divSrc)}" width="552" alt="${escAttr(card.dividerAlt.trim() || 'Decorative divider')}" style="display:block;width:552px;max-width:100%;height:auto;border:0;margin:0 auto;">`,
        '  </td>',
        '</tr>',
      ),
  );
  return wrapCard(inner, { topGap, goldTop: THEME_STYLES[theme].hasAccent, theme });
}

function renderFeedback(card: StudioFeedbackCard, theme: StudioTheme, topGap: boolean): string {
  const mailHref = isBareEmail(card.email.trim())
    ? safeUrl(
        `mailto:${card.email.trim()}?subject=${encodeURIComponent(card.subject)}&body=${encodeURIComponent(card.body)}`,
      )
    : null;
  const divSrc = safeUrl(card.dividerUrl);
  const inner = lines(
    '<tr>',
    `  <td align="center" style="border:0;padding:20px 20px 14px 20px;${FONT}color:${color.ink};font-size:16px;line-height:1.5;">`,
    `    ${esc(card.question.trim())}`,
    mailHref !== null &&
      `<br>${anchor(mailHref, `color:${color.navy};font-weight:700;text-decoration:underline;`, esc(card.linkLabel.trim() || 'Reply with feedback'))}`,
    card.note.trim() !== '' &&
      `    <div style="color:${color.muted};font-size:14px;padding-top:4px;">${esc(card.note.trim())}</div>`,
    '  </td>',
    '</tr>',
    divSrc !== null &&
      lines(
        '<tr>',
        '  <td style="border:0;padding:0 20px 14px 20px;">',
        `    <img src="${escAttr(divSrc)}" width="552" alt="${escAttr(card.dividerAlt.trim() || 'Decorative divider')}" style="display:block;width:552px;max-width:100%;height:auto;border:0;margin:0 auto;">`,
        '  </td>',
        '</tr>',
      ),
    (card.closingText.trim() !== '' || card.signer.trim() !== '') &&
      lines(
        '<tr>',
        `  <td style="border:0;padding:0 20px 20px 20px;${FONT}color:${color.ink};font-size:16px;line-height:1.6;">`,
        card.closingText.trim() !== '' &&
          `    <p style="margin:0 0 8px 0;">${esc(card.closingText.trim())}</p>`,
        card.signer.trim() !== '' &&
          `    <p style="margin:0;font-weight:700;">${esc(card.signer.trim())}</p>`,
        '  </td>',
        '</tr>',
      ),
  );
  return wrapCard(inner, { topGap, goldTop: THEME_STYLES[theme].hasAccent, theme });
}

function renderFooter(
  card: StudioFooterCard,
  theme: StudioTheme,
  doc: StudioDocument,
  settings: PackSettings,
  topGap: boolean,
): string {
  const ts = THEME_STYLES[theme];
  const linkItems = settings.standingLinks
    .map((l) => {
      const href = safeUrl(l.url);
      return href
        ? anchor(
            href,
            `color:${color.goldLight};font-weight:700;text-decoration:underline;`,
            esc(l.label),
          )
        : '';
    })
    .filter(Boolean);
  const contact = card.contactEmail.trim() || settings.email.contact;
  const mailHref = isBareEmail(contact) ? safeUrl(`mailto:${contact}`) : null;
  const edition = card.holidayLabel.trim() || ts.editionLabel;
  const editionLine =
    ts.hasAccent && edition !== ''
      ? `<div style="color:${color.goldLight};font-size:11px;font-weight:700;letter-spacing:1px;text-transform:uppercase;padding-bottom:6px;">${esc(edition)} &middot; ${esc(doc.issue.trim())}</div>`
      : '';
  const inner = lines(
    '<tr>',
    `  <td style="border:0;padding:20px;${FONT}font-size:14px;line-height:1.6;color:${color.lavender};">`,
    editionLine,
    linkItems.length > 0 && `    More from the pack: ${linkItems.join(' &middot; ')}`,
    mailHref !== null &&
      `    <br><br>Questions or feedback: ${anchor(mailHref, `color:${color.goldLight};font-weight:700;text-decoration:underline;`, esc(contact))}`,
    '  </td>',
    '</tr>',
  );
  return wrapCard(inner, { topGap, bg: ts.headerBg, goldTop: ts.hasAccent, theme });
}

function renderCard(
  card: StudioCard,
  theme: StudioTheme,
  doc: StudioDocument,
  settings: PackSettings,
  topGap: boolean,
): string {
  switch (card.kind) {
    case 'masthead':
      return renderMasthead(card, theme, doc, settings, topGap);
    case 'story':
      return renderStory(card, theme, topGap);
    case 'den-spotlight':
      return renderDenSpotlight(card, theme, topGap);
    case 'service-recap':
      return renderServiceRecap(card, theme, topGap);
    case 'stats':
      return renderStats(card, theme, topGap);
    case 'directory':
      return renderDirectory(card, theme, topGap);
    case 'dates':
      return renderDates(card, theme, topGap);
    case 'horizon':
      return renderHorizon(card, theme, topGap);
    case 'photo-ask':
      return renderPhotoAsk(card, theme, topGap);
    case 'feedback':
      return renderFeedback(card, theme, topGap);
    case 'footer':
      return renderFooter(card, theme, doc, settings, topGap);
  }
}

export function renderStudio(
  doc: StudioDocument,
  settings: PackSettings = defaultSettings(),
): string {
  const masthead = doc.cards.find((c) => c.enabled && c.kind === 'masthead');
  const readTime = studioReadTimeText(doc);
  const previewBase =
    masthead && masthead.kind === 'masthead' && masthead.summary.trim() !== ''
      ? masthead.summary.trim()
      : `${doc.issue.trim()} Pack 137 newsletter.`;
  const previewText = `${previewBase} ${readTime}`;

  const renderedCards = doc.cards
    .filter((c) => c.enabled)
    .map((card, index) => renderCard(card, doc.theme, doc, settings, index > 0));

  return lines(
    '<!--[if mso]>',
    '<noscript>',
    '  <xml>',
    '    <o:OfficeDocumentSettings>',
    '      <o:PixelsPerInch>96</o:PixelsPerInch>',
    '    </o:OfficeDocumentSettings>',
    '  </xml>',
    '</noscript>',
    '<![endif]-->',
    '<!-- Preview text -->',
    `<div style="display:none;font-size:1px;line-height:1px;max-height:0;max-width:0;opacity:0;overflow:hidden;mso-hide:all;">${esc(previewText)} &#847;&zwnj; &#847;&zwnj; &#847;&zwnj; &#847;&zwnj; &#847;&zwnj; &#847;&zwnj;&nbsp;</div>`,
    '',
    `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;background-color:${color.greyPage};border:0;border-collapse:collapse;${FONT}">`,
    '  <tr>',
    '    <td align="center" style="border:0;padding:16px 8px;">',
    `      <!--[if mso]><table role="presentation" width="${maxEmailWidth}" cellpadding="0" cellspacing="0" border="0" style="border:0;border-collapse:collapse;"><tr><td style="border:0;"><![endif]-->`,
    `      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:${maxEmailWidth}px;margin:0 auto;border:0;border-collapse:collapse;${FONT}">`,
    ...renderedCards,
    '      </table>',
    '      <!--[if mso]></td></tr></table><![endif]-->',
    '    </td>',
    '  </tr>',
    '</table>',
  );
}
