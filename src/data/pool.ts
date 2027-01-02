// The one place for facts that appear on more than one page.
// Contacts here are role addresses only, never a volunteer's personal email or phone.

// Opening and closing time, 24-hour HH:MM; null means closed.
export type Times = { readonly open: string; readonly close: string } | null;
export type Weekday = 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun';
// first and last are YYYY-MM-DD, both inclusive. lastNotSet: the closing day isn't approved, so the sign
// gives only the first day; hours.json still needs a last day.
export type Period = { readonly label: string; readonly first: string; readonly last: string; readonly lastNotSet?: true; readonly days: Readonly<Record<Weekday, Times>> };
// A single date that differs from its period.
export type Exception = { readonly date: string; readonly hours: Times; readonly note: string };

export const pool = {
  name: 'Wendwood Pool',
  association: 'Wendwood Association',
  addressLines: ['320 Dominion Dr.', 'Newport News, VA 23602'],
  mapUrl: 'https://www.google.com/maps/search/?api=1&query=320+Dominion+Dr+Newport+News+VA+23602',
  email: 'wwoodpool@gmail.com',
  poolPhone: '(757) 249-9000',
  facebook: 'https://www.facebook.com/wendwood.pool/',
  swimTeam: 'https://www.wendwoodwahoos.com/',
  // The pool's own calendar, served by the member platform; the only page of it that may be framed.
  calendarEmbed: 'https://members.wendwoodpool.com/calendar',

  // Site-wide notice shown under the header. Set to '' to hide it.
  notice: 'Our new website is under construction. Some features are not available yet.',

  season: 2027,
  prices: {
    household: { volunteer: 390, noVolunteer: 490 },
    single: { volunteer: 195, noVolunteer: 245 },
    supportWendwood: 100,
    guestAddOn: 60,
    localGuestDay: 5,
    guestPass: 5,
    guestPass12: 50,
    newNeighborDiscount: 50,
  },
  volunteerHours: 8,
  guestPassesIncluded: 5,
  // Who each membership is for. The single/senior age cutoff is June 30 of the season.
  eligibility: {
    household: 'Households of 2 or more',
    single: 'Households of 1 person, or 2 if one is 60+ by June 30',
  },

  // The badge on the hours sign: 'tentative' (yellow) or 'confirmed' (green).
  hoursStatus: 'tentative',

  // From the membership page (edited most recently); the old rules page listed different hours.
  // The sign and /hours.json are both built from these; periods and exceptions stay in date order.
  periods: [
    {
      label: 'Early season',
      first: '2027-05-29',
      last: '2027-06-08',
      days: {
        mon: null,
        tue: null,
        wed: null,
        thu: null,
        fri: null,
        sat: { open: '12:00', close: '18:00' },
        sun: { open: '12:00', close: '18:00' },
      },
    },
    {
      label: 'Full season',
      first: '2027-06-09',
      // Labor Day is assumed: August hours and the closing day are not set yet.
      last: '2027-09-06',
      lastNotSet: true,
      days: {
        mon: { open: '11:00', close: '16:00' },
        tue: { open: '11:00', close: '20:00' },
        wed: { open: '11:00', close: '20:00' },
        thu: { open: '11:00', close: '20:00' },
        fri: { open: '11:00', close: '20:00' },
        sat: { open: '12:00', close: '20:00' },
        sun: { open: '12:00', close: '18:00' },
      },
    },
  ] satisfies readonly Period[],
  exceptions: [
    { date: '2027-05-31', hours: { open: '12:00', close: '18:00' }, note: 'Memorial Day' },
  ] satisfies readonly Exception[],

  parties: {
    pricePerHour: 100,
    deposit: 25,
    maxGuests: 50,
    lifeguards: 2,
    slots: [
      { days: 'Saturday & Sunday Mornings', time: '9:00am – Noon' },
      { days: 'Friday, Saturday, & Sunday Evenings', time: '7:00 – 10:00pm' },
    ],
    // Off-season: online booking is not open. Set true once the booking system exists.
    bookingOpen: false,
  },
} as const;

export const address = pool.addressLines.join(', ');

export const nav = [
  { href: '/', label: 'Home' },
  { href: '/membership/', label: 'Membership' },
  { href: pool.swimTeam, label: 'Swim Team' },
  { href: '/parties/', label: 'Parties' },
  { href: '/calendar/', label: 'Calendar' },
  { href: '/contact/', label: 'Contact' },
];
