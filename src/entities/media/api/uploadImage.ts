import { apiClient } from "@/shared/api";
import type { UploadedImage } from "../model/types";

// ASSUMPTION: unverified, the backend has no upload endpoint yet (no MediaController in OpenAPI).
// Expected contract: POST /media/upload, multipart field "file", response { id, url }.
// Change the path / field / response mapping here once the backend is ready.
export async function uploadImage(file: File, signal?: AbortSignal): Promise<UploadedImage> {
    const body = new FormData()
    body.append("file", file)
    const { data } = await apiClient.post<UploadedImage>("/media/upload", body, {
        // Let the browser set the multipart boundary
        headers: { "Content-Type": undefined },
        timeout: 60_000,
        signal,
    })
    return { id: data.id, url: data.url }
}
