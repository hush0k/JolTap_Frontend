import { useSyncExternalStore } from "react"

export type UploadKind = "post" | "route" | "trip"

export type UploadTask = {
    id: string
    kind: UploadKind
    status: "uploading" | "done" | "failed"
    // Id of the created post or route
    resultId?: string
    // The failed publication is still on the server as a draft
    draftSaved?: boolean
    finishedAt?: number
}

type StartOptions = {
    kind: UploadKind
    // Resolves with the id of the published post or route
    run: () => Promise<string>
    // Asked when the run fails: is there a draft the user can continue
    hasDraft?: () => boolean
}

// The queue lives outside React so an upload goes on while the user moves between screens
let tasks: UploadTask[] = []
const listeners = new Set<() => void>()

const warnBeforeClose = (e: BeforeUnloadEvent) => e.preventDefault()

function setTasks(next: UploadTask[]) {
    const wasUploading = tasks.some((task) => task.status === "uploading")
    tasks = next
    const isUploading = tasks.some((task) => task.status === "uploading")
    // Closing the tab would cut the upload off
    if (!wasUploading && isUploading) window.addEventListener("beforeunload", warnBeforeClose)
    if (wasUploading && !isUploading) window.removeEventListener("beforeunload", warnBeforeClose)
    listeners.forEach((listener) => listener())
}

const patch = (id: string, change: Partial<UploadTask>) =>
    setTasks(tasks.map((task) => (task.id === id ? { ...task, ...change } : task)))

// What a failed task needs to run again
const options = new Map<string, StartOptions>()

function execute(id: string) {
    const { run, hasDraft } = options.get(id) as StartOptions
    run().then(
        (resultId) => {
            options.delete(id)
            patch(id, { status: "done", resultId, finishedAt: Date.now() })
        },
        () => patch(id, { status: "failed", draftSaved: hasDraft?.() ?? false, finishedAt: Date.now() }),
    )
}

export function startUpload(start: StartOptions): string {
    const id = crypto.randomUUID()
    options.set(id, start)
    setTasks([...tasks, { id, kind: start.kind, status: "uploading" }])
    execute(id)
    return id
}

// Runs a failed task again; what was already sent is not sent twice (the callers keep their own session)
export function retryUpload(id: string) {
    if (!options.has(id)) return
    patch(id, { status: "uploading", draftSaved: undefined, finishedAt: undefined })
    execute(id)
}

// A task that is uploading (e.g. just retried) stays
export const dismissUpload = (id: string) => {
    if (tasks.find((task) => task.id === id)?.status === "uploading") return
    options.delete(id)
    setTasks(tasks.filter((task) => task.id !== id))
}

export const resetUploads = () => {
    options.clear()
    setTasks([])
}

const subscribe = (listener: () => void) => {
    listeners.add(listener)
    return () => void listeners.delete(listener)
}

export const useUploads = () => useSyncExternalStore(subscribe, () => tasks)
