import { describe, expect, it } from "vitest"
import { buttonStateClasses, buttonVariants } from "./buttonState"

const style = buttonVariants.primary

describe("buttonStateClasses", () => {
    it("disabled wins over loading and has no hover or press effect", () => {
        const result = buttonStateClasses(style, true, true)
        expect(result).toContain("cursor-not-allowed")
        expect(result).toContain(style.disabled)
        expect(result).not.toContain("hover:")
        expect(result).not.toContain("active:scale-95")
    })

    it("loading shows wait cursor and color without hover", () => {
        const result = buttonStateClasses(style, false, true)
        expect(result).toContain("cursor-wait")
        expect(result).toContain(style.color)
        expect(result).not.toContain("hover:")
    })

    it("default state has pointer, hover and press effect", () => {
        const result = buttonStateClasses(style, false, false)
        expect(result).toContain("cursor-pointer")
        expect(result).toContain(style.hover)
        expect(result).toContain("active:scale-95")
        expect(result).toContain("motion-reduce:active:scale-100")
    })
})
