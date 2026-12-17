import { act, renderHook, waitFor } from "@testing-library/react"
import { afterEach, describe, expect, it } from "vitest"
import { resetUploads, startUpload, useUploads } from "./uploadStore"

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
})
