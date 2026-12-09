export const MAX_IMAGE_SIZE = 10 * 1024 * 1024

export type PickError = "type" | "size" | "limit"

const isImage = (file: File) => file.type.startsWith("image/") || /\.(heic|heif)$/i.test(file.name)

// Splits picked files into accepted ones (within the room left) and the last problem found
export function pickImages(files: File[], room: number): { accepted: File[]; error: PickError | null } {
    const accepted: File[] = []
    let error: PickError | null = null
    for (const file of files) {
        if (!isImage(file)) error = "type"
        else if (file.size > MAX_IMAGE_SIZE) error = "size"
        else if (accepted.length >= room) error = "limit"
        else accepted.push(file)
    }
    return { accepted, error }
}
