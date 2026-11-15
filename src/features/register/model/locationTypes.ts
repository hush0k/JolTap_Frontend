// Страна и город с названием на языке интерфейса
export type Country = {
    id: number
    name: string
}

export type City = {
    id: number
    countryId: number
    name: string
}
