import { useRef } from "react"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { routeKeys } from "@/entities/route"
import { createRoute, newSubmission } from "./createRoute"
import type { RouteFormData } from "../model/types"

export function useCreateRoute() {
    const queryClient = useQueryClient()
    // Survives retries of the same form so the route is not created twice
    const submission = useRef(newSubmission())
    return useMutation({
        mutationFn: (data: RouteFormData) => createRoute(data, submission.current),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: routeKeys.all }),
    })
}
