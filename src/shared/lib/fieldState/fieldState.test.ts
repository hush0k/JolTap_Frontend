import { describe, expect, it } from "vitest"
import { fieldStateClasses } from "./fieldState"

describe("fieldStateClasses", () => {
    it("default has strong border, hover and primary focus ring", () => {
        const result = fieldStateClasses("default")
        expect(result).toContain("border-border-strong")
        expect(result).toContain("hover:border-ink-muted")
        expect(result).toContain("focus:border-primary")
        expect(result).toContain("focus:shadow-[inset_0_0_0_1px_var(--color-primary)]")
    })

    it("focus state shows the primary 2px frame", () => {
        const result = fieldStateClasses("focus")
        expect(result).toContain("border-primary")
        expect(result).toContain("shadow-[inset_0_0_0_1px_var(--color-primary)]")
    })

    it("error and success use their own colors", () => {
        expect(fieldStateClasses("error")).toContain("border-danger")
        expect(fieldStateClasses("success")).toContain("border-success")
    })

    it("disabled has no hover or focus effect", () => {
        const result = fieldStateClasses("disabled")
        expect(result).toContain("cursor-not-allowed")
        expect(result).toContain("bg-disabled-bg")
        expect(result).not.toContain("hover:")
        expect(result).not.toContain("focus:")
    })

    it("never scales on press", () => {
        for (const s of ["default", "hover", "focus", "filled", "error", "success", "disabled"] as const) {
            expect(fieldStateClasses(s)).not.toContain("active:")
        }
    })

    it("has no hardcoded hex colors", () => {
        expect(fieldStateClasses("default")).not.toMatch(/#[0-9a-f]{3,6}/i)
    })
})
