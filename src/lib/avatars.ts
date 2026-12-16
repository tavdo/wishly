const PALETTES = [
  ['#9E2A47', '#F9ECEF'],
  ['#D98245', '#FDF1E8'],
  ['#2E6F5E', '#E6F2EE'],
  ['#C59B38', '#FBF5E6'],
  ['#635D66', '#EDE5D8'],
];

export function avatarColors(seed: number): { bg: string; fg: string } {
  const [fg, bg] = PALETTES[Math.abs(seed) % PALETTES.length];
  return { bg, fg };
}

export function avatarInitials(username: string): string {
  const match = username.match(/#(\d+)/);
  if (match) return match[1].slice(-2);
  return username.slice(0, 2);
}
