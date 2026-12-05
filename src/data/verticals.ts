export type Vertical = {
  id: string;
  title: string;
  eyebrow: string;
  description: string;
  href: string;
  icon: "landmark" | "scale" | "folder" | "shield" | "briefcase" | "globe";
  published: boolean;
};

/**
 * Public vertical directory.
 *
 * Add a vertical here when its independent business is ready to be announced.
 * Draft entries stay out of the public homepage until published is true.
 */
export const verticals: Vertical[] = [
  {
    id: "appeal-mail",
    title: "Appeal correspondence",
    eyebrow: "Draft",
    description: "Prepare organized, deadline-aware letters and supporting document packages.",
    href: "/appeal-correspondence",
    icon: "landmark",
    published: false,
  },
  {
    id: "records-requests",
    title: "Records requests",
    eyebrow: "Draft",
    description: "Prepare focused public-records and agency records requests.",
    href: "/records-requests",
    icon: "folder",
    published: false,
  },
  {
    id: "dispute-correspondence",
    title: "Dispute correspondence",
    eyebrow: "Draft",
    description: "Create clear, documented letters for billing, account, and service disputes.",
    href: "/dispute-correspondence",
    icon: "scale",
    published: false,
  },
];

export const publishedVerticals = verticals.filter((vertical) => vertical.published);
