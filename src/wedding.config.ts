export type WeddingEvent = {
  id: string;
  name: string;
  date: string;
  time: string;
  location: string;
};

/**
 * Edit this file to change the invitation.
 * Leave mapUrl or rsvp.href as an empty string to hide that action.
 * Add or remove objects in `events`. Each one becomes its own corridor chapter.
 * Dates below were confirmed earlier for this wedding. The hall name and street
 * address were not supplied, so the venue note is marked as a preview.
 */
export const wedding = {
  bride: "Kavya",
  groom: "Mayur",
  premise: "Walk with us to our wedding.",
  scrollHint: "Scroll to meet us",
  invitation: "Together with our families, we invite you to celebrate our wedding.",
  blessing: "Your blessings mean a lot! Come walk with us to make our event beautiful.",
  welcome: "Namaste",
  closing: "With love, Kavya & Mayur",
  ceremonyName: "The wedding ceremony",
  dateLabel: "Sunday, 14 February 2027",
  timezone: "Asia/Kolkata",
  muhurtham: "Half past four in the evening",
  events: [
    {
      id: "mehendi",
      name: "Mehendi & Sangeet",
      date: "Saturday, 13 February 2027",
      time: "Six in the evening",
      location: "Dharwad",
    },
    {
      id: "haldi",
      name: "Haldi",
      date: "Sunday, 14 February 2027",
      time: "Ten in the morning",
      location: "Dharwad",
    },
    {
      id: "dinner",
      name: "Dinner & dancing",
      date: "Sunday, 14 February 2027",
      time: "Eight in the evening",
      location: "Dharwad",
    },
  ] satisfies WeddingEvent[],
  venue: {
    name: "Dharwad",
    address: "Dharwad, Karnataka",
    mapUrl: "https://www.google.com/maps/search/?api=1&query=Dharwad+Karnataka",
    previewNote: "Preview: the hall name and street address have not been supplied.",
  },
  rsvp: {
    label: "Reply by 15 January 2027",
    href: "",
  },
};

export type StoryBeat = {
  id: string;
  kind: "opening" | "meet" | "invite" | "walk" | "finale";
};

export type DetailCard = {
  id: string;
  title: string;
  lines: string[];
  href?: string;
  hrefLabel?: string;
};

export function detailCards(): DetailCard[] {
  const cards: DetailCard[] = [
    {
      id: "ceremony",
      title: wedding.ceremonyName,
      lines: [wedding.dateLabel, wedding.muhurtham],
    },
    ...wedding.events.map((event) => ({
      id: event.id,
      title: event.name,
      lines: [event.date, event.time, event.location],
    })),
    {
      id: "venue",
      title: wedding.venue.name,
      lines: [wedding.venue.address, wedding.venue.previewNote].filter((line): line is string => Boolean(line)),
      href: wedding.venue.mapUrl || undefined,
      hrefLabel: wedding.venue.mapUrl ? "Get directions" : undefined,
    },
  ];
  if (wedding.rsvp.label) {
    cards.push({
      id: "rsvp",
      title: wedding.closing,
      lines: [wedding.rsvp.label],
      href: wedding.rsvp.href || undefined,
      hrefLabel: wedding.rsvp.href ? wedding.rsvp.label : undefined,
    });
  }
  return cards;
}

export function storyBeats(): StoryBeat[] {
  return [
    { id: "opening", kind: "opening" },
    { id: "meet", kind: "meet" },
    { id: "bless", kind: "invite" },
    { id: "walk", kind: "walk" },
    { id: "namaste", kind: "finale" },
  ];
}

export function chapterIndex(progress: number, count: number) {
  const scaled = clamp(progress) * Math.max(1, count - 1);
  return Math.min(count - 1, Math.max(0, Math.round(scaled)));
}

export function sectionLocal(progress: number, count: number) {
  const scaled = clamp(progress) * Math.max(1, count - 1);
  return scaled - Math.floor(scaled);
}

export function clamp(value: number) {
  return Math.min(1, Math.max(0, value));
}
