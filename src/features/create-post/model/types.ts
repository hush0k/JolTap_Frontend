import type { UploadedImage } from "@/entities/media"

export const POST_MAX_LENGTH = 2000
export const POST_MAX_IMAGES = 10

export type PostFormData = {
    country: string
    city: string
    content: string
    images: UploadedImage[]
}

export const emptyPostForm: PostFormData = { country: "", city: "", content: "", images: [] }
