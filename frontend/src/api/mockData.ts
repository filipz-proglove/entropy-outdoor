import type { ActivityType, Role } from './types'

// Made-up demo data until the backend exists. It must never be presented as real:
// the UI shows a "demo data" strip whenever it is in use (see api/queries.ts).

interface SeedMember {
  id: string
  firstName: string
  lastName: string
  email: string
  phone?: string
  role: Role
  joinedAt: string
}

export const seedMembers: SeedMember[] = [
  { id: 'm01', firstName: 'Marko', lastName: 'Petrović', email: 'marko@example.com', phone: '+381 60 111 2233', role: 'admin', joinedAt: '2022-03-12' },
  { id: 'm02', firstName: 'Jelena', lastName: 'Nikolić', email: 'jelena@example.com', phone: '+381 64 222 3344', role: 'guide', joinedAt: '2022-04-02' },
  { id: 'm03', firstName: 'Stefan', lastName: 'Jovanović', email: 'stefan@example.com', role: 'guide', joinedAt: '2022-06-18' },
  { id: 'm04', firstName: 'Ana', lastName: 'Marković', email: 'ana@example.com', phone: '+381 63 333 4455', role: 'member', joinedAt: '2023-01-09' },
  { id: 'm05', firstName: 'Nikola', lastName: 'Đorđević', email: 'nikola@example.com', role: 'member', joinedAt: '2023-02-21' },
  { id: 'm06', firstName: 'Milica', lastName: 'Stojanović', email: 'milica@example.com', role: 'member', joinedAt: '2023-05-30' },
  { id: 'm07', firstName: 'Luka', lastName: 'Ilić', email: 'luka@example.com', role: 'member', joinedAt: '2023-07-14' },
  { id: 'm08', firstName: 'Teodora', lastName: 'Pavlović', email: 'teodora@example.com', role: 'member', joinedAt: '2023-09-03' },
  { id: 'm09', firstName: 'Filip', lastName: 'Kostić', email: 'filip.k@example.com', role: 'member', joinedAt: '2024-02-11' },
  { id: 'm10', firstName: 'Sara', lastName: 'Lazić', email: 'sara@example.com', role: 'member', joinedAt: '2024-04-27' },
  { id: 'm11', firstName: 'Vuk', lastName: 'Popović', email: 'vuk@example.com', role: 'member', joinedAt: '2024-08-19' },
  { id: 'm12', firstName: 'Ivana', lastName: 'Todorović', email: 'ivana@example.com', role: 'member', joinedAt: '2025-01-06' },
  { id: 'm13', firstName: 'Petar', lastName: 'Milenković', email: 'petar@example.com', role: 'member', joinedAt: '2025-03-15' },
  { id: 'm14', firstName: 'Katarina', lastName: 'Ristić', email: 'katarina@example.com', role: 'member', joinedAt: '2026-05-02' },
  { id: 'm15', firstName: 'Nina', lastName: 'Šarić', email: 'nina@example.com', role: 'member', joinedAt: '2026-09-10' },
]

export interface SeedActivity {
  id: string
  title: string
  type: ActivityType
  location: string
  countryCode: string
  startDate: string
  endDate: string
  leaderIds: string[]
  participantIds: string[]
  grade?: string
  notes?: string
  /** Price per participant in cents; omitted = free */
  priceCents?: number
  /** Participants who haven't paid in full: memberId → cents paid so far. Everyone else paid. */
  unpaid?: Record<string, number>
}

export const seedActivities: SeedActivity[] = [
  { id: 'a01', title: 'Rtanj summit hike', type: 'hiking', location: 'Rtanj', countryCode: 'RS', startDate: '2025-03-22', endDate: '2025-03-22', leaderIds: ['m02'], participantIds: ['m04', 'm05', 'm06', 'm07', 'm08'], priceCents: 1500 },
  { id: 'a02', title: 'Uvac meanders', type: 'hiking', location: 'Uvac', countryCode: 'RS', startDate: '2025-05-10', endDate: '2025-05-11', leaderIds: ['m03'], participantIds: ['m04', 'm09', 'm10', 'm11'], priceCents: 3500 },
  { id: 'a03', title: 'Durmitor canyoning', type: 'canyoning', location: 'Durmitor', countryCode: 'ME', startDate: '2025-07-04', endDate: '2025-07-06', leaderIds: ['m02'], participantIds: ['m05', 'm07', 'm12'], notes: 'High water on day two; the lower section was skipped.', priceCents: 9000, unpaid: { m07: 0 } },
  { id: 'a04', title: 'Dolomites ferrata week', type: 'via-ferrata', location: 'Cortina d’Ampezzo', countryCode: 'IT', startDate: '2025-08-16', endDate: '2025-08-23', leaderIds: ['m01', 'm03'], participantIds: ['m04', 'm06', 'm08', 'm12'], grade: 'C — E', priceCents: 45000 },
  { id: 'a05', title: 'Tara eMTB weekend', type: 'emtb', location: 'Tara', countryCode: 'RS', startDate: '2025-10-04', endDate: '2025-10-05', leaderIds: ['m03'], participantIds: ['m09', 'm10', 'm13'], priceCents: 6000, unpaid: { m09: 3000 } },
  { id: 'a06', title: 'Suva planina winter hike', type: 'hiking', location: 'Suva planina', countryCode: 'RS', startDate: '2026-01-24', endDate: '2026-01-24', leaderIds: ['m02'], participantIds: ['m04', 'm12', 'm13'], priceCents: 1500 },
  { id: 'a07', title: 'Sarajevo Ferrata vol. 1', type: 'via-ferrata', location: 'Sarajevo', countryCode: 'BA', startDate: '2026-04-17', endDate: '2026-04-19', leaderIds: ['m01'], participantIds: ['m04', 'm06', 'm12', 'm13'], grade: 'B/C — C/D', priceCents: 12000, unpaid: { m12: 0 } },
  { id: 'a08', title: 'Mostar Ferrata — May Day', type: 'via-ferrata', location: 'Mostar', countryCode: 'BA', startDate: '2026-04-29', endDate: '2026-05-03', leaderIds: ['m02'], participantIds: ['m04', 'm10', 'm13', 'm14'], grade: 'B — D', priceCents: 15000, unpaid: { m13: 0, m10: 10000 } },
  { id: 'a09', title: 'Stara planina — Midžor', type: 'hiking', location: 'Stara planina', countryCode: 'RS', startDate: '2026-06-13', endDate: '2026-06-13', leaderIds: ['m03'], participantIds: ['m04', 'm12', 'm14'], priceCents: 1500 },
  { id: 'a10', title: 'Nevidio canyon', type: 'canyoning', location: 'Nevidio', countryCode: 'ME', startDate: '2026-07-18', endDate: '2026-07-19', leaderIds: ['m02'], participantIds: ['m13', 'm14'], priceCents: 8000 },
  { id: 'a11', title: 'Kopaonik eMTB', type: 'emtb', location: 'Kopaonik', countryCode: 'RS', startDate: '2026-09-05', endDate: '2026-09-06', leaderIds: ['m03'], participantIds: ['m04', 'm14'], priceCents: 7000, unpaid: { m14: 0 } },
  { id: 'a12', title: 'Prokletije traverse', type: 'hiking', location: 'Prokletije', countryCode: 'ME', startDate: '2026-10-09', endDate: '2026-10-11', leaderIds: ['m01', 'm02'], participantIds: ['m12', 'm13', 'm14', 'm15'], notes: 'Meeting point: Plav, 8:00. Bring a headlamp.', priceCents: 6000, unpaid: { m13: 0, m14: 3000, m15: 0 } },
]
