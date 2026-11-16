import { beforeEach, describe, expect, it, vi } from "vitest"

const config = vi.hoisted(() => ({ useMocks: false }))

vi.mock("@/shared/config", () => ({
  get env() {
    return { useMocks: config.useMocks }
  },
}))

vi.mock("@/shared/api", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/shared/api")>()),
  startMockWorker: vi.fn(async () => {}),
}))

import { startMockWorker } from "@/shared/api"
import { enableMocking } from "./index"
import { handlers } from "./handlers"

const startMock = vi.mocked(startMockWorker)

describe("enableMocking", () => {
  beforeEach(() => {
    startMock.mockClear()
  })

  it("does not start the mock worker when mocks are disabled", async () => {
    config.useMocks = false

    await enableMocking()

    expect(startMock).not.toHaveBeenCalled()
  })

  it("starts the mock worker with the app handlers when mocks are enabled", async () => {
    config.useMocks = true

    await enableMocking()

    expect(startMock).toHaveBeenCalledTimes(1)
    expect(startMock).toHaveBeenCalledWith(handlers)
  })

  it("waits for the worker to start before resolving", async () => {
    config.useMocks = true
    let finished = false
    let release!: () => void
    startMock.mockImplementationOnce(
      () => new Promise<void>((resolve) => {
        release = resolve
      }),
    )

    const promise = enableMocking().then(() => {
      finished = true
    })

    await vi.waitFor(() => expect(startMock).toHaveBeenCalled())
    expect(finished).toBe(false)
    release()
    await promise
    expect(finished).toBe(true)
  })
})
