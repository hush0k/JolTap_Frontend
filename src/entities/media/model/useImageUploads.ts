import { useCallback, useEffect, useRef, useState } from "react";
import { uploadImage } from "../api/uploadImage";
import type { ImageItem, UploadedImage } from "./types";

const MAX_SIZE = 10 * 1024 * 1024

export type PickError = "type" | "size" | "limit"

type Options = {
    max: number
    onChange: (images: UploadedImage[]) => void
    onBusyChange?: (busy: boolean) => void
}

const isImage = (file: File) => file.type.startsWith("image/") || /\.(heic|heif)$/i.test(file.name)

// Picks files, uploads each one right away and reports the uploaded list to the parent
export function useImageUploads({ max, onChange, onBusyChange }: Options) {
    const [items, setItems] = useState<ImageItem[]>([])
    const [error, setError] = useState<PickError | null>(null)
    const itemsRef = useRef(items)
    const callbacks = useRef({ onChange, onBusyChange })

    useEffect(() => {
        callbacks.current = { onChange, onBusyChange }
    })

    const commit = useCallback((next: ImageItem[]) => {
        itemsRef.current = next
        setItems(next)
        callbacks.current.onChange(next.flatMap((item) => (item.uploaded ? [item.uploaded] : [])))
        callbacks.current.onBusyChange?.(next.some((item) => item.status === "uploading"))
    }, [])

    const patch = useCallback((key: string, change: Partial<ImageItem>) => {
        // The tile may have been removed while its upload was in flight
        if (!itemsRef.current.some((item) => item.key === key)) return
        commit(itemsRef.current.map((item) => (item.key === key ? { ...item, ...change } : item)))
    }, [commit])

    const upload = useCallback((item: ImageItem) => {
        uploadImage(item.file)
            .then((uploaded) => patch(item.key, { status: "done", uploaded }))
            .catch(() => patch(item.key, { status: "error" }))
    }, [patch])

    const add = useCallback((files: File[]) => {
        let problem: PickError | null = null
        const room = max - itemsRef.current.length
        const accepted: ImageItem[] = []

        for (const file of files) {
            if (!isImage(file)) problem = "type"
            else if (file.size > MAX_SIZE) problem = "size"
            else if (accepted.length >= room) problem = "limit"
            else {
                accepted.push({ key: crypto.randomUUID(), file, preview: URL.createObjectURL(file), status: "uploading" })
            }
        }

        setError(problem)
        if (accepted.length === 0) return
        commit([...itemsRef.current, ...accepted])
        accepted.forEach(upload)
    }, [commit, max, upload])

    const remove = useCallback((key: string) => {
        const target = itemsRef.current.find((item) => item.key === key)
        if (target) URL.revokeObjectURL(target.preview)
        setError(null)
        commit(itemsRef.current.filter((item) => item.key !== key))
    }, [commit])

    const retry = useCallback((key: string) => {
        const target = itemsRef.current.find((item) => item.key === key)
        if (!target) return
        patch(key, { status: "uploading" })
        upload(target)
    }, [patch, upload])

    // Release object URLs on unmount
    useEffect(() => () => itemsRef.current.forEach((item) => URL.revokeObjectURL(item.preview)), [])

    return { items, error, add, remove, retry }
}
