// Everything your aunt might ask you to change lives in this one file.

export const site = {
  name: "211 Monroe",
  street: "211 Monroe Ave",
  cityStateZip: "Leadville, CO 80461",
  contacts: [
    { name: "Francine", phone: "(719) 293-4321", email: "frenchywebber@gmail.com" },
    { name: "Roger", phone: "(719) 427-0004", email: "webberroger06@gmail.com" },
  ],
  // Put the view photo at public/images/park-view.jpg,
  // then change null to "/images/park-view.jpg".
  heroPhoto: null as string | null,
};

export const heritagePhotos: {
  label: string;
  src: string | null;
  caption: string;
}[] = [
  {
    label: "Miners at work",
    src: null,
    caption: "Silver miners at the shaft head, Leadville, 1880s. Lake County Public Library.",
  },
  {
    label: "Pack burros",
    src: null,
    caption: "A string of pack burros hauling ore down from the mines. Lake County Public Library.",
  },
  {
    label: "Leadville street, 1880s",
    src: null,
    caption: "Harrison Avenue during the Colorado Silver Boom. Lake County Public Library.",
  },
];

export const documents = [
  {
    title: "Lease agreement",
    description: "The lease every resident signs. (Sample document for demonstration.)",
    href: "/documents/lease.pdf",
    ready: true,
  },
  {
    title: "Park rules and regulations",
    description: "The rules for living at 211 Monroe. (Sample document for demonstration.)",
    href: "/documents/rules-and-regulations.pdf",
    ready: true,
  },
];

// Official pages from the Colorado Division of Housing.
export const stateLinks = {
  rightsNotice: "https://doh.colorado.gov/rights-notice-residents",
  residentRights: "https://doh.colorado.gov/resident-rights-and-responsibilities",
  fileComplaint: "https://doh.colorado.gov/file-a-complaint-as-a-resident",
  mobileHomeParks: "https://doh.colorado.gov/mobile-home-parks",
  divisionPhone: "1-833-924-1147",
  divisionEmail: "MHPOP@state.co.us",
};
