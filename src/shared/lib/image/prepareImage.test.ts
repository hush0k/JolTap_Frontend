import { beforeEach, describe, expect, it, vi } from "vitest"
import { prepareImage } from "./prepareImage"

const heicTo = vi.fn(async () => new Blob(["jpeg"]))
const imageCompression = vi.fn(async (f: File) => f)

vi.mock("heic-to", () => ({ heicTo: (...a: unknown[]) => heicTo(...(a as [])) }))
vi.mock("browser-image-compression", () => ({ default: (f: File) => imageCompression(f) }))

describe("prepareImage", () => {
    beforeEach(() => vi.clearAllMocks())

    it("converts HEIC to JPEG before compressing", async () => {
        const out = await prepareImage(new File(["x"], "IMG_1.HEIC", { type: "image/heic" }))
        expect(heicTo).toHaveBeenCalledOnce()
        expect(out.type).toBe("image/jpeg")
        expect(out.name).toBe("IMG_1.jpg")
    })

    it("does not load the HEIC decoder for a regular JPEG", async () => {
        await prepareImage(new File(["x"], "a.jpg", { type: "image/jpeg" }))
        expect(heicTo).not.toHaveBeenCalled()
        expect(imageCompression).toHaveBeenCalledOnce()
    })
})
