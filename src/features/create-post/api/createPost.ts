import { uploadImages } from "@/entities/media";
import { apiClient } from "@/shared/api";
import { env } from "@/shared/config";
import type { PostFormData } from "../model/types";

// PostCreateDto / PostUpdateDto in OpenAPI; the backend uses UUID ids. Photos are not part of them:
// they go to POST /api/post/{postId}/images (multipart) when the post is published.
// A post lives on the server as a draft (DRAFTED) until PUT /api/post/{id}/publish.
const config = { baseURL: env.apiRootUrl }

// The post itself is saved, only its photos failed: a retry must not create the post twice
export class PhotosFailedError extends Error {
    constructor() {
        super("post-photos-failed")
        this.name = "PhotosFailedError"
    }
}

// One form = one session. clientId makes the first POST safe to repeat, postId switches later saves to PATCH.
export type PostSession = { clientId: string; postId: string | null; photosDone: boolean }

export const newPostSession = (postId: string | null = null): PostSession => ({
    clientId: crypto.randomUUID(),
    postId,
    photosDone: false,
})

// Creates the draft on the first call and updates it on the next ones
export async function saveDraftPost(data: PostFormData, session: PostSession): Promise<string> {
    const fields = { countryId: data.country || undefined, cityId: data.city || undefined, content: data.content.trim() }
    if (session.postId) {
        await apiClient.patch(`/post/${session.postId}`, fields, config)
        return session.postId
    }
    // Posts live outside the /api/v1 prefix: POST /api/post
    const body = { ...fields, content: fields.content || undefined, clientId: session.clientId, status: "DRAFTED" }
    const { data: created } = await apiClient.post<{ id: string }>("/post", body, config)
    session.postId = created.id
    return created.id
}

// Saves the latest form state, uploads the photos and publishes. Calling it again after a failure sends only what is missing.
export async function publishPost(data: PostFormData, session: PostSession): Promise<string> {
    const postId = await saveDraftPost(data, session)
    if (data.images.length > 0 && !session.photosDone) {
        try {
            await uploadImages(`/post/${postId}/images`, data.images)
        } catch {
            throw new PhotosFailedError()
        }
        session.photosDone = true
    }
    await apiClient.put(`/post/${postId}/publish`, undefined, config)
    return postId
}

// A saved draft as the form needs it (PostResponseDto)
export async function getPostDraft(postId: string): Promise<{ id: string; data: PostFormData }> {
    const { data } = await apiClient.get<{ countryId?: string; cityId?: string; content?: string }>(`/post/${postId}`, config)
    return {
        id: postId,
        data: { country: data.countryId ?? "", city: data.cityId ?? "", content: data.content ?? "", images: [] },
    }
}
