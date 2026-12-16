// Typing helper for amount fields: keeps digits only and groups thousands with spaces ("70000" → "70 000")
export function groupDigits(raw: string): string {
    const digits = raw.replace(/\D/g, "").replace(/^0+(?=\d)/, "")
    return digits.replace(/\B(?=(\d{3})+(?!\d))/g, " ")
}

// "70 000" → 70000; an empty or digit-free text is null
export function parseDigits(text: string): number | null {
    const digits = text.replace(/\D/g, "")
    return digits ? Number(digits) : null
}
