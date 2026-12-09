import { http, HttpResponse } from "msw";
import { env } from "@/shared/config";

const page = <T,>(content: T[]) => ({
    content, page: 0, size: 100, totalElements: content.length, totalPages: 1,
})

const countries = [
    { countryId: "c-kz", name: "Казахстан" },
    { countryId: "c-ge", name: "Грузия" },
    { countryId: "c-tr", name: "Турция" },
]

const cities = [
    { cityId: "ci-ala", countryId: "c-kz", name: "Алматы" },
    { cityId: "ci-ast", countryId: "c-kz", name: "Астана" },
    { cityId: "ci-tbs", countryId: "c-ge", name: "Тбилиси" },
    { cityId: "ci-bus", countryId: "c-ge", name: "Батуми" },
    { cityId: "ci-ist", countryId: "c-tr", name: "Стамбул" },
]

export const locationHandlers = [
    http.get(`${env.apiRootUrl}/countries/translations`, () => HttpResponse.json(page(countries))),
    http.get(`${env.apiRootUrl}/cities/translations`, ({ request }) => {
        const countryId = new URL(request.url).searchParams.get("countryId")
        return HttpResponse.json(page(cities.filter((c) => c.countryId === countryId)))
    }),
]
