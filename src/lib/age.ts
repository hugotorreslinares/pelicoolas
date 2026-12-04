export function calculateAge(
  birthday: string,
  until: string = new Date().toISOString(),
): number {
  const birth = new Date(birthday);
  const end = new Date(until);
  // UTC getters: birthday/until are date-only strings, parsed as UTC
  // midnight — local getters would shift the calendar date (and thus the
  // age) depending on the runtime's timezone, mismatching server vs client.
  let age = end.getUTCFullYear() - birth.getUTCFullYear();
  const monthDiff = end.getUTCMonth() - birth.getUTCMonth();
  if (
    monthDiff < 0 ||
    (monthDiff === 0 && end.getUTCDate() < birth.getUTCDate())
  )
    age--;
  return age;
}
