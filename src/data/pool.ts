// The one place for facts that appear on more than one page.
// Contacts here are role addresses only, never a volunteer's personal email or phone.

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
  hours: [
    {
      label: 'Early season',
      dates: 'May 29 – June 8',
      times: [
        { days: 'Sat & Sun', time: 'Noon – 6pm' },
        { days: 'Memorial Day', time: 'Noon – 6pm' },
        { days: 'Other weekdays', time: 'Closed' },
      ],
    },
    {
      label: 'Full season',
      dates: 'Beginning June 9',
      times: [
        { days: 'Mon', time: '11am – 4pm' },
        { days: 'Tue – Fri', time: '11am – 8pm' },
        { days: 'Sat', time: 'Noon – 8pm' },
        { days: 'Sun', time: 'Noon – 6pm' },
      ],
    },
  ],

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
