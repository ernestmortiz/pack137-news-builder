/**
 * Starter templates for the template-first Pack 137 Newsletter Studio.
 * Public-repo safe: uses generic placeholder examples (no children's names or private emails).
 */
import { packConfig } from '../config/pack.config';
import { createEmptyCard, makeId, type StudioDocument } from './studio';

export interface StudioTemplateOption {
  id: 'monthly-holiday' | 'monthly-standard' | 'weekly-quick';
  name: string;
  badge: string;
  description: string;
  build: () => StudioDocument;
}

function buildMonthlyHoliday(): StudioDocument {
  const masthead = createEmptyCard('masthead');
  if (masthead.kind === 'masthead') {
    masthead.eyebrow = 'Cranford Cub Scouts';
    masthead.title = 'Pack 137 Stories';
    masthead.issue = 'December 2026';
    masthead.bannerUrl = '';
    masthead.bannerAlt =
      'Animated winter banner with gently falling snow, twinkling gold lights, and a holiday greeting from Pack 137.';
    masthead.summary = 'Pack updates, dues & fundraising highlights, and den spotlights.';
    masthead.greeting = 'Hi Pack 137 families,';
    masthead.intro =
      'Happy Holidays, and warm winter wishes from the committee! Thank you for an active close to the fall season. Here is a look at what our pack accomplished together and what is coming up next.';
  }

  const directory = createEmptyCard('directory');
  if (directory.kind === 'directory') {
    directory.badge = 'Informational notice';
    directory.title = 'Preview: the Pack Website Hub';
    directory.intro =
      'Pack 137 is building a Website Hub to make it easier to see how the pack is organized and reach the right team.';
    directory.previewHeading = 'Our org chart';
    directory.previewText =
      'Switch between Executive, Departments, and Dens to see who holds each role and which seats are open.';
    directory.listHeading = 'Department emails you can use now';
    directory.listIntro = 'Use any address below for questions or to get involved.';
    directory.entries = [
      { id: makeId('d'), department: 'Finance', email: 'finance@cranfordcubscouts.org' },
      { id: makeId('d'), department: 'Membership', email: 'membership@cranfordcubscouts.org' },
      {
        id: makeId('d'),
        department: 'Compliance & Safety',
        email: 'compliance@cranfordcubscouts.org',
      },
      {
        id: makeId('d'),
        department: 'Communications',
        email: 'communications@cranfordcubscouts.org',
      },
      { id: makeId('d'), department: 'Program Planning', email: 'program@cranfordcubscouts.org' },
      {
        id: makeId('d'),
        department: 'Outdoors & Overnights',
        email: 'outdoors@cranfordcubscouts.org',
      },
    ];
  }

  const stats = createEmptyCard('stats');
  if (stats.kind === 'stats') {
    stats.badge = 'By the numbers';
    stats.title = 'What we did together';
    stats.intro =
      'Thank you to every scout and family who participated in this season\u0027s fundraiser.';
    stats.stats = [
      { id: makeId('s'), value: 'Over $41,000', label: 'sold together' },
      { id: makeId('s'), value: 'Over $14,000', label: 'earned for the pack' },
      { id: makeId('s'), value: 'Over $28,000', label: 'for local Scouting' },
    ];
    stats.tableHeading = 'Highlights by rank';
    stats.tableRows = [
      { id: makeId('r'), left: 'Webelos', right: 'Add rank highlight' },
      { id: makeId('r'), left: 'Wolf', right: 'Add rank highlight' },
      { id: makeId('r'), left: 'Tiger', right: 'Add rank highlight' },
    ];
    stats.calloutText =
      'Thank you to every parent and volunteer who helped lead this effort for our pack!';
  }

  const service = createEmptyCard('service-recap');
  if (service.kind === 'service-recap') {
    service.badge = 'Community service';
    service.title = 'Service project recap';
    service.summary =
      'Across volunteer shifts, scouts teamed up to collect and sort donations for families in need across our community.';
    service.quotes = [
      {
        id: makeId('q'),
        text: 'It was so rewarding to see the scouts working together and helping each other out.',
        attribution: 'Pack parent',
        italic: true,
      },
    ];
    service.shoutoutText =
      'A big thank-you to every parent volunteer who helped keep the shifts energized and running smoothly!';
  }

  const spotlight = createEmptyCard('den-spotlight');
  if (spotlight.kind === 'den-spotlight') {
    spotlight.badge = 'Holiday den spotlight';
    spotlight.title = 'Get to know a den: Wolf Den';
    spotlight.intro =
      'Share what makes this den special, what they enjoy doing together, and how scouting builds community.';
    spotlight.quotes = [
      {
        id: makeId('q'),
        text: 'I like designing the car, and I really like seeing all the races.',
        attribution: 'Scout first name',
        italic: true,
      },
    ];
    spotlight.leadersLine = 'Den leaders: Add leader names';
    spotlight.committeeLine = 'Pack committee member: Add name and role';
  }

  const photoAsk = createEmptyCard('photo-ask');
  const dates = createEmptyCard('dates');
  if (dates.kind === 'dates') {
    dates.badge = 'Pack calendar';
    dates.title = 'Important upcoming dates';
    dates.items = [
      {
        id: makeId('dt'),
        dateLabel: 'Sun Jan 3',
        title: 'Parent Planning Meeting',
        url: '',
        tag: 'Virtual',
        detail: 'All are welcome to attend.',
      },
      {
        id: makeId('dt'),
        dateLabel: 'Sat Jan 23',
        title: 'Pinewood Derby Race Day',
        url: '',
        tag: 'Volunteers needed',
        detail: 'Help all day or for part of 8:00 am to 3:00 pm.',
      },
    ];
    dates.buttonLabel = 'Sign up to volunteer';
    dates.buttonUrl = 'https://www.signupgenius.com/';
    dates.noteText = 'First Presbyterian Church of Cranford, NJ (11 Springfield Ave).';
  }

  const horizon = createEmptyCard('horizon');
  if (horizon.kind === 'horizon') {
    horizon.badge = 'Save the date';
    horizon.title = 'On the horizon';
    horizon.items = [
      {
        id: makeId('hz'),
        dateLabel: 'Sat Feb 6',
        title: 'Winter Outing',
        url: '',
        tag: 'Lead needed',
        detail: 'Looking for a parent lead to help organize.',
      },
      {
        id: makeId('hz'),
        dateLabel: 'Sat Feb 20, 1:00 pm to 4:00 pm',
        title: 'Blue and Gold Banquet',
        url: '',
        tag: 'Please RSVP',
        detail: 'Uniform required. Location TBD.',
      },
    ];
    horizon.footerLinkLabel = 'Open the year at a glance';
    horizon.footerLinkUrl = packConfig.yearAtAGlanceUrl;
  }

  const feedback = createEmptyCard('feedback');
  if (feedback.kind === 'feedback') {
    feedback.closingText =
      'Wishing your family a restful, joyful holiday season and a bright start to the new year.';
    feedback.signer = 'For the Pack 137 committee';
  }

  const footer = createEmptyCard('footer');
  if (footer.kind === 'footer') {
    footer.holidayLabel = 'Holiday Edition';
  }

  return {
    kind: 'pack137-studio-draft',
    version: 2,
    theme: 'holiday',
    issue: 'December 2026',
    cards: [
      masthead,
      directory,
      stats,
      service,
      spotlight,
      photoAsk,
      dates,
      horizon,
      feedback,
      footer,
    ],
  };
}

function buildMonthlyStandard(): StudioDocument {
  const doc = buildMonthlyHoliday();
  doc.theme = 'standard';
  doc.issue = 'January 2027';
  const first = doc.cards[0];
  if (first && first.kind === 'masthead') {
    first.issue = 'January 2027';
    first.summary = 'Monthly pack news, highlights, and upcoming dates.';
    first.intro = 'Here is what Pack 137 has been up to and what is coming up next month.';
  }
  const spotlight = doc.cards.find((c) => c.kind === 'den-spotlight');
  if (spotlight && spotlight.kind === 'den-spotlight') {
    spotlight.badge = 'Den spotlight';
  }
  const feedback = doc.cards.find((c) => c.kind === 'feedback');
  if (feedback && feedback.kind === 'feedback') {
    feedback.closingText = 'Thank you for being part of Pack 137.';
  }
  const footer = doc.cards.find((c) => c.kind === 'footer');
  if (footer && footer.kind === 'footer') {
    footer.holidayLabel = '';
  }
  return doc;
}

function buildWeeklyQuick(): StudioDocument {
  const story = createEmptyCard('story');
  if (story.kind === 'story') {
    story.badge = 'Pack 137 news';
    story.title = 'Weekly announcement headline';
    story.paragraphs = [
      'Share the key update in one or two short sentences so busy families can scan it right away.',
      'Add time, location (First Presbyterian Church of Cranford, NJ, 11 Springfield Ave), or what to bring.',
    ];
    story.buttonLabel = 'View event details';
    story.buttonUrl = 'https://pack137.trooptrack.com/';
  }

  const dates = createEmptyCard('dates');
  if (dates.kind === 'dates') {
    dates.badge = 'Coming up';
    dates.title = 'Key dates';
    dates.items = [
      {
        id: makeId('dt'),
        dateLabel: 'Thu Jan 21, 5:30 pm to 6:30 pm',
        title: 'Den Meeting',
        url: '',
        tag: 'Please RSVP',
        detail: 'Add room or address details here.',
      },
    ];
  }

  const footer = createEmptyCard('footer');
  if (footer.kind === 'footer') {
    footer.holidayLabel = '';
  }

  return {
    kind: 'pack137-studio-draft',
    version: 2,
    theme: 'standard',
    issue: 'Weekly Update',
    cards: [story, dates, footer],
  };
}

export const STUDIO_TEMPLATES: StudioTemplateOption[] = [
  {
    id: 'monthly-holiday',
    name: 'Holiday Edition Letter',
    badge: 'Holiday theme',
    description:
      'Floating cards with full-bleed navy & gold headers, animated banner/divider slots, Den Spotlight, and Service Recap.',
    build: buildMonthlyHoliday,
  },
  {
    id: 'monthly-standard',
    name: 'Monthly Pack 137 Stories',
    badge: 'Standard theme',
    description:
      'Clean year-round monthly newsletter with floating cards, stat band, spotlight, dates, and alternating horizon list.',
    build: buildMonthlyStandard,
  },
  {
    id: 'weekly-quick',
    name: 'Weekly Announcement',
    badge: 'Fast & simple',
    description:
      'Crisp single-update card with button, optional dates box, and pack footer ready for TroopTrack.',
    build: buildWeeklyQuick,
  },
];
