import { describe, expect, it } from "vitest";
import { MAX_IMAGE_SIZE, pickImages } from "./validateImages";

const file = (name: string, type: string, size = 100) => new File([new Uint8Array(size)], name, { type })

describe("pickImages", () => {
    it("accepts images and reports the first kind of problem for the rest", () => {
        const png = file("a.png", "image/png")
        expect(pickImages([png], 5)).toEqual({ accepted: [png], error: null })
        expect(pickImages([file("a.pdf", "application/pdf")], 5)).toEqual({ accepted: [], error: "type" })
        expect(pickImages([file("big.png", "image/png", MAX_IMAGE_SIZE + 1)], 5).error).toBe("size")
    })

    it("keeps only as many files as there is room for", () => {
        const files = [file("1.png", "image/png"), file("2.png", "image/png")]
        expect(pickImages(files, 1)).toEqual({ accepted: [files[0]], error: "limit" })
    })
})
