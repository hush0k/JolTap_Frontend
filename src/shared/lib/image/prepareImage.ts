const HEIF_BRANDS = ["heic", "heix", "hevc", "hevx", "heim", "heis", "mif1", "msf1"]

export const UPLOAD_MAX_SIDE = 1920
export const AVATAR_MAX_SIDE = 1024

// HEIC/HEIF is detected by type, extension, or the "ftyp" box, because some browsers report an empty file.type
export async function isHeicFile(file: File): Promise<boolean> {
    if (/^image\/hei[cf]/i.test(file.type) || /\.hei[cf]$/i.test(file.name)) return true
    const head = String.fromCharCode(...new Uint8Array(await file.slice(0, 12).arrayBuffer()))
    return head.slice(4, 8) === "ftyp" && HEIF_BRANDS.includes(head.slice(8, 12))
}

const toJpegName = (name: string) => `${name.replace(/\.[^.]+$/, "") || "photo"}.jpg`

// Converts HEIC to JPEG and shrinks the photo in the browser, so the backend only gets a light JPEG.
// Both libraries are loaded on demand: the HEIC decoder is heavy and needed only for iPhone photos.
export async function prepareImage(file: File, maxSide: number = UPLOAD_MAX_SIDE): Promise<File> {
    let source: Blob = file
    if (await isHeicFile(file)) {
        const { heicTo } = await import("heic-to")
        source = await heicTo({ blob: file, type: "image/jpeg", quality: 0.9 })
    }
    const { default: imageCompression } = await import("browser-image-compression")
    const compressed = await imageCompression(new File([source], toJpegName(file.name), { type: "image/jpeg" }), {
        maxSizeMB: 1,
        maxWidthOrHeight: maxSide,
        useWebWorker: true,
        fileType: "image/jpeg",
        initialQuality: 0.85,
    })
    return new File([compressed], toJpegName(file.name), { type: "image/jpeg", lastModified: file.lastModified })
}
