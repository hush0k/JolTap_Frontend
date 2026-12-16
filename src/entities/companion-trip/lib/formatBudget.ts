// "~45 000 ₸": thin non-breaking spaces between thousands, locale independent
export function formatBudget(amount: number): string {
  return `~${String(Math.round(amount)).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0')}\u00a0₸`
}
