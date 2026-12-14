import { describe, expect, it } from "vitest";
import { movePoint, newPoint } from "./path";

describe("movePoint", () => {
    const [a, b, c] = [newPoint(1, 1), newPoint(2, 2), newPoint(3, 3)]

    it("swaps a point with its neighbour", () => {
        expect(movePoint([a, b, c], b.id, -1)).toEqual([b, a, c])
        expect(movePoint([a, b, c], b.id, 1)).toEqual([a, c, b])
    })

    it("keeps the order at the edges", () => {
        expect(movePoint([a, b], a.id, -1)).toEqual([a, b])
        expect(movePoint([a, b], b.id, 1)).toEqual([a, b])
    })
})
