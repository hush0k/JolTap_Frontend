// PrivateRoute passes the page the visitor asked for; only same-site paths are followed
export function redirectTarget(locationState: unknown): string {
    const from = (locationState as { from?: unknown } | null)?.from
    return typeof from === "string" && from.startsWith("/") && !from.startsWith("//") ? from : "/"
}
