import { useSyncExternalStore } from "react"

export type UploadKind = "post" | "route"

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

export function startUpload({ kind, run, hasDraft }: StartOptions): string {
    const id = crypto.randomUUID()
    setTasks([...tasks, { id, kind, status: "uploading" }])
    run().then(
        (resultId) => patch(id, { status: "done", resultId, finishedAt: Date.now() }),
        () => patch(id, { status: "failed", draftSaved: hasDraft?.() ?? false, finishedAt: Date.now() }),
    )
    return id
}

export const dismissUpload = (id: string) => setTasks(tasks.filter((task) => task.id !== id))

export const resetUploads = () => setTasks([])

const subscribe = (listener: () => void) => {
    listeners.add(listener)
    return () => void listeners.delete(listener)
}

export const useUploads = () => useSyncExternalStore(subscribe, () => tasks)
