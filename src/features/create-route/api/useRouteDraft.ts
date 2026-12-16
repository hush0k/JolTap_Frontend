import { useState } from "react"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { routeKeys } from "@/entities/route"
import { useAutosave } from "@/shared/lib"
import type { RouteFormData } from "../model/types"
import { isRouteEmpty, routeKey } from "../model/draft"
import { publishRoute, saveDraftRoute, type RouteSession } from "./createRoute"

// Autosaves the form as a draft every 10 s of quiet and publishes it on demand.
// Publishing goes through the same queue as autosaves, so the two never overlap.
export function useRouteDraft(data: RouteFormData, session: RouteSession, resumed: boolean) {
    const queryClient = useQueryClient()
    const [locked, setLocked] = useState(false)
    const autosave = useAutosave({
        value: data,
        enabled: !locked,
        isEmpty: isRouteEmpty,
        toKey: routeKey,
        save: async (value) => void (await saveDraftRoute(value, session)),
        savedInitially: resumed,
    })
    const publish = useMutation({
        mutationFn: (value: RouteFormData) => autosave.run(() => publishRoute(value, session)),
        onMutate: () => setLocked(true),
        onError: () => setLocked(false),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: routeKeys.all }),
    })
    return { status: autosave.status, publish }
}
