import type { NocapEntityRole, NocapPersonNote } from "./community";

export type EntityRoleMeta = {
  id: NocapEntityRole;
  label: string;
  badgeText: string;
  namePlaceholder: string;
  descPlaceholder: string;
};

export const NOCAP_ENTITY_ROLES: EntityRoleMeta[] = [
  {
    id: "person",
    label: "Local / Anyone",
    badgeText: "Exposed / Lore",
    namePlaceholder: "e.g. gate 2 security uncle, chetan 2nd yr bba, canteen anna",
    descPlaceholder: "spill everything... what did they do why is everyone mad or why are they iconic",
  },
  {
    id: "builder",
    label: "Builder",
    badgeText: "Builder",
    namePlaceholder: "e.g. Prestige, Sobha, local flat builder, shell LLP...",
    descPlaceholder: "delayed possession, basement flooding, fake OC, crumbling plaster, RERA scam...",
  },
  {
    id: "contractor",
    label: "Contractor",
    badgeText: "Contractor",
    namePlaceholder: "e.g. BBMP Ward contractor, BWSSB road paver, hostel contractor...",
    descPlaceholder: "dug up road twice in a week, cheap tar, pothole patched with mud, zero safety...",
  },
  {
    id: "politician",
    label: "Politician",
    badgeText: "Politician",
    namePlaceholder: "e.g. Ward corporator, local MLA, benami owner...",
    descPlaceholder: "commission cuts, encroachment backing, why this road is never fixed...",
  },
  {
    id: "govt_official",
    label: "Govt Official",
    badgeText: "Govt Official",
    namePlaceholder: "e.g. BBMP engineer, BDA officer, traffic SI, RTO babu...",
    descPlaceholder: "bribe rate, file stuck for months, inspection drama, zero accountability...",
  },
  {
    id: "founder",
    label: "Founder / Co-Founder",
    badgeText: "Founder / Co-Founder",
    namePlaceholder: "e.g. CEO / Co-founder name, startup bro...",
    descPlaceholder: "toxic culture, unpaid salaries, fake hustle gyan, lays off after funding...",
  },
  {
    id: "colleague",
    label: "Colleague / Boss",
    badgeText: "Colleague / Boss",
    namePlaceholder: "e.g. Engineering manager, HR, team lead, senior...",
    descPlaceholder: "credit stealer, micro-manager, 10pm slack pings, office politics...",
  },
  {
    id: "custom",
    label: "+ Custom Flair",
    badgeText: "Custom",
    namePlaceholder: "e.g. Landlord, HOD, Broker, Club President...",
    descPlaceholder: "drop the receipts and full tea...",
  },
];

export const ENTITY_ROLE_META_MAP: Record<NocapEntityRole, EntityRoleMeta> = Object.fromEntries(
  NOCAP_ENTITY_ROLES.map((item) => [item.id, item])
) as Record<NocapEntityRole, EntityRoleMeta>;

export function normalizeEntityRole(input: unknown): NocapEntityRole {
  if (
    input === "person" ||
    input === "builder" ||
    input === "contractor" ||
    input === "politician" ||
    input === "govt_official" ||
    input === "founder" ||
    input === "colleague" ||
    input === "custom"
  ) {
    return input;
  }
  return "person";
}

const FLAIR_PREFIX_REGEX = /^\[FLAIR:([^\]]{1,30})\]\s*(.*)$/i;
const LEGACY_ROLE_REGEX = /^\[(BUILDER|CONTRACTOR|POLITICIAN)\]\s*(.*)$/i;

function matchFlairTextToRole(label: string): NocapEntityRole {
  const lower = label.trim().toLowerCase();
  if (lower === "builder") return "builder";
  if (lower === "contractor") return "contractor";
  if (lower === "politician") return "politician";
  if (lower === "govt official") return "govt_official";
  if (lower === "founder" || lower === "founder / co-founder" || lower === "co-founder") return "founder";
  if (lower === "colleague" || lower === "colleague / boss") return "colleague";
  return "custom";
}

export function encodePersonNameWithFlair(
  role: NocapEntityRole,
  rawName: string,
  customFlair?: string
): string {
  const cleanName = rawName
    .trim()
    .replace(FLAIR_PREFIX_REGEX, "$2")
    .replace(LEGACY_ROLE_REGEX, "$2")
    .trim();

  if (role === "person") {
    return cleanName.slice(0, 100);
  }

  const rawFlair =
    role === "custom"
      ? (customFlair ?? "").replace(/[\[\]]/g, "").trim().slice(0, 24)
      : ENTITY_ROLE_META_MAP[role].badgeText;

  if (!rawFlair) {
    return cleanName.slice(0, 100);
  }

  const prefix = `[FLAIR:${rawFlair}] `;
  return `${prefix}${cleanName}`.slice(0, 100);
}

export function decodePersonNameAndFlair(raw: string): {
  personName: string;
  entityRole: NocapEntityRole;
  flairLabel?: string;
} {
  const trimmed = raw.trim();
  const flairMatch = trimmed.match(FLAIR_PREFIX_REGEX);
  if (flairMatch) {
    const label = flairMatch[1].trim();
    return {
      entityRole: matchFlairTextToRole(label),
      flairLabel: label,
      personName: flairMatch[2].trim() || trimmed,
    };
  }
  const legacyMatch = trimmed.match(LEGACY_ROLE_REGEX);
  if (legacyMatch) {
    const role = legacyMatch[1].toLowerCase() as NocapEntityRole;
    return {
      entityRole: role,
      flairLabel: ENTITY_ROLE_META_MAP[role]?.badgeText ?? legacyMatch[1],
      personName: legacyMatch[2].trim() || trimmed,
    };
  }
  return {
    entityRole: "person",
    personName: trimmed,
  };
}

export function getFlairBadgeStyle(role?: NocapEntityRole): string {
  switch (role) {
    case "builder":
      return "bg-amber-950 text-amber-200 border border-amber-700/60";
    case "contractor":
      return "bg-orange-950 text-orange-200 border border-orange-700/60";
    case "politician":
      return "bg-rose-950 text-rose-200 border border-rose-700/60";
    case "govt_official":
      return "bg-red-950 text-red-200 border border-red-700/60";
    case "founder":
      return "bg-indigo-950 text-indigo-200 border border-indigo-700/60";
    case "colleague":
      return "bg-sky-950 text-sky-200 border border-sky-700/60";
    case "custom":
      return "bg-purple-950 text-purple-200 border border-purple-700/60";
    default:
      return "bg-zinc-100 text-zinc-700 border border-zinc-200";
  }
}

export function toPersonNoteRow(row: Record<string, unknown>): NocapPersonNote {
  const rawProfile = row.nocap_profiles;
  const profile = (Array.isArray(rawProfile) ? rawProfile[0] : rawProfile) as
    | { id: string; display_name: string; avatar_url: string | null; bio: string | null }
    | undefined;
  const { personName, entityRole, flairLabel } = decodePersonNameAndFlair(
    String(row.person_name ?? "Local Legend")
  );

  return {
    id: String(row.id),
    placeId: String(row.place_id),
    personName,
    entityRole,
    flairLabel,
    description: String(row.description ?? ""),
    photoUrl: row.photo_url ? String(row.photo_url) : null,
    createdAt: String(row.created_at ?? new Date().toISOString()),
    updatedAt: String(row.updated_at ?? new Date().toISOString()),
    profile: {
      id: profile?.id || "anon",
      displayName: profile?.display_name || "Local Scout",
      avatarUrl: profile?.avatar_url || null,
      bio: profile?.bio || null,
    },
  };
}

export const INITIAL_PERSON_NOTES: NocapPersonNote[] = [
  {
    id: "person-mtr-1",
    placeId: "mtr-lalbagh",
    profile: {
      id: "seed-user-1",
      displayName: "Deepak R.",
      avatarUrl: null,
      bio: "Born and raised in South Bangalore. Filter coffee addict.",
    },
    personName: "Kumar Swamy (Master Coffee Pourer)",
    description:
      "Pours scalding hot filter coffee between steel davarah and tumbler from an arm's length without spilling a single drop. Has been keeping regulars energized here since 1996. Always remembers who prefers less sugar.",
    photoUrl: "https://images.unsplash.com/photo-1544717305-2782549b5136?w=600&auto=format&fit=crop&q=80",
    createdAt: "2026-10-22T08:30:00.000Z",
    updatedAt: "2026-10-22T08:30:00.000Z",
  },
  {
    id: "person-ctr-1",
    placeId: "ctr-malleshwaram",
    profile: {
      id: "seed-user-2",
      displayName: "Ananya S.",
      avatarUrl: null,
      bio: "Heritage walk enthusiast & Malleshwaram local.",
    },
    personName: "Sanath Anna (Benne Dosa Specialist)",
    description:
      "Commands the roaring cast-iron stove at the back. Can monitor 14 benne dosas at once while tossing dollops of white butter with laser precision. If you politely greet him in Kannada, your dosa comes extra golden-crisp.",
    photoUrl: "https://images.unsplash.com/photo-1577219491135-ce391730fb2c?w=600&auto=format&fit=crop&q=80",
    createdAt: "2026-10-23T09:15:00.000Z",
    updatedAt: "2026-10-23T09:15:00.000Z",
  },
  {
    id: "person-vb-1",
    placeId: "vidyarthi-bhavan",
    profile: {
      id: "seed-user-3",
      displayName: "Karthik Gowda",
      avatarUrl: null,
      bio: "Basavanagudi explorer.",
    },
    personName: "Anand (Senior Waiter & Dosa Juggler)",
    description:
      "Carries 16 to 18 plates of steaming hot crispy dosas stacked up his forearm maneuvering through crowded wooden booths with superhuman balance. An iconic legend of Gandhi Bazaar.",
    photoUrl: "https://images.unsplash.com/photo-1583394838336-acd977736f90?w=600&auto=format&fit=crop&q=80",
    createdAt: "2026-10-24T10:00:00.000Z",
    updatedAt: "2026-10-24T10:00:00.000Z",
  },
  {
    id: "person-church-1",
    placeId: "church-street",
    profile: {
      id: "seed-user-4",
      displayName: "Sneha Menon",
      avatarUrl: null,
      bio: "Books & indie cafes.",
    },
    personName: "Mayi Gowda (Blossom Book House Founder)",
    description:
      "Started selling used books off a pavement tarp in 2001 and built Church Street's favorite 3-floor book labyrinth. You can name any rare, out-of-print Indian novel and he will pinpoint its exact stack in under a minute.",
    photoUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=600&auto=format&fit=crop&q=80",
    createdAt: "2026-10-25T11:45:00.000Z",
    updatedAt: "2026-10-25T11:45:00.000Z",
  },
  {
    id: "person-chinita-1",
    placeId: "chinita-koramangala",
    profile: {
      id: "seed-user-5",
      displayName: "Vikram N.",
      avatarUrl: null,
      bio: "Food writer & Koramangala native.",
    },
    personName: "Candida (Chef & Owner)",
    description:
      "Still inspects every batch of slow-roasted pork carnitas and fresh corn tortillas herself. Always steps out to the dining area with a radiant smile asking how you liked the roasted habanero salsa.",
    photoUrl: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=600&auto=format&fit=crop&q=80",
    createdAt: "2026-10-26T19:20:00.000Z",
    updatedAt: "2026-10-26T19:20:00.000Z",
  },
];

// Runtime fallback store
export const memoryPersonNotesStore: NocapPersonNote[] = [];

export function getArchivedPersonNotes(placeId: string): NocapPersonNote[] {
  const all = [...memoryPersonNotesStore, ...INITIAL_PERSON_NOTES];
  return all.filter((note) => note.placeId === placeId);
}
