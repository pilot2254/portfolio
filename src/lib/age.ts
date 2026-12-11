/** Full years between a YYYY-MM-DD birthday and `now`. */
export function ageFrom(birthday: string, now = new Date()): number {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(birthday);
  if (!m) throw new Error(`site.birthday must be YYYY-MM-DD (src/data/site.ts), got "${birthday}"`);
  const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const hadBirthday = now.getMonth() + 1 > mo || (now.getMonth() + 1 === mo && now.getDate() >= d);
  return now.getFullYear() - y - (hadBirthday ? 0 : 1);
}
