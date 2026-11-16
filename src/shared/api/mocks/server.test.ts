import { http, HttpResponse } from "msw"
import { describe, expect, it, vi } from "vitest"
import { apiClient } from "../client"
import { server } from "./server"

describe("msw server", () => {
  it("intercepts requests made through apiClient", async () => {
    server.use(http.get("*/ping", () => HttpResponse.json({ ok: true })))

    const { data } = await apiClient.get("/ping")

    expect(data).toEqual({ ok: true })
  })

  it("fails on requests without a handler", async () => {
    // axios masks the cause as "Network Error"; MSW reports the real reason via console.error
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {})

    await expect(apiClient.get("/unhandled")).rejects.toThrow("Network Error")

    const logged = errorSpy.mock.calls.flat().join(" ")
    expect(logged).toMatch(/intercepted a request without a matching request handler/i)
    expect(logged).toContain("/unhandled")
    errorSpy.mockRestore()
  })
})
