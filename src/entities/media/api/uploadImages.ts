import { apiClient } from "@/shared/api";
import { env } from "@/shared/config";

// Photos of an existing post or route: POST /api/post/{postId}/images and POST /api/routes/{routeId}/media,
// multipart, field "files" (several allowed). The backend compresses each one into a thumbnail and a Full HD version.
export async function uploadImages(path: string, files: File[]): Promise<void> {
    const body = new FormData()
    files.forEach((file) => body.append("files", file))
    await apiClient.post(path, body, {
        baseURL: env.apiRootUrl,
        // Let the browser set the multipart boundary
        headers: { "Content-Type": undefined },
        timeout: 120_000,
    })
}
