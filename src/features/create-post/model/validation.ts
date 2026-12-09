import type { PostFormData } from "./types";

export type PostFormErrors = Partial<Record<"country" | "city" | "content", "required" | "empty">>

// Country and city are required by the backend; a post also needs some text or at least one photo
export function validatePost(data: PostFormData): PostFormErrors {
    const errors: PostFormErrors = {}
    if (!data.country) errors.country = "required"
    if (!data.city) errors.city = "required"
    if (!data.content.trim() && data.images.length === 0) errors.content = "empty"
    return errors
}
