// Enum values of the backend (OpenAPI), used for selects; labels live in locales as createRoute.enums.<group>.<VALUE>
export const DIFFICULTIES = ["EASY", "MEDIUM", "HARD", "LEGENDARY"] as const
export const CATEGORIES = ["FOOD", "APARTMENT", "TRANSPORTATION", "TICKET", "OTHER"] as const
export const FOOD_PLACE_TYPES = [
    "RESTAURANT", "CAFE", "COFFEE_SHOP", "BAKERY", "FAST_FOOD", "STREET_FOOD", "FOOD_COURT", "CANTEEN", "BAR", "PUB",
    "BUFFET", "PIZZERIA", "SUSHI_BAR", "STEAKHOUSE", "VEGETARIAN_PLACE", "DESSERT_SHOP", "ICE_CREAM_SHOP", "TEA_HOUSE",
    "NATIONAL_CUISINE", "BAZAAR", "SUPERMARKET", "HOTEL_RESTAURANT", "OTHER",
] as const
export const FUEL_TYPES = [
    "AI_92", "AI_95", "AI_98", "AI_100", "DIESEL", "GAS_PROPANE", "GAS_METHANE", "ELECTRIC", "HYBRID",
] as const
export const MEAL_PLANS = [
    "ROOM_ONLY", "BREAKFAST_ONLY", "HALF_BOARD", "FULL_BOARD", "ALL_INCLUSIVE", "ULTRA_ALL_INCLUSIVE",
] as const
export const OTHER_EXPENSE_TYPES = [
    "EQUIPMENT", "SHOPPING", "SOUVENIRS", "VISA_AND_DOCUMENTS", "INSURANCE", "COMMUNICATION", "MEDICINE", "TIPS", "OTHER",
] as const
export const TRANSPORT_TYPES = [
    "PLANE", "TRAIN", "INTERCITY_BUS", "CITY_BUS", "TAXI", "PERSONAL_CAR", "CAR_RENTAL", "CARPOOL", "MOTORCYCLE",
    "BICYCLE", "BOAT", "FERRY", "CRUISE_SHIP", "METRO", "TRAM", "WALKING", "HORSE", "HELICOPTER", "OTHER",
] as const
export const ACCOMMODATION_TYPES = [
    "HOTEL", "MOTEL", "HOSTEL", "APART_HOTEL", "RESORT", "BOUTIQUE_HOTEL", "GUEST_HOUSE", "BED_AND_BREAKFAST", "SANATORIUM",
    "APARTMENT", "VILLA", "COTTAGE", "FARM_STAY", "CAMPING", "GLAMPING", "RECREATION_BASE", "MOUNTAIN_HUT", "YURT",
    "CAPSULE_HOTEL", "CRUISE_SHIP",
] as const
export const CURRENCIES = ["KZT", "USD", "EUR", "RUB", "TRY", "GEL"] as const

// Transport types that burn fuel: only for them the fuel type is asked
export const FUEL_TRANSPORT = ["PERSONAL_CAR", "CAR_RENTAL", "CARPOOL", "MOTORCYCLE"] as const

export type Difficulty = (typeof DIFFICULTIES)[number]
export type Category = (typeof CATEGORIES)[number]
