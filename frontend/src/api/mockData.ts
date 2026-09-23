import type { Activity, ActivityType, Role } from './types'

// Demo data until the backend exists. Members' activityCount/lastActivityDate are derived in mockApi.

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
]

function activity(
  id: string,
  title: string,
  type: ActivityType,
  location: string,
  country: string,
  startDate: string,
  endDate: string,
  leaderId: string,
  participantIds: string[],
  grade?: string,
): Omit<Activity, 'participants'> & { leaderId: string; participantIds: string[] } {
  return { id, title, type, location, country, startDate, endDate, leaderId, participantIds, grade }
}

export const seedActivities = [
  activity('a01', 'Rtanj summit hike', 'hiking', 'Rtanj', 'Serbia', '2025-03-22', '2025-03-22', 'm02', ['m04', 'm05', 'm06', 'm07', 'm08']),
  activity('a02', 'Uvac meanders', 'hiking', 'Uvac', 'Serbia', '2025-05-10', '2025-05-11', 'm03', ['m04', 'm09', 'm10', 'm11']),
  activity('a03', 'Durmitor canyoning', 'canyoning', 'Durmitor', 'Montenegro', '2025-07-04', '2025-07-06', 'm02', ['m05', 'm07', 'm12']),
  activity('a04', 'Dolomites ferrata week', 'via-ferrata', 'Cortina d’Ampezzo', 'Italy', '2025-08-16', '2025-08-23', 'm01', ['m04', 'm06', 'm08', 'm12'], 'C — E'),
  activity('a05', 'Tara eMTB weekend', 'emtb', 'Tara', 'Serbia', '2025-10-04', '2025-10-05', 'm03', ['m09', 'm10', 'm13']),
  activity('a06', 'Suva planina winter hike', 'hiking', 'Suva planina', 'Serbia', '2026-01-24', '2026-01-24', 'm02', ['m04', 'm12', 'm13']),
  activity('a07', 'Sarajevo Ferrata vol. 1', 'via-ferrata', 'Sarajevo', 'Bosnia and Herzegovina', '2026-04-17', '2026-04-19', 'm01', ['m04', 'm06', 'm12', 'm13'], 'B/C — C/D'),
  activity('a08', 'Mostar Ferrata — May Day', 'via-ferrata', 'Mostar', 'Bosnia and Herzegovina', '2026-04-29', '2026-05-03', 'm02', ['m04', 'm10', 'm13', 'm14'], 'B — D'),
  activity('a09', 'Stara planina — Midžor', 'hiking', 'Stara planina', 'Serbia', '2026-06-13', '2026-06-13', 'm03', ['m04', 'm12', 'm14']),
  activity('a10', 'Nevidio canyon', 'canyoning', 'Nevidio', 'Montenegro', '2026-07-18', '2026-07-19', 'm02', ['m13', 'm14']),
  activity('a11', 'Kopaonik eMTB', 'emtb', 'Kopaonik', 'Serbia', '2026-09-05', '2026-09-06', 'm03', ['m04', 'm14']),
  activity('a12', 'Prokletije traverse', 'hiking', 'Prokletije', 'Montenegro', '2026-10-09', '2026-10-11', 'm01', ['m12', 'm13', 'm14']),
]
