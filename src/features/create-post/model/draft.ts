import type { PostFormData } from "./types"

// Photos are not autosaved: they are uploaded when the post is published
export const isPostEmpty = (data: PostFormData) => !data.country && !data.city && !data.content.trim()

export const postKey = (data: PostFormData) => JSON.stringify([data.country, data.city, data.content.trim()])
