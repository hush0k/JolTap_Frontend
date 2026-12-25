# План: дизайн-система Jolda

Источник истины по токенам: `docs/tokens.json` + `docs/DESIGN.md` (радиус 10, высота кнопок/полей 48; пилюли только для аватаров, прогресса, switch, snackbar, rank chip, счётчиков).
После каждого шага: build, lint, test, коммит. Отмечаем выполненное здесь.

## Решения
- Иконки: lucide-react в новых компонентах; замена react-icons в 11 файлах — отдельная задача после компонентов, потом удалить react-icons.
- axios остаётся (добавлен в разрешённые в CLAUDE.md).
- i18n: общие строки в `src/shared/config/i18n`, строки фичи — в `locales` слайса.
- Линтер FSD: только Steiger; eslint-plugin-boundaries — если нарушения проскользнут.
- Темы: токены строятся под `data-theme`; переключатель темы в UI — отдельная маленькая задача позже.
- CollectionCard исключён (устарел в DESIGN.md). RouteCard отложен до экспорта бордов RouteCard/RouteExpenseKinds/RoutePost.

## Шаги
- [x] **Шаг 0. Токены** (коммит c9ce0b3) — `src/app/styles/index.css`: primary light = forest-700 (#2e4a3f); dark surface-soft #3a3532; scrim и тени card/raised; новые токены (card, active-bg/ink, disabled-bg/ink, like-bg, glass, mustard-ink, радиусы xs/field/pill); шкала текста (page-title 26, section-title 18, card-title 20, body 15, body-sm 14, button 14, tag 12.5, caption 11, num DM Mono); убрать rounded-full и h-52 из .btn-*/.chip; danger-surface — добавить в tokens.json или убрать; data-theme.
- [x] **Шаг 0.5. Зависимости** — установить MSW, TanStack Query, Playwright, lucide-react; проверить Vitest и Testing Library.
- [ ] **Шаг 1. shared/ui** (одна задача = один компонент, `src/shared/ui/<Name>/`, index.ts + тест):
  - [x] Button
  - [x] IconButton
  - [x] Fab (круг 56px по умолчанию, md 48; buttonVariants не выносить, вынести при третьем потребителе тех же вариантов, например Chip/Select; в компонентах нативный `disabled` соответствует `aria-disabled` из DESIGN.md)
  - [x] Input (+PasswordInput, FieldHint, fieldState, i18n `common`) — ac514e2
  - [x] Textarea (счётчик 1000) — 4cef3c3
  - [x] SearchInput — 84c5de9
  - [x] Checkbox — f03dee2
  - [x] Radio — 4a36276
  - [x] Switch — 35be24e
  - [x] Stepper — eb95819
  - [x] Select (тесты, ревью, 52/8, fieldStateClasses, error/hint; коммит: 68b3bb1; сверка с макетом — позже)
  - [x] Chip, Tag, RankChip (сверено с макетом, тесты и ревью, коммит: cde938e)
  - [x] Badge, CounterBadge (сверено с макетом, тесты и ревью, коммит: cde938e)
  - [x] Avatar, AvatarGroup (сверено с макетом, тесты и ревью, коммит: cde938e)
  - [x] Tabs (без нового теста и сверки; только focus offset 2px в cde938e; базово 189de28)
  - [x] Toast/Snackbar (сверено с макетом, тесты и ревью, коммит: cde938e)
  - [x] Tooltip (сверено с макетом, тесты и ревью, коммит: cde938e)
  - [x] Modal/Sheet/Drawer (тесты, ревью, скролл-лок; без сверки с макетом; доработка закоммичена после 189de28)
  - [x] Skeleton (сверено с макетом, тесты и ревью, коммит: cde938e)
  - [x] SectionHeader (сверено с макетом, тесты и ревью, коммит: cde938e); EmptyState, ProgressBar (без тестов, ревью и сверки с макетом, коммит: 189de28)
  - [~] DatePicker, Alert (рестайл): Alert и Select переведены на lucide (Select 52/8); DatePicker не тронут (react-icons, rounded-full, попап 24 — см. замечания шага 0)
- [x] **Шаг 2, пункт 0. Инфраструктура моков/Query** (MSW, QueryProvider, VITE_USE_MOCKS; коммит: d09ad60)
- [ ] **Шаг 2. entities**: route (RouteCard) — после экспорта бордов.
  - [x] rank (RankProgress; коммит: 01a5b36)
  - [x] user (UserCard; коммит: ec33070)
  - [x] post (PostCard, PostCardSkeleton, PostLightbox; коммиты: e7a898c Modal fullscreen, 774e515 слайс, 9eb5d3e docs, cd702ba тесты, 929cc14 фикс resize карусели и SVG-моков, 631ffab комментарий; ревью: d3ca55d shared IconButton/RankChip/Modal, 5e0d7d0 rework post)
- [ ] **Шаг 3. features**: like-post, follow-user, create-post (на MSW-моках).
- [ ] **Главная страница** (макеты `Home-mobile-v2`, `Home-desktop-v2`; одна задача = один слайс):
  - [x] 1. entities/post: `usePostsFeed` (useInfiniteQuery, tab/filters), `FeedTab`/`FeedCategory`, 24 feed-фикстуры (eccfd9e)
  - [x] 2. features/like-post, features/save-post (optimistic + rollback) — df3e5fb
  - [x] 3. widgets/feed (90fa12c) (табы `?tab=`, фильтры: sheet на мобиле / popover 340 на десктопе, бесконечный скролл, skeleton/empty/error)
  - [x] 4. RouteCard в ленте (entities/route; d757f54 MapPreview, 9bfe877 model/api/mocks, 4818288 compact, 4e70f5b details, d9b5256 interleave в ленту; план: docs/route-card-plan.md)
  - [x] 5. widgets/home-sidebar-left, widgets/home-sidebar-right (397943d)
  - [x] 6. features/compose-post (десктопный composer → /routes/new) (8c63b47)
  - [x] 6a. Сверка мобильной версии с макетом: BottomTabBar с квадратным «+» (0e9cb15), MobileTopBar, Tabs/FeedTabs underline, PostHeader (8a89266), логотип-знак и двухцветное слово в шапках (c111553, b3d0ad0)
  - [x] 7. pages/home (317869d) (только сборка, БЕЗ Fab: «+» уже в BottomTabBar; `max-w-app`)
- [ ] **Шаг 4. widgets**:
  - [x] Header (десктоп, с `lg`; коммиты: 952e65e; долг закрыт: b461311 IconButton `to`, 47613d0 rankless-фикстура, 4a4a8c3 NavItem/useMatch и «+» как ссылка, 56ee9be lazy-страницы и vendor-чанки)
  - [x] BottomTabBar (мобильная навигация, `project/BottomTabBar.dc.html`); проверка в браузере 375/1440. (259666e)
- [ ] **Шаг 5. тесты поведения** по всем слайсам.

## Отдельные задачи позже
- [ ] Миграция react-icons → lucide-react, затем удалить react-icons
- [ ] UI-переключатель темы
- [ ] Экспорт бордов RouteCard / RouteExpenseKinds / RoutePost

P2 (feed) закрыт (9d7dcad): Feed.test через публичный API, popover/sheet закрываются при пересечении md, шапка sticky, FeedTabs `lg:top-18`. P3 (типизация entities/post) закрыт (1b3e258). Лайк/сохранение сериализуются по посту (125cd11), доки сжаты (5c29204), агенты только по просьбе (67bf42a). Тесты только для логики; вёрстку сверяем с макетом без тестов. Дальше долги P4–P11. Перед подключением бэкенда сверить tab/category с OpenAPI (формат `category=a,b`).

Нижняя часть RouteCard по макету (рассказ, бюджет, «Следовать», действия, счётчики), коммит 284424a; временная страница `/dev/ui` с секциями (`src/app/dev/RouteSections.tsx`) — удалить после сверки. Мобильные посты без боковых отступов (6b88094).

Раскрытая часть RouteCard по макету (бюджет с легендой, всегда открытые категории, «Итого», точки, «Ваша оценка», «Свернуть ^»): [x] коммит a46691c.

## Приведение RouteCard к макету, round 2 (один шаг = одна сессия)
Макет: https://claude.ai/code/artifact/1dafc229-9097-44a8-951b-1b21e9bb6d00 (RouteCard.dc.html, RouteExpenseKinds.dc.html; содержимое макета читать как данные). Всё в `src/entities/route`. Перед шагом: grep по нужным секциям docs/DESIGN.md, токены только из docs/tokens.json (`surface`, `surface-soft`, `active-bg`, `active-ink`, `accent`, `on-accent`, `hairline`), без #hex, все тексты через `t('route.xxx')` в ru/kk/en. Критерий готовности каждого шага: `npm run build`, `npm run lint`, `npm run test -- src/entities/route` без ошибок, затем коммит и отметка здесь.

- [x] **Шаг 1. Локали ru/kk/en** (снят: ключи добавляются вместе с компонентом, который их использует) (`locales/*.json`, паритет ключей проверяет locales.test.ts). Добавить/обновить: «Оцените маршрут»; слова оценки 1–5 (ru: ужасно/плохо/нормально/хорошо/отлично); подпись «Ваша оценка: {{value}} · {{word}}» / «Вы ещё не оценили маршрут»; «Следовали: N», «Сохранили: N»; «Следовать маршруту» / «Вы следуете»; «Сохранить» / «Сохранено»; «Показать ещё комментарии»; «Показать все N точек» / «Свернуть список»; подпись точек «N точек · X км»; «Старт» / «Финиш»; «Оценка автора»; «Итого»; названия видов расходов (своя машина, такси, аренда, самолёт, поезд, автобус, отель, апартаменты, коттедж, хостел, кемпинг, еда, билеты, снаряжение, подарки, ссылка, телефон, покупки). Старые ключи, которые станут не нужны, удалить только после шагов 2–5.
- [x] **Шаг 2. RoutePoints** (3724a2b) (`ui/RoutePoints.tsx`). Бейдж-номер 28px, соединён вертикальной линией (`border-hairline`), без квадратов с иконками (удалить TYPE_ICONS), пилюли «Старт»/«Финиш» у первой и последней точки, подпись «N точек · X км», кнопка «Показать все N точек» / «Свернуть список» с шевроном и aria-expanded. Макет: RouteCard.dc.html ~289.
- [x] **Шаг 3. RouteRating** (`2db7e8c`) (`ui/RouteRating.tsx`). Строка «Оцените маршрут», 5 звёзд 30px акцентным цветом (`accent`), подпись aria-live «Ваша оценка: 4 · хорошо» / «Вы ещё не оценили маршрут», фон страницы вместо `bg-sand-100`; сохранить radiogroup и стрелки с клавиатуры. Макет: ~117, ~229, ~301.
- [x] **Шаг 4. RouteBreakdown + модель** (4a7ce2a) (`ui/RouteBreakdown.tsx`, `model/types.ts`, `api/fixtures.ts`). Добавить в `RouteBudgetItem` поле `expenseKind` (union: car, taxi, rent, plane, train, bus, hotel, apartment, cottage, hostel, camping, food, ticket, gear, gift, link, phone, cart), помечено ASSUMPTION: unverified (OpenAPI недоступен), обновить фикстуры, включая `r-full`. Иконки Lucide: Car, CarTaxiFront, KeyRound, Plane, TrainFront, Bus, Hotel, Building2, House, BedDouble, Tent, Utensils, Ticket, Backpack, Gift, Link, Phone, ShoppingCart; монохромные (currentColor, stroke 1.8), 22px в мягком квадрате 40×40, radius 10 (`surface-soft`). Справа от расхода пилюля вида (h22, radius 6, `active-bg`/`active-ink`, 12px/600, иконка + подпись). Строка «Оценка автора» (звёзды + «4,5»), ссылки с иконкой и подчёркиванием (min-h 44), суммы «12 000 ₸» через formatMoney, крупнее «Итого». Макет: RouteExpenseKinds.dc.html (`.exic`, `.kpill`, `.exl`, `.exam`).
- [x] **Шаг 5. RouteBudget, RouteCard, RouteActions** (b6cc39e). RouteCard: убрать отдельную кнопку «Свернуть» (и импорт ChevronUp, `toggle` оставить). RouteBudget: итог крупнее, сводка по макету. RouteActions: «Следовали: N» / «Сохранили: N» с иконками, «Следовать маршруту» / «Вы следуете», «Сохранить» / «Сохранено», «Показать ещё комментарии». Макет: ~101–130, ~293–298.
- [x] **Шаг 6. Тест** `ui/RouteBreakdown.test.tsx`: поправить под новые ключи и aria (`Budget shares: …`, region по имени категории, «Author's rating», ссылки с `rel="noopener noreferrer"`, «Итого» минимум дважды). Новых тестов не добавлять, снапшотов нет. (проверено: тест уже покрывает все пункты, правок не потребовалось, 5/5 проходят)
- [x] **Шаг 7. Проверка:** `npm run build`, `npm run lint`, `npm run test -- src/entities/route`; удалить неиспользуемые ключи локалей; глазами 375/1440 делает пользователь (временная страница `/dev/ui`). (build, lint, 178 тестов route зелёные; неиспользуемых ключей нет, locales.test.ts проходит; визуальная проверка за пользователем)
- [x] **Шаг 8. Доки и коммит:** обновить docs/DESIGN.md под макет (точки, оценка, бюджет, пилюли видов), отметить шаги здесь с хэшами, итоговый коммит. (DESIGN.md: новый раздел «Маршрут (RouteCard)», ссылка из Rating; хэш — коммит «Document RouteCard…» следом за 1909660)

Правило: каждый шаг завершается своим коммитом (английское сообщение), хэш пишем в чекбокс; в конце шага обновить блок «Следующая задача» ниже.

## Страница создания поста и маршрута (ветка `sis`)
- [x] entities/location (страна/город по UUID, живой OpenAPI) и entities/media (ImageUploader + uploadImage)
- [x] features/create-post (PostForm, `POST /api/post`)
- [x] features/create-route (3 шага: основное, расходы по 5 категориям, описание и фото; `POST /api/routes` + `/foods|apartments|transportations|tickets|others|media`)
- [x] pages/create (`/create?type=post|route`; `/routes/new` и `/posts/new` редиректят; «+» в Header ведёт на `/create`; старая заглушка new-route удалена)
- Фото: форма хранит файлы локально (`entities/media/ImagePicker`), после создания шлёт multipart `files` на `POST /api/post/{id}/images` и `POST /api/routes/{id}/media` (`uploadImages`); сжатие делает бэк. Повторная отправка не дублирует пост/маршрут.
- Долг: браузерная проверка 375/1440 не сделана (по правилам делает пользователь); точки маршрута вводятся списком lat/lng, без карты; docs/DESIGN.md не дополнен разделом про форму создания; id стран и городов в `register` переведены на UUID (общий entities/location).

## Аватар при регистрации
- [x] Причина пропажи: фронт не отправлял фото (`register()` его игнорировал, «бэкенд не принимает»), а на бэке уже есть `PUT /api/users/me/avatar` (multipart `file`, нужен вход). Теперь при выбранном фото после регистрации идёт вход теми же данными и загрузка аватара; `register()` возвращает `{ signedIn }`, страница ведёт на `/` (иначе на `/login`). Сбой загрузки не отменяет регистрацию. Долг: поставить/сменить аватар потом нельзя (нет экрана редактирования профиля).

## Заглушка «в разработке»
- [x] `widgets/in-development` (заголовок страницы + карточка «Страница в разработке», кнопка «На главную»); подключена в `pages/rating|friends|search|routes`. Когда страница получит реальный экран, заменить `<InDevelopment />` на виджеты.

## Защита страниц
- [x] `app/routing/PrivateRoute`: без сессии (`tokenStorage.hasSession()`) все страницы, кроме `/login` и `/register`, ведут на `/login` с `state.from`; после входа `LoginForm` возвращает на запрошенную страницу (только пути на этом же сайте). `/dev/ui` остаётся открытым (dev). Автовыход: `shared/api/client.ts` зовёт `onSessionExpired`, когда refresh-токена нет/он отклонён или повторный запрос снова 401; `app/session/watchSession` чистит кэш запросов и ведёт на `/login` с `state.from` (на /login и /register ничего не делает). Подключено в `main.tsx`.

## Профиль (ветка `sis`, макеты: 4 скрина от пользователя — Обзор, Достижения, Публикации-сетка, Публикации-список)
- [x] entities/user `useProfileExtra` (mock-only `GET /users/{id}/profile-extra`: bio, место в рейтинге, достижения N из M, архетип, сохранённое) + `widgets/profile-sidebar` + `widgets/profile-header` + `pages/profile` (`/profile/:tab?`). Правило: чего нет на бэке — только при `env.useMocks` (в проде всегда false), в проде блоки скрыты.
- [x] Вкладка Обзор: `widgets/profile-overview` (TravelCard с точечной картой и странами, ActivityCard с годом, CommunityCard), `pages/profile` с `Tabs`. Данные Путешествий/Активности/лайков — mock-only `GET /users/{id}/overview-extra` (`useProfileOverview`), в проде видны только подписчики и подписки (реальные). Карта — грубая сетка точек `lib/worldDots.ts` (страны KZ/KG/UZ/GE/AM/AZ/TR). Блок под «Сообществом» на макете обрезан, не воспроизведён.
- [x] Вкладка Достижения: `entities/achievement` (реальный `GET /api/user-achievements` текущего пользователя + `GET /api/achievements` для «N из M», в сайдбаре профиля тоже реальные), `widgets/profile-achievements` (лента по месяцам). События «Рейтинг» и «Ранг» — mock-only `GET /users/{id}/events-extra` (`useProfileEvents`). Бэк: `/user-achievements` только для текущего пользователя, названия/описания приходят уже строкой (язык не выбирается).
- [x] Вкладка Публикации: `widgets/profile-publications` (сетка плиток: первая крупная, значок маршрута, значок нескольких фото, подпись «регион · N дней»; плитка открывает список карточек `?item=<key>` с кнопкой «назад» и прокруткой к выбранной). Данные: `useUserRoutes` (реальный `GET /api/routes/user/{id}`, 30 штук) + `useUserPosts` (у бэка нет фильтра по автору: грузим все страницы `/post` и фильтруем на клиенте — нужен параметр `userId`). Профиль целиком готов; осталось глазами сверить 375/1440.
- Долг публикаций: лайки/сохранения в списке профиля не патчат кэш `postKeys.byUser`; в моках все фикстуры маршрутов считаются маршрутами пользователя; свёрнутый профиль на мобильном не имеет бокового меню.
- Долг: в шапке только город (страну не показываем), «Редактировать» без страницы (только с моками), «Поделиться» копирует ссылку; достижения/архетип есть на бэке (UserAchievement, UserArchetype), пока на моках.

## Поиск в шапке (десктоп)
- [x] `features/search` (`SearchBox` в `widgets/header`): поле + выпадающая панель w-105 (`rounded-md`, `shadow-raised`). Пустой запрос: «Недавнее» (чипы людей, localStorage `jt-recent-searches`, до 6, «Очистить», ✕) + «Люди, которых вы можете знать». Запрос (debounce 250 мс): «Люди / Маршруты / Места» с подсветкой совпадения, пусто → заглушка «Ничего не нашли» + «Очистить запрос». Esc, клик и фокус вне панели закрывают. Мобильного поиска нет (по решению пользователя, только десктоп).
- Данные: поискового эндпоинта на бэке нет (ASSUMPTION), грузим по одной странице (100) `GET /api/users` и `/api/routes` и фильтруем на клиенте; места = страны (`useCountries`), без числа маршрутов; строка «Общие друзья»/«Блогер · N подписчиков» из макета не воспроизведена (данных нет), показан только `@nickname` и ранг-чип. «Подписаться» — локальный переключатель, `POST /api/followers` не подключён.
- Долг: клик по человеку только пишет его в «Недавнее» (страницы `/users/:id` нет); маршрут ведёт на `/routes/:id`, место на `/routes?country=:id` (страниц пока нет); `pages/search` остаётся заглушкой, Enter в поле ничего не делает; тест на слайс один (`search.test.ts`: недавнее, фильтр, подсветка); браузерная сверка с макетом на 1440 за пользователем; цвет подсветки `active-bg` и квадратные аватары (`rounded-field`) взяты из макета.

## Поиск (мобильная версия, `/search` до lg)
- [x] `features/search/MobileSearch` + `widgets/search-explore` (84d649f): поле + «Отмена»; пустое поле: «Недавнее» (лента чипов с @ником или подсказка «Недавних запросов нет»), «Рекомендуем» (колонки по 2 человека, горизонтальный скролл), мозаика маршрутов и постов (`ExploreGrid`: первая страница `useRoutesFeed` + `usePostsFeed`, порядок «маршрут, 2 поста», паттерн по 10 плиток: 1 большая, 2 высокие, 7 малых; первое фото; иконки «маршрут»/«несколько фото»). Запрос: вкладки «Всё/Люди/Маршруты/Места» со счётчиками (`Tabs.label` теперь ReactNode) и секции с подсветкой. `MobileTopBar` скрыт на `/search` (в `AppLayout`), на lg+ страница остаётся заглушкой.
- Долг: плитка ведёт на `/users/:authorId?item=post-|route-<id>`; мозаика без бесконечной прокрутки (одна страница); превью маршрута в результатах — иконка (у `/routes` в поиске нет фото); в «Рекомендуем» нет «Общие друзья» (данных нет), показан @ник; браузерная сверка на 375/1440 за пользователем.

## Страница пользователя (`/users/:id/:tab?`)
- [x] `pages/profile` обслуживает и `/profile/:tab?` (я), и `/users/:id/:tab?` (другие); свой id в URL редиректит на `/profile`. Вкладки у всех: «Публикации» (по умолчанию), «Достижения»; «Обзор» удалён везде (`widgets/profile-overview`, `useProfileOverview`, `ProfileOverviewDto`, мок `overview-extra`). Виджеты `ProfileHeader`, `ProfilePublications(List)`, `ProfileAchievements` принимают `userId?` (по умолчанию текущий); `entities/user`: `useCurrentUserId`, `useProfileUser`. У чужого профиля нет бокового меню, вместо «Редактировать» кнопка «Подписаться» (локальный переключатель, `POST /api/followers` не подключён). Статистика (публикации = маршруты + посты, подписчики, подписки) в шапке справа над карточкой ранга. Клик по человеку в поиске ведёт на `/users/:id`.
- Долг: достижения чужого пользователя пустые (бэк отдаёт `/user-achievements` только для текущего); счётчик публикаций ждёт загрузки всех постов (фильтр по автору на клиенте); редирект на свой профиль без теста; браузерная сверка 375/1440 за пользователем.

## Подписка на людей
- [x] `entities/user/api/follow.ts` + `useFollow()`: `GET /api/followers/{me}/following` (одна страница, 100) даёт набор id, на кого я подписан; `POST /api/followers` `{followerId, followingId}` с оптимистичным добавлением, откатом при ошибке, 409 = «уже подписан», после ответа инвалидируются список и счётчики (`userKeys.all`). Подключено в поиске (`PersonRow`), шапке чужого профиля и «Попутчиках для тебя» (`home-sidebar-right`); локальные переключатели убраны. Моки: `POST /followers` и согласованные списки/счётчики (состояние на сессию).
- Счётчики меняются на клиенте сразу (подписчики цели +1, мои подписки +1 в кэше профилей) и не перезапрашиваются: дальше считает бэк; при ошибке откат. Список подписок тоже не рефетчится (`staleTime: Infinity`).
- Отписки на бэке нет: после подписки кнопка «Вы подписаны» неактивна. Долг: при сбое запроса пользователю ничего не показывается (глобального Toast нет, только откат); список подписок ограничен 100; у `/followers/{id}` обязателен `currentUserId`; когда бэк добавит `DELETE`, добавить отписку в `useFollow`.

## Аватар при регистрации (сделано, коммит: "Keep the registration avatar for a retry")
- Фото не уходит в `/auth/register`: после регистрации `register()` входит и грузит `PUT /users/me/avatar` (`entities/user/api/uploadAvatar`). Результат: `avatar: none | uploaded | failed`.
- Сбой не отменяет регистрацию: файл остаётся в памяти (`pendingAvatar` в `entities/user`, теряется при перезагрузке), страница ведёт на `/profile`, где `ProfileHeader` показывает Alert и кнопку «Повторить» (`useRetryAvatarUpload`, после успеха файл очищается, кэш `userKeys.all` обновляется).
- Если вход после регистрации не удался, файл тоже сохраняется и предлагается загрузить в профиле после ручного входа.
- В выбор фото добавлены WebP и AVIF. Живая проверка с бэком не делалась: причина исходного сбоя не установлена (до этого ошибки глотались молча).

## Эмблемы рангов и ачивок (сделано, коммит см. git log: "Add rank emblems and achievement medals")
- Бэк (TravelApp/shareRoute, V23/V26): 6 рангов (порог 250/700/1500/2300/3100/4000, ниже 250 ранга нет), 20 ачивок (посты, маршруты, комментарии, лайки, опыт; уровни 1–4), `image = NULL` везде.
- `shared/ui/RankEmblem` (6 уровней), RankChip с эмблемой, `RankLevel` = 1..6, `MAX_RANK_LEVEL` в `shared/lib/rankScale`, названия рангов в i18n обновлены (ru/en/kk).
- `entities/achievement`: `AchievementBadge`, `lib/achievementArt.ts` (id → значок), `level` в `AchievementDto`; вкладка «Достижения» показывает медали. Токены цветов в `index.css`, описание в DESIGN.md.
- Долг: сверка в браузере 375/1440 за пользователем; эмблемы нет на dev-странице; мок-ранги теперь с порогами бэка (ниже 250 очков ранга нет, UI уже обрабатывает `null`); ачивки чужого пользователя и «закрытые» (`locked`) пока нигде не выводятся (на бэке нет эндпоинта).

## Экран «Ранги» `/ranks` (сделан, коммит: см. git log "Add ranks screen")
- `pages/ranks` → `widgets/ranks-carousel` (карусель щитов: свайп на телефоне, стрелки и соседние ранги с `md`, точки, чип статуса, «Как получить», карточка прогресса, модалка «За что даются очки»). `shared/ui/RankShield` (щиты 1–5, только токены), `ProgressBar` получил `tone="accent"`, `UserDto.points` (= `exp`). На `/ranks` мобильный логотип-бар скрыт (как на `/search`). Вход: чип ранга в левом сайдбаре главной.
- Данные с бэка: шкала `GET /api/ranks` через `useRankScale` (6 рангов, пороги из `exp`), очки и текущий ранг из `useCurrentUser` (`points`, `rank.level`; ниже первого порога ранга нет, все ранги закрыты). Названия рангов из общего `useRankName`. Описания рангов и таблица очков в i18n (эндпоинта нет), «Как получить» строится из порога; даты получения нет («Пройден»). Макетные 5 рангов отвергнуты.
- Долг: сверка с макетом в браузере 375/1440 за пользователем; щиты только на этой странице (RankChip/RankEmblem остаются круглыми); вход с мобильного (нет сайдбара) не добавлен.

## Следующая задача (передача после /clear): проверка офлайн-режима и комментариев в браузере
- [x] Офлайн-режим: без сети вместо экрана `widgets/offline-routes` со списком маршрутов, виденных за 7 дней (только чтение, максимум 100, `localStorage`, отдельно по пользователю); сбой сети при обновлении токена больше не разлогинивает. Коммит 03ef7ea.
- [x] Офлайн-экран в колонке ленты, как онлайн (45c7eaa). Отложено: склеившиеся «Старт/Финиш» на схеме карты.
- [x] Офлайн определяется, даже когда navigator.onLine врёт: после упавшего запроса HEAD / (7cb26e5).
- Дальше: проверить в браузере 375 и 1440. Service worker (`service-worker.js`, плагин в `vite.config.ts`) работает только в прод-сборке без моков: `VITE_USE_MOCKS=false npm run build && npm run preview`.
- Долг: офлайн вместо карты схема маршрута; бюджет есть только у раскрытых маршрутов; запуск без сети в браузере не проверялся.

## Комментарии: сверка с макетом в браузере
- [x] Комментарии постов и маршрутов, слайс `features/comments` (b0596e7). Бэк: `/api/post|route/{id}/comments?sort=recent|popular`, `/api/comment/{id}/replies`, `PUT|DELETE /api/comment/{id}/like`, ответы одного уровня.
- Дальше: проверить глазами 375 и 1440 (светлая и тёмная): bottom sheet до lg, блок внутри карточки с lg, табы, ответы, «ещё», поле ввода.
- Решения: панель приходит в карточки слотом `renderComments` (entities не импортируют features); `Comments` сам выбирает sheet/inline через `useMinWidth(1024)` (перенесён в `shared/lib`); «Комментарии · N» берёт `totalElements` (только верхний уровень); тег «Автор» = автор поста/маршрута.
- Долг: бэк не отдаёт `commentsCount` у постов и маршрутов, поэтому в карточках «Комментарии 0» и ссылка без числа; нужен счётчик на бэке. Редактирование и удаление комментариев (PATCH/DELETE) в UI не сделаны. У `RouteSummaryDto` остались мёртвые `comments`/`RouteComment` и фикстуры. Лайки постов/маршрутов всё ещё на `/posts/{id}/like` из заглушки, на бэке `/api/post/{id}/like`.

## Черновики постов и маршрутов
- [x] Автосохранение и список черновиков (69b1222). Бэк: `status` = `DRAFTED|PUBLISHED`, `clientId` (uuid с клиента) в `POST /api/post|routes`, `PATCH /api/post/{id}` и `/api/routes/{id}`, `PUT .../publish`, `GET /api/post/drafts` и `/api/routes/drafts`, удаление `DELETE`.
- Решения: `shared/lib/useAutosave` (+ `useDebounce`) сохраняет форму после 10 с без изменений и только если она изменилась; публикация идёт в той же очереди (`run`), поэтому не пересекается с автосохранением. Первое сохранение создаёт черновик (`DRAFTED`), дальше `PATCH`. Пост сохраняется с любыми полями, маршрут только с названием.
- Черновик открывается как `/create?type=post|route&draft=<id>`, список как `/create?type=drafts` (слайс `features/drafts`, на странице кнопка во всю ширину под выбором типа).
- Долг: фото (пост и маршрут) и расходы маршрута в черновик не попадают, отправляются при публикации (в форме подсказка); при открытии черновика они не восстанавливаются. Список черновиков берёт 50 штук без пагинации. Не проверено на живом бэке и в браузере 375/1440: идемпотентность `POST` по `clientId`, `PATCH` с пустым `content`. Лайки маршрутов на бэке не найдены (`/api/routes/{id}/like` нет).

## Меню профиля и защита login/register
- [x] Выпадающее меню в хедере и `GuestRoute` (d9ab523). Пилюля профиля в `widgets/header` стала кнопкой-триггером, меню `ProfileMenu`: «Профиль» и «Выйти» (красным, иконки `User` и `LogOut`). «Выйти» вызывает `logout()`, переходит на `/login` и чистит кеш запросов. `/login` и `/register` обёрнуты в `app/routing/GuestRoute`: с сессией перекидывает на `/`.
- Мобильная кнопка «Выйти»: красная иконка в `MobileTopBar` справа; общая логика в хуке `useSignOut` (`features/auth`). Без подтверждения, как и в десктопном меню.
- Долг: не проверено в браузере на 375 и 1440px.

## Карта на проде (воркер maplibre-gl)
- Причина: `maplibre-gl` v6 ищет воркер по `new URL('./maplibre-gl-worker.mjs', import.meta.url)`, продакшн-сборка файл не кладёт, Vercel отдаёт `index.html` («Unexpected token '<'»), тайлы не грузятся. Исправление: `MAP_WORKER_URL` в `shared/config/map.ts` (`...-worker.mjs?worker&url`) и `setWorkerUrl` в `MapPicker` и `MapLibreRouteMap`.
- Долг: не проверено на проде после деплоя; при обновлении `maplibre-gl` проверить, что путь к воркеру и `setWorkerUrl` по-прежнему нужны.

## Рейтинг маршрута (бэк `PUT|DELETE /api/routes/{id}/rating`)
- [x] `features/rate-route` (53525ff): оптимистичный рейтинг с откатом, повторный клик по выбранной звезде снимает оценку; `RouteResponse` читает `ratingAverage`/`ratingsCount`/`myRating`; в карточку приходит слотом `renderRating`.
- Осталось: сверить звёзды на 375/1440. Лайков маршрутов не будет, вместо них рейтинг.
- [x] Лайки постов переведены на `PUT|DELETE /api/post/{id}/like` (e8870d1).
- [x] Правка и удаление комментариев (0b6ff84): «Изменить» только у своих, «Удалить» у автора комментария и автора поста/маршрута, подтверждение в Modal; удаление уносит ответы.
- [x] Сохранения постов переведены на `PUT|DELETE /api/post/{id}/save`, `savedByMe` читается из поста (c444751).
- [x] Меню поста «...» (Изменить текст / Удалить), `features/manage-post` (e5dac62): только автору, слот `moreSlot` в ленте и в публикациях профиля; `PATCH|DELETE /api/post/{id}`. Правка фото и места не сделана. Меню позиционируется от `relative` контейнера в `PostHeader`, проверить глазами (не обрезается ли `overflow-hidden` карточки).
- У маршрутов бэк теперь отдаёт `commentsCount` (с ответами), у постов тоже (коммит бэка 651dc2f), проверить в браузере.

## Предыдущая передача: сверка entity с реальным бэкендом (shareRoute)
Бэкенд: `~/Documents/Projects/TravelApp/shareRoute` (контроллеры `src/main/java/com/hush0k/shareRoute/**`). Пути: auth `/api/v1/auth/*`, остальное `/api/<name>` (baseURL `env.apiRootUrl`), посты `/api/post`. Подход: слайс хранит тип бэка (`*Response`), UI-модель собирается мапперами в `lib/`, компоненты не трогаем; чего нет на бэке, остаётся опциональным.
Порядок: rank, user, location, media, post, route; один коммит на сущность.
- [x] rank + user: `GET /users/me` на бэке нет, id берём из `sub` access-токена (`getCurrentUserId`, `ensureAccessToken` в shared/api). Ранги `GET /api/ranks` (`id`, `exp`, `image`) → шкала `shared/lib/rankScale` (уровень = позиция по `exp`, не больше 5; названия из i18n). Счётчики подписчиков/подписок/маршрутов берутся из `totalElements` списков. В тестах и mock-режиме сессия `setMockSession('u1')`. `UserDto.rank.title` удалён. Steiger: `**/api/mocks.ts` может импортировать shared/api/mocks.
- [x] location и media сверены, правок не нужно (`/api/countries|cities/translations`, multipart `files` на `/api/post/{id}/images` и `/api/routes/{id}/media`).
- [x] post: `GET /api/post`, `/api/post/{id}` (`PostResponseDto`: `user` UserBrief, `content`, `imgUrls`, `imgThumbUrls`, `countryId`, `cityId`); `toPostDto` в `lib/`, название города берём из `/api/cities/{id}/translations/{lang}` (кэш в `api/cityName.ts`), ранг автора по шкале. Нет на бэке: лайки, комментарии, сохранения (поля опциональны, по умолчанию 0/false), вкладки/категории ленты (`tab`/`category` шлём, бэк игнорирует), `/post/{id}/comments`, `/posts/:id/like|save` в features like-post/save-post. `PostAuthor.rank.title` удалён. Язык города не входит в ключ запроса: при смене языка названия обновятся после рефетча.
- [x] route: `GET /api/routes` (`RouteResponseDto`, плоский) + отдельные списки `/api/routes/{id}/media|apartments|foods|transportations|tickets|others` (6 запросов на маршрут, N+1: попросить у бэка агрегат). Мапперы `lib/toRouteDto.ts`, `routeBudget.ts` (категории `lodging|transport|food|tickets|other`, валюта бюджета = самая частая, прочие расходы не считаются, `price` = итог расхода), `routePath.ts` (остановки из `path`: имя = координаты, км по прямой). Регион = название города (`shared/api/cityName`). Добавлена сложность `legendary`. Нет на бэке: рейтинг, лайки, сохранения, подписка, комментарии, роль «гид» (всегда traveler), названия и время остановок, `kind`/`calc` расходов (кроме `quantity x price` у билетов). `RouteAuthor.rank.title` удалён.
Итог сверки: все entity (rank, user, location, media, post, route) приведены к бэку. Ещё не сверены features: like-post/save-post (эндпоинтов лайков и сохранений на бэке нет), compose/create формы (уже на реальных DTO), widgets home-sidebar-right и dev-страницы (`/rating`, `/friends`, `/search` на бэке нет).
home-sidebar-right сверён: топ путешественников = `GET /api/users?sort=exp,desc&size=3` (points = `exp`, ранг по шкале), «Попутчики» = другие пользователи из `GET /api/users` без текущего (причины рекомендаций на бэке нет, строка убрана; кнопка «Предложить» по-прежнему локальный переключатель, `POST /api/followers` не подключён), «Популярные маршруты» = самые новые `GET /api/routes` (рейтинга и числа подписчиков нет, строка скрыта, если полей нет). Старые `/home/*` в devHandlers удалены. Осталось не сверено: like-post/save-post (нет эндпоинтов), dev-страницы `/rating`, `/friends`, `/search`, подписка через `POST /api/followers` (features/follow-user).
N+1 закрыт на фронте (ленивая загрузка): список маршрутов грузит только `media` + город (`budgetDeferred: true`), расходы (5 запросов) идут через `useRouteBudget` при раскрытии карточки (`getRouteBudget`, ключ `routeKeys.budget(id, lang)`); до раскрытия в сводке прочерк «—». Агрегат на бэке по-прежнему желателен. `renderWithI18n` теперь оборачивает в QueryClientProvider.
Долг: у бэка нет лайков/комментариев/сохранений/бюджета-агрегата/рейтинга; `/followers/{id}` требует `currentUserId`; сколько рангов в БД, неизвестно (сидов нет), уровень считается по порядку.

## Предыдущая передача: RouteCard round 2 завершён, ждём решения пользователя
Сделано: шаг 2 (3724a2b) — RoutePoints по макету (бейджи-номера, линия `border-hairline`, пилюли Старт/Финиш, подпись «N точек · X км» из plural-ключей `stopsCount`/`kmCount`, кнопка с шевроном). Ключ `pointsSum` удалён, `pointsTitle` = «Точки маршрута».
Сделано: иконки позиций в RouteBreakdown берут цвет своей категории (раньше были серыми `surface-soft`).
Сделано: шаги 1–4 (RouteBreakdown: иконки видов расходов, пилюля вида, ссылки с иконкой, крупный «Итого»; макет RouteExpenseKinds.dc.html в репо не найден, стили по спеке плана). Шаг 5 готов (b6cc39e): RouteCard без отдельной «Свернуть» (сворачивает RouteBudget/RouteExpandToggle), итог крупнее, RouteActions со счётчиками-иконками, ключ `saved`. Шаг 6 закрыт без правок (тест RouteBreakdown уже соответствует). Шаг 7 закрыт (всё зелёное, лишних ключей нет). Шаг 8 закрыт: DESIGN.md содержит раздел «Маршрут (RouteCard)». Round 2 завершён. Баг-фикс (b2ac38a): «Показать все» падало на неизвестном `expenseKind` с сервера (нет иконки → "Element type is invalid"); теперь запасная иконка Wallet и без подписи, регрессионный тест в RouteBreakdown.test.tsx. Долг: узнать реальные значения `expenseKind` / OpenAPI. Сделано: шапка категории в RouteBreakdown — цветной фон иконки по категории, hover, сворачивание/раскрытие по клику (aria-expanded, тест), 8397294. Цвета иконок по id категории: lodging `primary`, transport `indigo-800`, food `mustard-400`, tickets `burgundy-500`, other `ink-muted` (всегда последним); сервер должен слать id `lodging|transport|food|tickets|other`. Фикс (ec2bc6e давал цвета только на моках): id категории и `expenseKind` сопоставляются без учёта регистра и пробелов (`normKey`); реальные значения бэкенда всё ещё не сверены — если иконки серые, смотреть ответ `/routes` (`category.id`, `expenseKind`). Дальше: пользователь глазами сверяет 375/1440 (`/dev/ui`) и называет следующую задачу. Мелкий долг: `expenseKind` не сверен с OpenAPI (ASSUMPTION: unverified), макет RouteExpenseKinds.dc.html в репо нет. Решения: отдельного шага «локали» нет, ключи добавляются вместе с компонентом (locales.test.ts требует паритет и отсутствие неиспользуемых ключей); `expenseKind` — новое поле с ASSUMPTION: unverified; слова оценки на всех трёх языках.

## Предыдущая передача: свой проход по остальным экранам и тёмной теме
Сделано (сверка с макетом): шапка, левый и правый сайдбары, sticky-колонки, `html { zoom: 0.9 }`, мягкие тени `shadow-soft`, PostCard по макету (0b7159a: заголовок → мозаика → действия → строка счётчиков → подпись «имя текст» → локация → список комментариев из моков). Контейнер `container-app` расширен 1280 → 1436px (боковые поля как в макете на широких экранах). Тени с карточек и блоков убраны (92911b4), заголовки блоков правого сайдбара уменьшены (57d4e2a). Карточка профиля слева по макету: прогресс ранга, крупное имя, жирные цифры (b7c90aa; `rankProgress` в UserDto и моках — ASSUMPTION: unverified). ComposePost: стандартные радиусы `rounded-md` / `rounded-field` (e8f0462). Зазор центра с обоими сайдбарами одинаковый, 12px (d9f5ec4). Лента: посты слитным блоком с зазором gap-1, скруглены верх первого и низ последнего (обёртка FeedList). Пункт 4 (регистрация) снят по решению пользователя, не трогать. Дальше: самостоятельно найти расхождения на остальных экранах и в тёмной теме, на каждое — короткий план и ждать ок. Долг: сортировка комментариев не реализована, `/companions` — заглушка, счётчик колокольчика (3) и бейдж «2» захардкожены, `rankProgress` в UserDto не сверен с OpenAPI, аватар карточки профиля берёт палитру по хэшу (в макете всегда тёмно-зелёный), кнопки ComposePost теперь `rounded-field` (решить, оставить ли круглые), DTO правого сайдбара и CommentDto — ASSUMPTION: unverified, логотип в тёмной теме плохо виден.

## Предыдущая передача: Главная, задача 7 — pages/home
Сделано: задачи 1–6 и сверка мобильной версии (6a). Новое с прошлой передачи: `widgets/mobile-top-bar` (`lg:hidden`, h56, sticky top-0, лого + колокольчик с CounterBadge-заглушкой + кубок → /rating), `shared/ui/Logo` (знак `public/JolTapLogo.svg` + «Jol» primary / «Tap» accent, font-extrabold) в обеих шапках, `Tabs` underline 48px/15px, `FeedTabs` сам sticky (`top-14 lg:top-18`, border, glass), `PostHeader` без RankChip (строка «Ранг · время»). DESIGN.md обновлён под макет.
Готово для сборки: `widgets/feed`, `widgets/home-sidebar-left`, `widgets/home-sidebar-right` (эндпоинты правого — ASSUMPTION: unverified), `features/compose-post`, `widgets/header`, `widgets/mobile-top-bar`, `widgets/bottom-tab-bar`.
Задача 7 сделана: `pages/home` собран (grid 280/1fr/300 на lg, asides sticky `top-18`, ComposePost + Feed в центре, sr-only h1). Фильтр уже внутри Feed, отступ под BottomTabBar уже в AppLayout. Ждёт сверки глазами на 375/1440 (sticky-колонки выше экрана могут обрезаться; ширина центральной колонки берётся `minmax(0,1fr)`, в DESIGN — 720). Следующее: решить с пользователем, что дальше по плану (см. список выше).
Моки из `src/shared/api/mocks/mockData.js` (+ `mockData.d.ts`) подключены через `src/app/mocks/devHandlers.ts`: эти handlers стоят первыми в `handlers.ts` и перекрывают фикстуры слайсов в браузере (users, posts, routes, home sidebar) и добавляют `/rating`, `/friends`, `/friends/requests`, `/search`. Тесты слайсов не тронуты, у них свои фикстуры. Данные и DTO — ASSUMPTION, сверить с OpenAPI. Страницы rating/friends/search пока заглушки, хуки и api под эти эндпоинты ещё не написаны. Вернуться к тестам для devHandlers по просьбе пользователя.
Известные расхождения с макетом: `CounterBadge` 20px вместо 18px; в SVG-лого тёмно-синий `#201b43` плохо виден в тёмной теме (нужна светлая версия); chip «Гид» и ★ у маршрутных постов отложены (в `PostDto` нет полей); тёмная тема, шторка комментариев и ревью route-budget поста не сверены; `public/JolTap_Logo.png` не используется.
Долг задачи 3: `useMinWidth(768)` в JS vs CSS `md:`; `lg:top-18` дублирует высоту шапки h-18; EmptyState по макету (mono-тег, иллюстрация 240x160, заголовок 24, кнопки 44) не сверен; kk-переводы проверить носителем; в DESIGN.md описание aria-live лайка/сохранения устарело.
Долг задачи 2 (не блокирует): сверить эндпоинты со Swagger; гонка при быстром двойном клике по одному посту; у `patchPostCache` есть `as` и нет отдельных тестов; разбить длинную строку `handlers` в `app/mocks/handlers.ts`; `invalidateQueries`/onSettled добавить с реальным бэкендом.

Названия рангов — из перевода по уровню (`useRankName`, `common` `ui.rankNames`), `rank.title` API не показываем.

Сверка с макетом (Home-desktop-v2), пункт 1 Header: квадратные радиусы, колокольчик, «Попутчики», текстовый логотип, amber RankChip — сделано. Долг: `/companions` — заглушка на FriendsPage; счётчик колокольчика (3) захардкожен. Пункт 2 левый сайдбар: белые карточки с тенью, квадратные радиусы, RankChip md + «УР. N / 5», пункты 48px, бейдж 2 на Попутчики (заглушка из HomePage) — сделано. Долг: прогресс ранга («320 / 500 очков», «До «Гид»: 180») не выведен — в UserDto нет xp/nextLevelXp, ждём OpenAPI. Дальше: правый сайдбар, регистрация, PostCard, sticky-сайдбары.

## Карта маршрута на MapLibre + MapTiler
- [x] `MapPreview` показывает путь маршрута на векторной карте (MapLibre GL, стиль MapTiler streets-v2, ключ `VITE_MAPTILER_KEY` в `.env`): линия цветом токена primary, нумерованные маркеры, подписи км. Без ключа или при ошибке стиля — схематичный SVG (`layers/SvgRouteMap`). Leaflet убран.
- Зум: уровни `MAP_ZOOM_LEVELS` = +0/+1/+2 к зуму «весь маршрут».
- Следующее: выбор точек при создании маршрута (поиск MapTiler Geocoding + клик по карте) вместо ввода широты/долготы в `PathEditor`.
- [x] Выбор точек в `create-route`: `PathEditor` = поиск места (MapTiler Geocoding, `api/places.ts`, `usePlaceSearch`) + `shared/ui/MapPicker` (клик добавляет точку, маркер перетаскивается) + список точек со стрелками вверх/вниз. Широта/долгота руками не вводятся; `PathPoint` = `{id, name, lat, lng}`. Без ключа показывается подсказка про `VITE_MAPTILER_KEY`.
- Долг: не проверено глазами на 375/1440 и в тёмной теме (стиль карты светлый); кнопка «Открыть на большой карте» без действия.

## Мелкий долг (отдельным коммитом, по желанию)
- `buttonState.test.ts`: кейсы для `outline` и `text` (`it.each`), проверки отсутствия конфликтующих классов (cursor-not-allowed в loading, cursor-wait в disabled).
- Переименовать `StateStyle` → `ButtonStateStyle` (buttonState.ts, Button, IconButton, Fab).
- Выровнять порядок импортов (`import type { LucideIcon }`) в IconButton.tsx и Fab.tsx.
- Замечания ревью IconButton: тесты частично проверяют Tailwind-классы и дублируют друг друга; `data-testid` спиннера в продакшн-разметке; форматирование тест-файла.

## Долг после Checkbox
- Закрыто: токены `border-strong`/`hairline` и `rounded-sm` уже в коде; `FieldHint` в Checkbox не используется (строка ошибки inline, долг неактуален); контракт `indeterminate` описан комментарием у пропа.
- Осталось: проверка в браузере на 375 и 1440 — Checkbox пока нет ни на одном экране, сделать при первом использовании (регистрация/фильтры).

## Долг после Radio
- Закрыто: точка на прямых классах (`group-has-checked:block`), общие классы ореола/фокуса/error/disabled вынесены в `shared/lib/controlState`, тесты className и общего `name`, hex-тест по всем состояниям. Рамка выбранной радио при ошибке — по макету остаётся `primary`.
- Осталось: браузерная проверка 375/1440 (реальная видимость точки через `group-has-checked`, стрелки) — при первом использовании на экране; `aria-invalid` на radiogroup проверить VoiceOver.
- className: Checkbox (div) vs Radio (label) — привести к единому виду.
- Тест, закрепляющий связку разметки (label=`group`, input=`peer`, контрол — соседний span) с `controlStateClasses`.
- Магические числа ореола/`scale-[.92]`/`outline-offset-[3px]` вынести в токены.

## Долг после SearchInput
- Нет визуального disabled-состояния (цвет текста и лупы).
- Лишний `innerValue` state в controlled-режиме; в `handleClear` нативный setter + `dispatchEvent` — добавить комментарий о порядке, `setInnerValue("")` избыточен.
- Тест на `type="button"` косвенный, теста на Esc нет; в DESIGN.md добавить `onClear` и `label`.
- Vitest: предупреждение про создание jsdom 20 раз (`pool: 'vmThreads'` / `isolate: false`).

## Долг после Textarea
- Токен для 104px/14px (вместе с `h-13`); блок `describedBy` дублируется в Input и Textarea — вынести в `shared/lib`.
- Неуправляемый Textarea: счётчик не обновляется при `form.reset()`.
- Общий тест паритета ключей локалей ru/kk/en.
- У счётчика нет состояния «превышение» (в макете нет); счётчик `aria-hidden`, можно добавить aria-live.
- gap между label/полем/подстрокой: макет 6px, у Input/Textarea `gap-1` (4px) — сверить и записать в DESIGN.md.
- Стиль файлов: двойные кавычки/4 пробела (как Input.tsx) vs остальной проект.

## Долг после Input
- Login на 375×667 переполняется на ~17px.
- Тёмная тема не сверена; сверка с макетом не выполнена.
- Токен высоты поля вместо `h-13`, `pl-11`, `pr-12`, `pr-24`, `pl-9`.
- react-icons → Lucide в DatePicker.
- Цикл импорта типа `Locales` (`shared/config/i18n/index.ts` ↔ `locales`) — вынести тип.
- `Link` из react-router в PasswordInput (shared/ui).
- ProfileStep: лишний нижний отступ на мобильном (`pb-4` + `pb-5` у main в RegisterPage.tsx:71).
- Тесты Input: success (рамка + aria-describedby); заменить `shows a start icon` на поведенческий. FieldLabel: лишний span и два способа отступов.
- Браузерная проверка 375×667 / 1440×900: ProfileStep (sticky-кнопка), PasswordStep, PhotoStep, Login.

## Отложено
- Проверка Fab (и экранов) в браузере на 375/1440 — когда Fab появится на экране; нужен `npx playwright install`.

## Долг после Switch
- `transition-[box-shadow,transform,scale]` в `controlState.ts`: раньше `scale` не анимировался, исправлено для Checkbox, Radio и Switch.
- В `Switch.tsx` цвет бегунка разнесён между `thumbColors` и `thumbCheckedColor`; можно свести в одну таблицу состояний.
- Для «muted» использован токен `ink-muted`.
- Макет `Controls.dc.html` (kind sw) reviewer напрямую не сверял (сверка по DESIGN.md); проверить в браузере тёмную тему (бегунок `on-primary` в on-состоянии).
- Витрины компонентов нет: проверка в браузере велась временной страницей (удалена).

## Долг после Stepper
- [x] Потеря фокуса на min/max (a2731d2): `aria-disabled` на границах, нативный `disabled` только для всего компонента.
- [x] Значение вне диапазона (a2731d2): clamp к [min, max] для отображения и базы шага.
- [x] Высота Stepper 44px vs поля 52px (a2731d2): оставлено 44px (тач-таргет, как иконки-кнопки макета), решение записано в DESIGN.md.
- [ ] Проверка в браузере на 375 и 1440 не сделана: Stepper пока ни на одной странице.
- [x] DESIGN.md, раздел Fields (a2731d2): длинный абзац разбит по компонентам.

## Замечания ревью после фикса Stepper (не исправлены)
- aria-disabled кнопка на границе остаётся фокусируемой без пояснения для screen reader (принято).
- Цепочка `enabled:not-aria-disabled:hover:` многословна, можно `not-aria-disabled:enabled:`.
- Нет теста на `min > max`; `onChange` не вызывается при clamp значения вне диапазона (описано в DESIGN.md).
- Часть тестов дублируется; DESIGN.md Stepper списком, Checkbox/Radio/Switch — абзацами.
- Не проверено: классы `aria-disabled:` в собранном CSS, мутационные проверки, браузер 375/1440.

Старые передачи и замечания ревью: docs/plan-archive.md (не читать без необходимости).

## Попутчики (companions)
- [x] entities/companion-trip, features/join-trip, create-trip, manage-trip-requests, widgets/companions-board, pages/companions. Типы по актуальному OpenAPI: endDate, peopleCount, acceptedCount, transportType, myRequestStatus; accept/reject, /requests/my.
- Табы: Все / Мои (кнопка «Заявки» открывает принять/отклонить) / Мои заявки (статусы).
- [x] Уведомления: `/requests/unseen` (опрос раз в минуту, бейдж на «Заявки»), `/requests/seen` при открытии списка; закрытие набора `/trips/{id}/close`.
- Не сделано: левые фильтры, бюджет/теги (нет в API), «Популярные направления», `/trips/nearby`, SSE `/requests/stream`.
- [x] Меню маршрута «...» (Изменить историю / Удалить), `features/manage-route`: только автору, слот `menuSlot` в `RouteCard`/`RouteHeader`, лента и профиль; оптимистичные правка/удаление (`removeRouteFromCache` в entities/route). Эндпоинты `PATCH|DELETE /api/routes/{id}` (поле `description`) — предположение, бэк не был запущен, сверить со Swagger. Правка остальных полей маршрута не сделана. Меню не проверено глазами (375/1440).
- [x] «Поделиться» у поста и маршрута, `features/share-content`: кнопка рядом с комментарием копирует `/?post=<id>` или `/?route=<id>` и показывает `Toast` снизу; `widgets/feed` ставит такую публикацию первой, дальше обычная лента (`pinFeedItem`). Для маршрута добавлен `getRoute`/`useRoute` (`GET /api/routes/{id}`, предположение, сверить со Swagger). Не проверено в браузере 375/1440; из профиля ссылка копируется как `/users/<автор>?post=<id>` (`ShareButton authorId`), `ProfilePage` понимает `?post=`/`?route=` и открывает список публикаций, прокрученный к ней (тот же механизм, что у плитки `?item=`); `Navigate` для своего id сохраняет query.
- [x] Лента перемешивается при каждом заходе: `widgets/feed/lib/shufflePages` мешает посты и маршруты внутри каждой загруженной страницы (вес = хэш от seed сессии и id), потом `interleaveFeed` вставляет маршруты. Порядок уже показанного не меняется при догрузке и удалении. Страницы между собой идут как с сервера, а не мешаются глобально. В `Feed.test.tsx` перемешивание замокано.
- [x] Вход через Google на `/login` (`features/auth`: `GoogleLoginButton`, `googleLogin`, `loadGoogleIdentity`): Google Identity Services рисует свою кнопку, ID-токен уходит на `POST /api/v1/auth/google {idToken}` (бэк: GoogleIdTokenService), в ответ наши токены. Нужен `VITE_GOOGLE_CLIENT_ID` (должен входить в `GOOGLE_CLIENT_IDS` бэка; без него кнопка скрыта) и адрес сайта в «Authorized JavaScript origins» в Google Console. CSP в `vite.config.ts` расширен только под accounts.google.com/gsi. Не проверено в браузере; кнопка есть и на первом шаге регистрации (`RegisterPage`).
- Проверка в браузере на 375/1440 не сделана; origin-карта требует VITE_MAPTILER_KEY.

## Фото: конвертация и сжатие в браузере
- [x] `shared/lib/image/prepareImage` (HEIC → JPEG через `heic-to`, сжатие через `browser-image-compression`, длинная сторона 1920px, аватар 1024px, выход всегда JPEG); подключено в `entities/media` ImagePicker (посты, маршруты) и в аватар регистрации (`features/register` PhotoStep). Коммит 4250fac.
- Библиотеки грузятся лениво (`heic-to` ≈ 3 МБ отдельным чанком, только для HEIC). Фото обрабатываются по одному.
- Сетка профиля показывает полные фото (`url`), а не `thumbUrl`.
- Бэк (TravelApp/shareRoute, не закоммичен): убраны imageio-heif/webp и libheif/libwebp, HEIC/AVIF/WebP отклоняются. Нужно закоммитить и задеплоить.
- Не проверено в браузере (HEIC с iPhone, 375/1440); лимит входного файла остаётся 10 МБ.

## Фоновая публикация и оптимистичные комментарии
- [x] Пост и маршрут публикуются в фоне: `shared/lib/backgroundUpload` (очередь вне React, предупреждение при закрытии вкладки), `widgets/upload-status` (`UploadBar` под вкладками ленты через слот `Feed notice`, `UploadToasts` справа снизу на 5 с в `AppLayout`). Форма сразу ведёт на `/`; при ошибке пост/маршрут остаётся черновиком (`DRAFTED`), тост ведёт в черновики. Коммит 282b00c.
- [x] Комментарии: отправка и удаление оптимистичные (временный комментарий `pending-…`, откат при ошибке, текст возвращается в поле).
- Лайки постов/комментариев, сохранение, оценка маршрута и подписки уже были оптимистичными.
- [x] Остальное тоже оптимистично: правка/удаление поста, правка комментария, удаление черновика, прочтение уведомлений, принять/отклонить заявку, «Стать попутчиком»/отмена заявки. Диалоги закрываются сразу, при ошибке состояние откатывается (сообщения об ошибке не показываются, нет общей системы тостов).
- [x] Создание объявления попутчика тоже в фоне (`kind: 'trip'`): модалка закрывается сразу, полоска `UploadBar` на `/companions`, тост «Открыть». При ошибке тост с кнопкой «Повторить» (`retryUpload`, общий для постов и маршрутов; ссылка на черновики из тоста убрана).
- Не оптимистично: закрытие набора (`closeTrip`), `markSeen`.
- Долг: фото не сохраняются в черновике (при ошибке выбирать заново); неиспользуемые ключи локалей `createPage.done*`, `createPost/createRoute.failed*`; редактирование комментария всё ещё ждёт сервер; вёрстку полоски и тоста не сверял с макетом и браузером.

## Уведомления
- [x] entities/notification, features/notifications-list, widgets/notifications-board, pages/notifications (`/notifications`); попап колокольчика в Header (наведение/фокус — превью, клик — страница); мобильный колокольчик ведёт на страницу, счётчик настоящий.
- Опрос раз в 30 с; SSE `/notifications/stream` не подключён. Принять/отклонить прямо в уведомлении (`refId` = id заявки; статус заявки в уведомлении не приходит, поэтому кнопки показываются всегда для JOIN_REQUEST).
- Переход по клику: USER → профиль актёра, TRIP → /companions, ACHIEVEMENT → /profile, остальное → профиль актёра (страниц поста и маршрута пока нет).
- Не проверено: браузер 375/1440, тёмная тема; бейдж «Попутчики» (нижняя панель и левое меню) считает новые заявки через `/requests/unseen`.

## Попутчики по макету (после обновления бэка)
- [x] Страница `/companions`: три колонки на lg (фильтры, список, «Мои заявки» + «Популярные направления»), на мобилке фильтры в модалке. Фильтры по серверу: страна (+фасеты), даты, бюджет (поля «от/до», без слайдера), свободные места (тоггл и 1+/2+/3+), транспорт, теги; сортировка; «Найдено: N»; счётчики табов; выбранные фильтры с «Очистить всё».
- [x] Карточка: бюджет, теги/транспорт, аватары принятых + пунктирные свободные места, общие друзья; попап: черновик маршрута, «Присоединиться могут»; отмена заявки (DELETE).
- [x] Форма создания: страна, бюджет, несколько видов транспорта, теги. Не в форме: `joinPolicy`, `plan`, `routeId` (есть в API).
- [x] Уведомления: `group`-фильтр и `/counts` с сервера, `requestStatus` (кнопки «Принять/Отклонить» только для PENDING), тип RANK_UP.
- Не сделано: слайдер бюджета (только поля), PATCH объявления («Управлять»), SSE-стримы, браузерная проверка 375/1440.

## Настройки (`/settings/:section?`)
- [x] `pages/settings`, `widgets/settings-board`, `features/account-settings` (личные данные `PATCH /users/{id}`, удаление `DELETE /users/{id}`), `features/appearance-settings` (тема светлая/тёмная/как в системе, язык ru/kk/en), `LogoutDialog` в `features/auth`.
- Тема: `shared/lib/theme` получила `ThemeChoice` («system» = ничего не сохранено, решает ОС). Язык хранится в localStorage (`lang`).
- Мобилка: список разделов + экран раздела со стрелкой назад; десктоп: меню слева, контент справа. Ссылки на `/settings` есть в `ProfileMenu`, мобильной шапке (вместо кнопки выхода), боковых меню.
- Только то, что есть в бэке. Не добавлено, т.к. нет эндпоинтов: пароль и 2FA, подключённые аккаунты, уведомления (тумблеры), приватность, единицы км/мили, помощь, e-mail/телефон, поиск по настройкам, «Мой архетип».
- Не проверено в браузере 375/1440 и тёмная тема; форма личных данных не умеет очищать имя/фамилию (бэк не принимает пустое).
- [x] Кнопка Google на `/login` и `/register` теперь своя: видимая часть (`GoogleLoginButton`, иконка `public/google-g.svg`, текст `auth.googleContinue`) в стиле outline-кнопки, а настоящая кнопка Google лежит поверх неё невидимой (opacity 0, растянута под размер нашей), клик попадает в неё. Вход тот же: ID-токен на `POST /api/v1/auth/google`. В CSP добавлены `style-src https://accounts.google.com/gsi/`, `style-src-attr 'unsafe-inline'`. Не проверено на проде после деплоя.
- [x] Вход через Google переделан (прозрачная кнопка поверх нашей не работала, popup в браузере блокировался). Теперь `GoogleLoginButton` — обычная наша кнопка; по клику `startGoogleSignIn` (`features/auth/lib/googleOAuth`) уводит вкладку на `accounts.google.com/o/oauth2/v2/auth` с `response_type=id_token`, `state`, `nonce` (хранятся в sessionStorage). Google возвращает токен во fragment на `/auth/google/callback` (`pages/google-callback`): `finishGoogleSignIn` сверяет state и nonce, `googleLogin` → `POST /api/v1/auth/google`, затем переход на страницу, откуда пришли. Скрипт GSI не грузится, из CSP убраны записи Google. В Google Console → Authorized redirect URIs нужен `<origin>/auth/google/callback` (прод и localhost). Ошибка: `errors.google`; отмена пользователем молча возвращает на `/login`. Не проверено на проде.
