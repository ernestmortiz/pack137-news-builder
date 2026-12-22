/**
 * Pure data model for the template-first Pack 137 Newsletter Studio.
 * Supports floating-card monthly letters, holiday themes, weekly announcements,
 * equal side-by-side photo pairs, and animated GIF banner/divider slots.
 */
export type StudioTheme =
  'standard' | 'holiday' | 'fall' | 'camping' | 'derby' | 'spring' | 'summer';

export interface StudioThemeMeta {
  id: StudioTheme;
  label: string;
  editionLabel: string;
  suggestedBannerFile: string;
}

export const STUDIO_THEMES: StudioThemeMeta[] = [
  { id: 'standard', label: 'Standard', editionLabel: '', suggestedBannerFile: '' },
  {
    id: 'holiday',
    label: 'Holiday Edition',
    editionLabel: 'Holiday Edition',
    suggestedBannerFile: 'pack137-holiday-banner.gif',
  },
  {
    id: 'fall',
    label: 'Fall',
    editionLabel: 'Fall Edition',
    suggestedBannerFile: 'pack137-fall-banner.gif',
  },
  {
    id: 'camping',
    label: 'Camping',
    editionLabel: 'Campout Edition',
    suggestedBannerFile: 'pack137-camping-banner.gif',
  },
  {
    id: 'derby',
    label: 'Pinewood Derby',
    editionLabel: 'Race Day Edition',
    suggestedBannerFile: 'pack137-derby-banner.gif',
  },
  {
    id: 'spring',
    label: 'Spring',
    editionLabel: 'Spring Edition',
    suggestedBannerFile: 'pack137-spring-banner.gif',
  },
  {
    id: 'summer',
    label: 'Summer',
    editionLabel: 'Summer Edition',
    suggestedBannerFile: 'pack137-summer-banner.gif',
  },
];

export const VALID_STUDIO_THEMES = new Set<StudioTheme>(STUDIO_THEMES.map((t) => t.id));

export interface StudioQuote {
  id: string;
  text: string;
  attribution: string;
  italic: boolean;
}

export interface StudioStat {
  id: string;
  value: string;
  label: string;
}

export interface StudioRow {
  id: string;
  left: string;
  right: string;
}

export interface StudioDirectoryEntry {
  id: string;
  department: string;
  email: string;
}

export interface StudioDateItem {
  id: string;
  dateLabel: string;
  title: string;
  url: string;
  tag: string;
  detail: string;
}

export interface StudioPhotoRef {
  url: string;
  alt: string;
  width: number;
  caption?: string;
}

export interface StudioMastheadCard {
  id: string;
  kind: 'masthead';
  enabled: boolean;
  eyebrow: string;
  title: string;
  issue: string;
  bannerUrl: string;
  bannerAlt: string;
  summary: string;
  greeting: string;
  intro: string;
}

export interface StudioStoryCard {
  id: string;
  kind: 'story';
  enabled: boolean;
  badge: string;
  title: string;
  paragraphs: string[];
  photo: StudioPhotoRef;
  calloutTone: 'none' | 'lavender' | 'goldPale';
  calloutTitle: string;
  calloutText: string;
  buttonLabel: string;
  buttonUrl: string;
}

export interface StudioDenSpotlightCard {
  id: string;
  kind: 'den-spotlight';
  enabled: boolean;
  badge: string;
  title: string;
  spotlightUrl: string;
  spotlightAlt: string;
  heroPhoto: StudioPhotoRef;
  intro: string;
  pairLeft: StudioPhotoRef;
  pairRight: StudioPhotoRef;
  quotesHeading: string;
  quotes: StudioQuote[];
  closingPhoto: StudioPhotoRef;
  leadersLine: string;
  committeeLine: string;
  inviteText: string;
  inviteEmail: string;
}

export interface StudioServiceRecapCard {
  id: string;
  kind: 'service-recap';
  enabled: boolean;
  badge: string;
  title: string;
  heroPhoto: StudioPhotoRef;
  summary: string;
  pairLeft: StudioPhotoRef;
  pairRight: StudioPhotoRef;
  quotesHeading: string;
  quotes: StudioQuote[];
  highlightGifUrl: string;
  highlightGifAlt: string;
  shoutoutText: string;
}

export interface StudioStatsCard {
  id: string;
  kind: 'stats';
  enabled: boolean;
  badge: string;
  title: string;
  intro: string;
  stats: StudioStat[];
  tableHeading: string;
  tableRows: StudioRow[];
  listHeading: string;
  listItems: string[];
  image: StudioPhotoRef;
  calloutText: string;
  linkLabel: string;
  linkUrl: string;
}

export interface StudioDirectoryCard {
  id: string;
  kind: 'directory';
  enabled: boolean;
  badge: string;
  title: string;
  intro: string;
  previewHeading: string;
  previewText: string;
  previewImage: StudioPhotoRef;
  listHeading: string;
  listIntro: string;
  entries: StudioDirectoryEntry[];
}

export interface StudioDatesCard {
  id: string;
  kind: 'dates';
  enabled: boolean;
  badge: string;
  title: string;
  items: StudioDateItem[];
  buttonLabel: string;
  buttonUrl: string;
  noteText: string;
}

export interface StudioHorizonCard {
  id: string;
  kind: 'horizon';
  enabled: boolean;
  badge: string;
  title: string;
  intro: string;
  items: StudioDateItem[];
  footerLinkLabel: string;
  footerLinkUrl: string;
}

export interface StudioPhotoAskCard {
  id: string;
  kind: 'photo-ask';
  enabled: boolean;
  text: string;
  linkLabel: string;
  linkUrl: string;
  dividerUrl: string;
  dividerAlt: string;
}

export interface StudioFeedbackCard {
  id: string;
  kind: 'feedback';
  enabled: boolean;
  question: string;
  linkLabel: string;
  email: string;
  subject: string;
  body: string;
  note: string;
  dividerUrl: string;
  dividerAlt: string;
  closingText: string;
  signer: string;
}

export interface StudioFooterCard {
  id: string;
  kind: 'footer';
  enabled: boolean;
  holidayLabel: string;
  contactEmail: string;
}

export type StudioCard =
  | StudioMastheadCard
  | StudioStoryCard
  | StudioDenSpotlightCard
  | StudioServiceRecapCard
  | StudioStatsCard
  | StudioDirectoryCard
  | StudioDatesCard
  | StudioHorizonCard
  | StudioPhotoAskCard
  | StudioFeedbackCard
  | StudioFooterCard;

export type StudioCardKind = StudioCard['kind'];

export interface StudioDocument {
  kind: 'pack137-studio-draft';
  version: 2;
  theme: StudioTheme;
  issue: string;
  cards: StudioCard[];
}

export const CARD_KIND_META: Record<StudioCardKind, { label: string; description: string }> = {
  masthead: {
    label: 'Header & intro',
    description: 'Pack masthead, optional animated holiday banner, summary, and welcome.',
  },
  story: {
    label: 'Story / announcement',
    description: 'Flexible card with paragraphs, photo or GIF, callout box, and button.',
  },
  'den-spotlight': {
    label: 'Den spotlight',
    description: 'Spotlight banner GIF, hero photo, equal photo pair, quotes, and credits.',
  },
  'service-recap': {
    label: 'Service recap',
    description: 'Hero photo, summary, equal photo pair, parent quotes, GIF, and shout-out.',
  },
  stats: {
    label: 'Stats & details',
    description: 'Three-column navy/gold stat band, data table, ranked list, and infographic.',
  },
  directory: {
    label: 'Directory / emails',
    description: 'Preview box plus a clickable list of department or team email addresses.',
  },
  dates: {
    label: 'Important dates',
    description: 'High-contrast gold calendar card with stacked dates, tags, and action button.',
  },
  horizon: {
    label: 'On the horizon',
    description: 'Tentative save-the-date list with alternating white and lavender rows.',
  },
  'photo-ask': {
    label: 'Photo & story ask',
    description: 'Compact invite to submit photos with an optional animated divider GIF.',
  },
  feedback: {
    label: 'Feedback & sign-off',
    description: 'One-line reply prompt, optional animated divider GIF, and closing note.',
  },
  footer: {
    label: 'Pack footer',
    description: 'Standing pack links and contact email with optional Holiday Edition label.',
  },
};

let seq = 0;

export function makeId(prefix = 'c'): string {
  seq += 1;
  return `${prefix}-${Date.now().toString(36)}-${seq.toString(36)}`;
}

export function createEmptyCard(kind: StudioCardKind): StudioCard {
  const id = makeId(kind);
  switch (kind) {
    case 'masthead':
      return {
        id,
        kind,
        enabled: true,
        eyebrow: 'Cranford Cub Scouts',
        title: 'Pack 137 Stories',
        issue: 'December 2026',
        bannerUrl: '',
        bannerAlt: 'Animated seasonal banner from Pack 137.',
        summary: 'Updates from around the pack.',
        greeting: 'Hi Pack 137 families,',
        intro: 'Thank you for being part of Pack 137. Here is what is happening this month.',
      };
    case 'story':
      return {
        id,
        kind,
        enabled: true,
        badge: 'Pack update',
        title: 'New section heading',
        paragraphs: ['Write your update here in plain, friendly language.'],
        photo: { url: '', alt: '', width: 552, caption: '' },
        calloutTone: 'none',
        calloutTitle: '',
        calloutText: '',
        buttonLabel: '',
        buttonUrl: '',
      };
    case 'den-spotlight':
      return {
        id,
        kind,
        enabled: true,
        badge: 'Den spotlight',
        title: 'Get to know a den',
        spotlightUrl: '',
        spotlightAlt: 'Animated den spotlight banner.',
        heroPhoto: { url: '', alt: '', width: 552 },
        intro: 'Share what makes this den special and how scouting builds community.',
        pairLeft: { url: '', alt: '', width: 270 },
        pairRight: { url: '', alt: '', width: 270 },
        quotesHeading: 'In their own words',
        quotes: [
          {
            id: makeId('q'),
            text: 'Add a favorite scout quote here.',
            attribution: 'Scout first name',
            italic: true,
          },
        ],
        closingPhoto: { url: '', alt: '', width: 552 },
        leadersLine: 'Den leaders: Add leader names',
        committeeLine: '',
        inviteText: 'Want your den featured next? Send a quick note to',
        inviteEmail: 'communications@cranfordcubscouts.org',
      };
    case 'service-recap':
      return {
        id,
        kind,
        enabled: true,
        badge: 'Community service',
        title: 'Community service recap',
        heroPhoto: { url: '', alt: '', width: 552 },
        summary: 'Share what scouts helped collect, build, or support during this service event.',
        pairLeft: { url: '', alt: '', width: 270 },
        pairRight: { url: '', alt: '', width: 270 },
        quotesHeading: 'From the parents who were there',
        quotes: [
          {
            id: makeId('q'),
            text: 'Add a parent or scout reflection from the event.',
            attribution: 'Pack parent',
            italic: true,
          },
        ],
        highlightGifUrl: '',
        highlightGifAlt: 'Animated highlight from the service event.',
        shoutoutText: 'A big thank-you to every volunteer who helped make this event a success!',
      };
    case 'stats':
      return {
        id,
        kind,
        enabled: true,
        badge: 'By the numbers',
        title: 'Key numbers update',
        intro: 'Add a brief overview before the stat band.',
        stats: [
          { id: makeId('s'), value: '0', label: 'metric one' },
          { id: makeId('s'), value: '0', label: 'metric two' },
          { id: makeId('s'), value: 'TBD', label: 'date or goal' },
        ],
        tableHeading: '',
        tableRows: [],
        listHeading: '',
        listItems: [],
        image: { url: '', alt: '', width: 552, caption: '' },
        calloutText: '',
        linkLabel: '',
        linkUrl: '',
      };
    case 'directory':
      return {
        id,
        kind,
        enabled: true,
        badge: 'Informational notice',
        title: 'Team directory',
        intro: 'Reach out directly to the right volunteer team using any email below.',
        previewHeading: '',
        previewText: '',
        previewImage: { url: '', alt: '', width: 520 },
        listHeading: 'Contact emails',
        listIntro: 'Use any address below for questions or to get involved.',
        entries: [
          {
            id: makeId('d'),
            department: 'Communications',
            email: 'communications@cranfordcubscouts.org',
          },
        ],
      };
    case 'dates':
      return {
        id,
        kind,
        enabled: true,
        badge: 'Pack calendar',
        title: 'Important upcoming dates',
        items: [
          {
            id: makeId('dt'),
            dateLabel: 'Sat Jan 23',
            title: 'Upcoming pack event',
            url: '',
            tag: 'Please RSVP',
            detail: 'Add time, location, or quick details.',
          },
        ],
        buttonLabel: '',
        buttonUrl: '',
        noteText: '',
      };
    case 'horizon':
      return {
        id,
        kind,
        enabled: true,
        badge: 'Save the date',
        title: 'On the horizon',
        intro: 'These dates are tentative while details are finalized.',
        items: [
          {
            id: makeId('hz'),
            dateLabel: 'Sat Feb 6',
            title: 'Future outing',
            url: '',
            tag: 'Lead needed',
            detail: 'Add a short note if a parent lead is needed.',
          },
        ],
        footerLinkLabel: 'Open the year at a glance',
        footerLinkUrl: '',
      };
    case 'photo-ask':
      return {
        id,
        kind,
        enabled: true,
        text: 'If you attended a recent pack or den event, please send us a photo and a favorite moment from your scout so we can include more families in next month\u0027s issue.',
        linkLabel: 'Upload photos here',
        linkUrl: 'https://forms.gle/PvVux1W4764mSD6T7',
        dividerUrl: '',
        dividerAlt: 'Animated decorative divider.',
      };
    case 'feedback':
      return {
        id,
        kind,
        enabled: true,
        question: 'Quick question: what should we keep, and what would you like to see more of?',
        linkLabel: 'Reply with feedback',
        email: 'communications@cranfordcubscouts.org',
        subject: 'Feedback on Pack 137 Stories',
        body: 'Keep: \nMore of: \n',
        note: 'One line is plenty. We share what we hear in the next issue.',
        dividerUrl: '',
        dividerAlt: 'Animated decorative divider.',
        closingText: 'Thank you for being part of Pack 137.',
        signer: 'Pack 137 committee',
      };
    case 'footer':
      return {
        id,
        kind,
        enabled: true,
        holidayLabel: 'Holiday Edition',
        contactEmail: 'cranfordpack137@gmail.com',
      };
  }
}

export function cardSummaryTitle(card: StudioCard): string {
  switch (card.kind) {
    case 'masthead':
      return card.title || 'Header & intro';
    case 'story':
    case 'den-spotlight':
    case 'service-recap':
    case 'stats':
    case 'directory':
    case 'dates':
    case 'horizon':
      return card.title || CARD_KIND_META[card.kind].label;
    case 'photo-ask':
      return 'Photo & story ask';
    case 'feedback':
      return 'Feedback & sign-off';
    case 'footer':
      return 'Pack footer';
  }
}

function countWordsInText(text: string): number {
  return text
    .trim()
    .split(/\s+/)
    .filter((w) => w.length > 0).length;
}

export function studioWordCount(doc: StudioDocument): number {
  let words = 0;
  for (const card of doc.cards) {
    if (!card.enabled) continue;
    switch (card.kind) {
      case 'masthead':
        words += countWordsInText(
          `${card.eyebrow} ${card.title} ${card.issue} ${card.summary} ${card.greeting} ${card.intro}`,
        );
        break;
      case 'story':
        words += countWordsInText(
          `${card.badge} ${card.title} ${card.paragraphs.join(' ')} ${card.calloutTitle} ${card.calloutText}`,
        );
        break;
      case 'den-spotlight':
        words += countWordsInText(
          `${card.badge} ${card.title} ${card.intro} ${card.quotesHeading} ${card.quotes.map((q) => `${q.text} ${q.attribution}`).join(' ')} ${card.leadersLine} ${card.committeeLine} ${card.inviteText}`,
        );
        break;
      case 'service-recap':
        words += countWordsInText(
          `${card.badge} ${card.title} ${card.summary} ${card.quotesHeading} ${card.quotes.map((q) => `${q.text} ${q.attribution}`).join(' ')} ${card.shoutoutText}`,
        );
        break;
      case 'stats':
        words += countWordsInText(
          `${card.badge} ${card.title} ${card.intro} ${card.stats.map((s) => `${s.value} ${s.label}`).join(' ')} ${card.tableHeading} ${card.tableRows.map((r) => `${r.left} ${r.right}`).join(' ')} ${card.listHeading} ${card.listItems.join(' ')} ${card.calloutText}`,
        );
        break;
      case 'directory':
        words += countWordsInText(
          `${card.badge} ${card.title} ${card.intro} ${card.previewHeading} ${card.previewText} ${card.listHeading} ${card.listIntro} ${card.entries.map((e) => e.department).join(' ')}`,
        );
        break;
      case 'dates':
      case 'horizon':
        words += countWordsInText(
          `${card.badge} ${card.title} ${card.items.map((i) => `${i.dateLabel} ${i.title} ${i.tag} ${i.detail}`).join(' ')}`,
        );
        break;
      case 'photo-ask':
        words += countWordsInText(`${card.text} ${card.linkLabel}`);
        break;
      case 'feedback':
        words += countWordsInText(
          `${card.question} ${card.linkLabel} ${card.note} ${card.closingText} ${card.signer}`,
        );
        break;
      case 'footer':
        break;
    }
  }
  return words;
}

export function studioReadTimeText(doc: StudioDocument): string {
  const words = studioWordCount(doc);
  const mins = Math.max(1, Math.round(words / 220));
  const article = mins === 8 || mins === 11 || mins === 18 ? 'an' : 'a';
  return `About ${article} ${mins} minute read.`;
}

export function duplicateCard(card: StudioCard): StudioCard {
  const cloned = JSON.parse(JSON.stringify(card)) as StudioCard;
  cloned.id = makeId(card.kind);
  return cloned;
}

export function serializeStudioDraft(doc: StudioDocument): string {
  return JSON.stringify(doc, null, 2);
}

export function parseStudioDraft(raw: string): StudioDocument | null {
  try {
    const parsed: unknown = JSON.parse(raw);
    if (
      typeof parsed !== 'object' ||
      parsed === null ||
      (parsed as { kind?: unknown }).kind !== 'pack137-studio-draft' ||
      !Array.isArray((parsed as { cards?: unknown }).cards)
    ) {
      return null;
    }
    const candidate = parsed as StudioDocument;
    return {
      kind: 'pack137-studio-draft',
      version: 2,
      theme: VALID_STUDIO_THEMES.has(candidate.theme) ? candidate.theme : 'standard',
      issue: typeof candidate.issue === 'string' ? candidate.issue : 'December 2026',
      cards: candidate.cards,
    };
  } catch {
    return null;
  }
}
