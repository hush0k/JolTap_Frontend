import { useState } from "react"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { postKeys } from "@/entities/post"
import { useAutosave } from "@/shared/lib"
import type { PostFormData } from "../model/types"
import { isPostEmpty, postKey } from "../model/draft"
import { publishPost, saveDraftPost, type PostSession } from "./createPost"

// Autosaves the form as a draft every 10 s of quiet and publishes it on demand.
// Publishing goes through the same queue as autosaves, so the two never overlap.
export function usePostDraft(data: PostFormData, session: PostSession, resumed: boolean) {
    const queryClient = useQueryClient()
    const [locked, setLocked] = useState(false)
    const autosave = useAutosave({
        value: data,
        enabled: !locked,
        isEmpty: isPostEmpty,
        toKey: postKey,
        save: async (value) => void (await saveDraftPost(value, session)),
        savedInitially: resumed,
    })
    const publish = useMutation({
        mutationFn: (value: PostFormData) => autosave.run(() => publishPost(value, session)),
        onMutate: () => setLocked(true),
        onError: () => setLocked(false),
        // The new post must show up in the feed, the draft leaves the drafts list
        onSuccess: () => queryClient.invalidateQueries({ queryKey: postKeys.all }),
    })
    return { status: autosave.status, publish }
}
