// The date picker works with dd.mm.yyyy, the API with yyyy-mm-dd
export function isoToDisplay(iso: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso)
  return match ? `${match[3]}.${match[2]}.${match[1]}` : ''
}

export function displayToIso(display: string): string {
  const match = /^(\d{2})\.(\d{2})\.(\d{4})$/.exec(display)
  return match ? `${match[3]}-${match[2]}-${match[1]}` : ''
}
