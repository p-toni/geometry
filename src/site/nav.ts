/** The site's four doors, as the homepage names them. Labels are editorial; paths are the old ones. */
export const SITE_NAV = [
  { label: 'work', to: '/work', rooms: ['/work'] },
  { label: 'encounters', to: '/encounters', rooms: ['/encounters', '/play'] },
  { label: 'writing', to: '/essays', rooms: ['/essays', '/read'] },
  { label: 'about', to: '/who', rooms: ['/who', '/now', '/hi'] },
] as const;

/** Whether `pathname` is one of `rooms` or a page inside one. */
export function inRoom(pathname: string, rooms: readonly string[]): boolean {
  return rooms.some((room) => pathname === room || pathname.startsWith(`${room}/`));
}
