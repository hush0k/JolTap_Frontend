import { describe, expect, it } from "vitest";
import { emptyPostForm } from "./types";
import { validatePost } from "./validation";

const valid = { ...emptyPostForm, country: "c1", city: "ci1", content: "Hello" }

describe("validatePost", () => {
    it("accepts a post with location and text", () => {
        expect(validatePost(valid)).toEqual({})
    })

    it("requires country and city", () => {
        expect(validatePost({ ...valid, country: "", city: "" })).toEqual({ country: "required", city: "required" })
    })

    it("rejects a post with neither text nor photos, but accepts photos alone", () => {
        expect(validatePost({ ...valid, content: "  " })).toEqual({ content: "empty" })
        expect(validatePost({ ...valid, content: "", images: [new File(["x"], "a.png", { type: "image/png" })] })).toEqual({})
    })
})
