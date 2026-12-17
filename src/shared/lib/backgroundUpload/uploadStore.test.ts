import { act, renderHook, waitFor } from "@testing-library/react"
import { afterEach, describe, expect, it } from "vitest"
import { resetUploads, retryUpload, startUpload, useUploads } from "./uploadStore"

afterEach(() => act(() => resetUploads()))

describe("background upload queue", () => {
    it("is uploading at once and becomes done with the result id", async () => {
        const { result } = renderHook(() => useUploads())
        act(() => void startUpload({ kind: "post", run: async () => "post-1" }))
        expect(result.current[0].status).toBe("uploading")
        await waitFor(() => expect(result.current[0]).toMatchObject({ status: "done", resultId: "post-1" }))
    })

    it("fails and tells whether a draft was kept", async () => {
        const { result } = renderHook(() => useUploads())
        act(() => void startUpload({ kind: "route", run: () => Promise.reject(new Error("x")), hasDraft: () => true }))
        await waitFor(() => expect(result.current[0]).toMatchObject({ status: "failed", draftSaved: true }))
    })

    it("runs a failed upload again on retry", async () => {
        const { result } = renderHook(() => useUploads())
        let attempts = 0
        act(() => void startUpload({ kind: "trip", run: async () => { if (++attempts === 1) throw new Error("x"); return "trip-1" } }))
        await waitFor(() => expect(result.current[0].status).toBe("failed"))
        act(() => retryUpload(result.current[0].id))
        await waitFor(() => expect(result.current[0]).toMatchObject({ status: "done", resultId: "trip-1" }))
    })
})
