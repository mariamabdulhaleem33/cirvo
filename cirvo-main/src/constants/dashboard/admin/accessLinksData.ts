import type { AccessLinkRecord } from "@/types/dashboard/admin/accessLinks";

export const ACCESS_LINK_DESTINATIONS = [
  "Masar HQ",
  "Reception",
  "Studio A",
  "Focus room",
  "Lounge",
  "Guest booth",
  "Backend team",
] as const;

export const INITIAL_ACCESS_LINKS: AccessLinkRecord[] = [
  {
    id: "lnk-1",
    url: "cirvo.app/w/masar-hq",
    type: "Private space",
    destination: "Masar HQ",
    expiresLabel: "Never expires",
    usageLabel: "—",
    status: "active",
  },
  {
    id: "lnk-2",
    url: "cirvo.app/g/open-day",
    type: "Public guest",
    destination: "Guest booth",
    expiresLabel: "Dec 8",
    usageLabel: "7 / 20",
    status: "active",
  },
  {
    id: "lnk-3",
    url: "cirvo.app/i/8f2k...",
    type: "Member invite",
    destination: "Backend team",
    expiresLabel: "Dec 5",
    usageLabel: "0 / 1",
    status: "active",
  },
  {
    id: "lnk-4",
    url: "cirvo.app/p/x91...",
    type: "Passwordless",
    destination: "Studio A",
    expiresLabel: "15 minutes",
    usageLabel: "1 / 1",
    status: "used",
  },
  {
    id: "lnk-5",
    url: "cirvo.app/g/nov-demo",
    type: "Public guest",
    destination: "Reception",
    expiresLabel: "Nov 28",
    usageLabel: "20 / 20",
    status: "expired",
  },
];