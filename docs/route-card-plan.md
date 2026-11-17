# План v3: Главная, задача 4. RouteCard в ленте

Источник: макет 1dafc229 (`Home-mobile-v2`, `Home-mobile-v2-route-open`, `RouteCard`) и полная версия 4fcpyDEuWFJkQE3zPbYxZD (страница «Маршруты»).
Решения пользователя: раскрытие НА МЕСТЕ (без перехода на страницу); лайк, сохранение, «Следовать», оценка, комментарии, шеринг пока заглушки (бэка нет).

## 1. Слои
- Новый слайс `entities/route`.
- Новый `shared/ui/MapPreview` (SVG-заглушка, потом Google Maps или 2ГИС).
- `widgets/feed`: model, lib, FeedList.
- `app`: i18n resources, mocks/handlers.
- `entities/post` и `features` не трогаем.

## 2. Модель ленты (без изменений)
Вариант B, смешивание на клиенте. `FeedItem = {type:'post'; key; post} | {type:'route'; key; route}`, ключи `post:id` и `route:id`. Кэши раздельные (`postKeys.feed`, `routeKeys.feed`), `FeedItem[]` через useMemo.

## 3. Чередование (без изменений)
`widgets/feed/lib/interleaveFeed.ts`: `interleaveFeed(posts, routes, {rng, minGap=2, maxGap=4, routesComplete})`.
- Шаги из `rng(seed)` при каждом вызове, начало списка стабильно при подгрузке.
- Нет маршрута для слота и `routesComplete=false` → обрезка на слоте. Маршруты закончились или ошибка → только посты.
- Дедуп по id. `lib/seededRng.ts`: mulberry32 + hash. Seed = hash(`${sessionSeed}|${tab}|${filters}`), `sessionSeed` один раз через useState в Feed.

## 4. Состояния карточки (по макету)
Один компонент `RouteCard`, внутреннее состояние, без `variant`-навигации.

**Свёрнутое (по умолчанию, `closed`)**
- Шапка: аватар-инициалы, имя, бейдж «Гид», время, ★ 4,6 · 86 оценок, меню «…» (aria «Ещё: действия с постом»).
- Заголовок h2; чипы «Сложность: Средняя», регион; метрики (даты, дни, люди, км, точки).
- Карта (MapPreview, высота 250 на мобильном) + кнопка «Открыть маршрут на большой карте» (заглушка).
- Галерея: 1 большое + 2 малых, «+N» на последнем; клик открывает lightbox (простой, локальный).
- «Рассказ автора»: обрезка 170 (мобайл) / 250 символов по границе слова + «…», кнопка «ещё»/«свернуть» (`story.ex`, раскрывает только текст).
- Бюджет: «Бюджет поездки», итого, «на человека», кнопка «Показать все» (aria-expanded, aria-controls=`rp-more`).
- Кнопка «Следовать маршруту», «Следовали N · Сохранили N», лайк/комментарий/шеринг/закладка, «Нравится N · Комментарии N», «Смотреть все комментарии (N)».

**Раскрытое (`open`, блок `#rp-more`, тот же «Показать все» → «Свернуть», chevron rotate 180)**
- Бюджет полностью: люди, итого, полоса долей (role=img), список долей с %, категории-аккордеоны (aria-expanded/controls), в них позиции: название, kind-пилюля, строки, расчёт, оценка автора, ссылки; «Итого».
- «Точки маршрута · N» с суммой «780 км в одну сторону»; в свёрнутом списке первые 3, «Показать все N точек»/«Свернуть список». Точка: номер, название, тип, заметка, км, время.
- «Ваша оценка»: radiogroup из 5 звёзд (локальный state, текст «Спасибо! Ваша оценка: N из 5», aria-live).
- «Свернуть».
- Комментарии: «Смотреть все комментарии (N)» ↔ «Скрыть комментарии», 3 из N, «Показать ещё комментарии» (данные из fixtures).
- Карта в раскрытом: zoom +/− локально (уровни 1, 1.35, 1.7).

Заглушки: «Следовать» (локальный toggle + flash «Маршрут добавлен в «Следую»» без запроса), лайк/сохранить/шеринг (локальные, flash «Ссылка на маршрут скопирована» только текстом), «Открыть на карте» (no-op). Никаких запросов, у `entities/route` нет features. Позже заменятся слотами из features (`like-route`, `save-route`, `follow-route`).

## 5. entities/route
- `model/types.ts`
- `api/`: `getRoutes.ts`, `routeKeys`, `useRoutesFeed.ts` (useInfiniteQuery, size 5), `fixtures.ts` (8 маршрутов: без бюджета, без оценки, 2 и 7 точек, без комментариев), `mocks.ts` (MSW GET `/routes`).
- `lib/formatRoute.ts` (даты «25–27 сентября 2026», плюралы, ₸, «4,6»), `lib/truncateStory.ts`.
- `ui/`: `RouteCard`, `RouteHeader`, `RouteMetrics`, `RouteGallery` (+ lightbox), `RouteStory`, `RouteBudget` (summary + breakdown), `RoutePoints`, `RouteRating`, `RouteComments`, `RouteActions`, `RouteCardSkeleton`.
- `locales/{ru,kk,en}.json`, `index.ts`.

## 6. Публичный API
`RouteCard, RouteCardProps, RouteCardSkeleton, useRoutesFeed, routeKeys, Route* DTO types, routeLocales`.
Пропсы RouteCard: `route`, `defaultOpen?` (для тестов и страницы «Маршруты»), `mapSlot?`, `moreSlot?`, `className?`.

## 7. MapPreview
`shared/ui/MapPreview/{MapPreview.tsx, helpers/projectPoints.ts}`.
- Пропсы: `points {id,label,lat,lng,kind?}`, `segments {fromId,toId,distanceLabel}`, `zoom?`, `onOpen?`, `ariaLabel`.
- SVG на токенах, без #hex: номера, км на отрезках, Старт/Финиш, +/− (контролируемый zoom), компас aria-hidden.
- Реальный провайдер подменит реализацию с тем же интерфейсом; запасной вариант `mapSlot`.

## 8. DTO (ASSUMPTION, OpenAPI недоступен)
- `RouteAuthor {id; displayName; username; avatarUrl|null; role:'guide'|'traveler'; rank?}`
- `RouteStop {id; name; type; note|null; lat; lng; km; time|null}`
- `RouteBudget {total; perPerson; currency; people; categories[{id; name; pct; items[{id; title; kind; lines[]; calc|null; rating|null; links[]; amount}]}]}`
- `RouteComment {id; author; text; createdAt}`
- `RouteSummaryDto {id; title; author; createdAt; rating{avg,count}|null; difficulty; region; dates|null; durationDays; participants; distanceKm; stops[]; photos[{id,url,alt|null}]; story|null; budget|null; followersCount; savesCount; likesCount; commentsCount; comments[]; likedByMe; savedByMe; followedByMe; myRating|null}`
Отдельного RouteDetailsDto нет: карточка одна.

## 9. i18n, namespace `route`
Ключи из v2 плюс: showAll, collapse, pointsTitle, pointsShowAll, pointsCollapse, pointsSum, ratingMine, ratingThanks, ratingPrompt, budgetPeople, budgetTotal, budgetShares, followed, followFlashOn/Off, shareFlash, commentsHide, commentsMore, lightboxClose/Prev/Next, mapOpenBig, mapZoomIn/Out (common). Плюралы: ru `_one/_few/_many`, kk и en `_one/_other`. kk проверить носителем.

## 10. Тесты
interleaveFeed, seededRng, formatRoute, truncateStory, projectPoints, MapPreview (zoom), RouteCard (метрики, «ещё»/«свернуть» текст, «Показать все» раскрывает бюджет и точки с aria-expanded, +N, звёзды оценки, комментарии, null-поля скрыты, заглушки без сетевых вызовов), locales parity, Feed.test (маршрут после 2–4 постов, порядок стабилен после loadMore), тест MSW `/routes`.

## 11. Шаги и коммиты
Каждый шаг: builder → tester; после (e) reviewer (сверка с макетом).
- (a) `shared/ui/MapPreview` + тесты. «Add MapPreview SVG placeholder»
- (b) `entities/route`: types, fixtures, mocks, api, lib + тесты. «Add route entity model, api and mocks»
- (c) RouteCard свёрнутое состояние + locales + resources.ts. «Add compact RouteCard»
- (d) RouteCard раскрытое состояние (budget, points, rating, comments, lightbox). «Add expandable RouteCard details»
- (e) `widgets/feed`: seededRng, interleaveFeed, FeedItem, FeedList. «Interleave routes into feed»
- (f) docs/plan.md, DESIGN.md («Маршрут в ленте» по макету), удалить этот файл. «Update plan after RouteCard»
Проверка в браузере: 375 и 1440, оба состояния.

## 12. Риски
Обрезка хвоста ленты при загрузке маршрутов (сентинел зависит от `posts.length`). Размер RouteCard (разбить по файлам, <250 строк). SVG в jsdom. kk-плюралы. Две кнопки раскрытия в макете: «ещё» (только рассказ) и «Показать все» (остальное), оставляем как в макете.

## 13. Открытые вопросы
Нет. (Раскрытие на месте и заглушки подтверждены.)
