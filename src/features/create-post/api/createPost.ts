import { uploadImages } from "@/entities/media";
import { apiClient } from "@/shared/api";
import { env } from "@/shared/config";
import type { PostFormData } from "../model/types";

// PostCreateDto in OpenAPI; the backend uses UUID ids. Photos are not part of it:
// they go to POST /api/post/{postId}/images (multipart) once the post exists.
type PostCreateRequest = {
    countryId: string
    cityId: string
    content?: string
}

// The post itself is saved, only its photos failed: a retry must not create the post twice
export class PhotosFailedError extends Error {
    constructor() {
        super("post-photos-failed")
        this.name = "PhotosFailedError"
    }
}

export type PostSubmission = { postId: string | null; photosDone: boolean }

export const newPostSubmission = (): PostSubmission => ({ postId: null, photosDone: false })

// Calling it again with the same submission sends only what is still missing
export async function createPost(data: PostFormData, submission: PostSubmission): Promise<string> {
    if (!submission.postId) {
        const body: PostCreateRequest = {
            countryId: data.country,
            cityId: data.city,
            content: data.content.trim() || undefined,
        }
        // Posts live outside the /api/v1 prefix: POST /api/post
        const { data: created } = await apiClient.post<{ id: string }>("/post", body, { baseURL: env.apiRootUrl })
        submission.postId = created.id
    }

    if (data.images.length > 0 && !submission.photosDone) {
        try {
            await uploadImages(`/post/${submission.postId}/images`, data.images)
        } catch {
            throw new PhotosFailedError()
        }
        submission.photosDone = true
    }
    return submission.postId
}
