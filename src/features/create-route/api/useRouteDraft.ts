import { useState } from "react"
import { useQueryClient } from "@tanstack/react-query"
import { routeKeys } from "@/entities/route"
import { startUpload, useAutosave } from "@/shared/lib"
import type { RouteFormData } from "../model/types"
import { isRouteEmpty, routeKey } from "../model/draft"
import { publishRoute, saveDraftRoute, type RouteSession } from "./createRoute"

// Autosaves the form as a draft every 10 s of quiet and publishes it on demand.
// Publishing runs in the background queue (the user is already on the feed) and goes through
// the same queue as autosaves, so the two never overlap.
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
    const publish = (value: RouteFormData) => {
        setLocked(true)
        startUpload({
            kind: "route",
            hasDraft: () => session.routeId !== null,
            run: async () => {
                const id = await autosave.run(() => publishRoute(value, session))
                await queryClient.invalidateQueries({ queryKey: routeKeys.all })
                return id
            },
        })
    }
    return { status: autosave.status, publish }
}
