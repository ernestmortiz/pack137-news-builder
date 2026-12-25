/**
 * The letter's outer structure (build spec, sections 6 and 8.2): the grey page and the centered
 * 600px card. Hidden preheader divs, HTML comments, MSO conditionals, and VML are omitted because
 * TroopTrack's mailer rejects messages containing them.
 */
import { packConfig } from '../../config/pack.config';
import { color, fontStack, maxEmailWidth, radius } from '../../config/tokens';
import { formatMonthYear, type MonthOfYear } from '../../core/dates';
import { defaultSettings, type PackSettings } from '../../core/settings';
import { esc, indent, lines, safeWebUrl, escAttr } from '../components';
import { row } from './layout';

/** Masthead: round logo, eyebrow, title and the month. */
export function mastheadRow(
  issue: MonthOfYear,
  settings: PackSettings = defaultSettings(),
): string {
  const logo = safeWebUrl(settings.logoUrl);
  const logoCell =
    logo === null
      ? ''
      : `<td valign="middle" align="center" style="padding:16px 8px 16px 16px;width:110px;color:${color.lavender};font-family:${fontStack};font-size:12px;"><img src="${escAttr(logo)}" width="90" height="90" alt="${escAttr(`Cranford Cub Scouts ${packConfig.packName} logo`)}" style="display:block;width:90px;max-width:100%;height:90px;border-radius:50%;border:0;"></td>`;
  const textCell = lines(
    `<td valign="middle" style="padding:16px 20px 16px 8px;font-family:${fontStack};">`,
    `  <div style="color:${color.goldLight};font-size:11px;font-weight:700;letter-spacing:0.5px;">${esc(packConfig.eyebrow)}</div>`,
    `  <h1 style="margin:4px 0 0 0;color:${color.white};font-size:22px;font-weight:700;line-height:1.3;">${esc(packConfig.monthlyTitle)}</h1>`,
    `  <p style="margin:4px 0 0 0;color:${color.lavender};font-size:13px;">${esc(formatMonthYear(issue))}</p>`,
    '</td>',
  );
  const table = lines(
    `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${color.navyMasthead}" style="background-color:${color.navyMasthead};border-radius:${radius.panel}px;width:100%;border-collapse:separate;">`,
    '  <tr>',
    logoCell === '' ? '' : indent(logoCell, 4),
    indent(textCell, 4),
    '  </tr>',
    '</table>',
  );
  return row('24px 24px 8px 24px', table);
}

/** Wraps the card rows in the grey page and centered 600px card (TroopTrack-safe: no comments/MSO/preheader). */
export function letterShell(_preview: string, rows: string): string {
  const card = lines(
    `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" align="center" bgcolor="${color.white}" style="width:100%;max-width:${maxEmailWidth}px;background-color:${color.white};border-radius:${radius.panel}px;margin:0 auto;border-collapse:separate;font-family:${fontStack};word-break:break-word;">`,
    indent(rows, 2),
    '</table>',
  );
  return (
    lines(
      `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${color.greyPage}" style="background-color:${color.greyPage};width:100%;">`,
      '  <tr>',
      `    <td align="center" style="padding:24px 12px;">`,
      indent(card, 6),
      '    </td>',
      '  </tr>',
      '</table>',
    ) + '\n'
  );
}
