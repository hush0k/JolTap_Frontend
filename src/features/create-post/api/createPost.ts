import { apiClient } from "@/shared/api";
import { env } from "@/shared/config";
import type { PostFormData } from "../model/types";

// PostCreateDto in OpenAPI; the backend uses UUID ids
type PostCreateRequest = {
    countryId: string
    cityId: string
    content?: string
    imgUrls: string[]
}

export async function createPost(data: PostFormData): Promise<{ id: string }> {
    const body: PostCreateRequest = {
        countryId: data.country,
        cityId: data.city,
        content: data.content.trim() || undefined,
        imgUrls: data.images.map((image) => image.url),
    }
    // Posts live outside the /api/v1 prefix: POST /api/post
    const { data: created } = await apiClient.post<{ id: string }>("/post", body, { baseURL: env.apiRootUrl })
    return created
}
