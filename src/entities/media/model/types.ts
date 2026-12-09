export type UploadedImage = {
    id: string
    url: string
}

// One tile in the picker: local preview plus the upload state
export type ImageItem = {
    key: string
    preview: string
    status: "uploading" | "done" | "error"
    uploaded?: UploadedImage
    file: File
}
