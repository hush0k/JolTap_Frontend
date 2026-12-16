import { expect, it } from "vitest"
import { groupDigits, parseDigits } from "./groupDigits"

it("groups thousands while typing, drops non-digits and leading zeros, and parses back", () => {
    expect(groupDigits("70000")).toBe("70 000")
    expect(groupDigits("1234567")).toBe("1 234 567")
    expect(groupDigits("7a0 0b00")).toBe("70 000")
    expect(groupDigits("007")).toBe("7")
    expect(parseDigits("70 000")).toBe(70000)
    expect(parseDigits("")).toBeNull()
})
