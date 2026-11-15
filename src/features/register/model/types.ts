export type ProfileData = {
    nickname: string
    firstName: string
    lastName: string
    // ДД.ММ.ГГГГ
    birthDate: string
    country: string
    city: string
    email: string
}

export type PhotoData = {
    file: File
    // data URL для превью в круге
    preview: string
}

export type RegisterData = ProfileData & {
    photo: PhotoData | null
    password: string
}

export const emptyProfile: ProfileData = {
    nickname: "",
    firstName: "",
    lastName: "",
    birthDate: "",
    country: "",
    city: "",
    email: "",
}
