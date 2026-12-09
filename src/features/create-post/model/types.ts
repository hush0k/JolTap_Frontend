export const POST_MAX_LENGTH = 2000
export const POST_MAX_IMAGES = 10

export type PostFormData = {
    country: string
    city: string
    content: string
    // Photos are sent after the post is created
    images: File[]
}

export const emptyPostForm: PostFormData = { country: "", city: "", content: "", images: [] }
