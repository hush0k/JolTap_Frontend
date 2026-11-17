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
  - [ ] 5. widgets/home-sidebar-left, widgets/home-sidebar-right
  - [ ] 6. features/compose-post (десктопный composer → /routes/new)
  - [ ] 7. pages/home (только сборка; Fab до lg → /routes/new; `max-w-app`)
- [ ] **Шаг 4. widgets**:
  - [x] Header (десктоп, с `lg`; коммиты: 952e65e; долг закрыт: b461311 IconButton `to`, 47613d0 rankless-фикстура, 4a4a8c3 NavItem/useMatch и «+» как ссылка, 56ee9be lazy-страницы и vendor-чанки)
  - [x] BottomTabBar (мобильная навигация, `project/BottomTabBar.dc.html`); проверка в браузере 375/1440. (259666e)
- [ ] **Шаг 5. тесты поведения** по всем слайсам.

## Замечания ревью шага 0 (учесть в шаге 1)
- Button.tsx: `rounded-full` и `h-13` заменить на `rounded-field` и `h-12`; sm/md привести к «48 / компактная 36 внутри области 44»; тест на высоту и отсутствие pill.
- DatePicker (CalendarFooter, YearsGrid, DaysGrid, CalendarHeader): убрать `rounded-full` у кнопок; попап `sm:rounded-lg` (24) заменить на 12.
- `.chip`: область нажатия 44 через `before:`, рамка `border-strong`, у активного рамка `active-ink`.
- `prefers-reduced-motion: reduce` — отключить анимации и `active:scale-95` в index.css.
- Компоненты на `bg-surface` (AvatarPicker, PhotoStep, CalendarPopover, YearsGrid) перевести на `bg-card`.
- Legacy-размеры текста (`text-title`, `text-body-lg`) в LoginPage, TopBar, StepHeading, PhotoStep заменить на page-title/section-title/card-title, затем удалить из `@theme`.
- Мелочь: выровнять отступы (2 пробела) в конце index.css.

## Отдельные задачи позже
- [ ] Миграция react-icons → lucide-react, затем удалить react-icons
- [ ] UI-переключатель темы
- [ ] Экспорт бордов RouteCard / RouteExpenseKinds / RoutePost

## Следующая задача (передача после /clear): Главная, задача 5 — сайдбары (после закрытия долгов)
Сделано: задача 4 (RouteCard в ленте, d9b5256). Раньше (задача 3, widgets/feed): табы `?tab=` (sticky `bg-glass`), фильтры (sheet на мобиле / popover на десктопе, бейдж, «Фильтры: … Сбросить»), `FeedList` (скелетоны, `EmptyState`, `Alert` с retry, бесконечный скролл через `useInfiniteSentinel`, текст конца ленты), слоты `likeSlot`/`saveSlot` в `PostCard`; namespace `feed` (ru/kk/en); тексты ru по макету в форме «ты».
Дальше: 5 widgets/home-sidebar-left/right → 6 features/compose-post (заглушка → /routes/new; `Composer.dc.html`) → 7 pages/home (только сборка; Fab ниже lg → /routes/new; `max-w-app`; BottomTabBar не перекрывает ленту; sticky-отступ FeedTabs под Header; Playwright 375/1440).
Долг задачи 3: сверка с `Home-*-v2` (Chips/Select/PostCard) не завершена; в Feed.test.tsx глубокие импорты; `useMinWidth(768)` в JS vs CSS `md:`; `FeedTabs` `top-0` vs шапка 72px; открытый popover не закрывается при сужении ниже md; EmptyState по макету (mono-тег, иллюстрация 240x160, заголовок 24, кнопки 44) и размеры Tabs (48, 2px подчёркивание, 15/600) не сверены; kk-переводы проверить носителем; в DESIGN.md описание aria-live лайка/сохранения устарело; полный прогон vitest нестабилен (таймауты 5с на холодном старте, по одному файлу проходят).
Долг задачи 2 (не блокирует): aria-live счётчика vs DESIGN.md; сверить эндпоинты со Swagger; гонка при быстром двойном клике по одному посту; у `patchPostCache` есть `as` и нет отдельных тестов; разбить длинную строку `handlers` в `app/mocks/handlers.ts`; kk-переводы проверить носителем; `invalidateQueries`/onSettled добавить с реальным бэкендом.

## Предыдущая передача: Главная, задача 2
Сделано (Главная, задача 1, eccfd9e): `entities/post` — `getPosts({page,size,tab,filters})`, `postKeys.feed(tab, filters)`, `usePostsFeed` (useInfiniteQuery, `FEED_PAGE_SIZE=10`), `FeedTab`/`FeedCategory` + `FEED_TABS`/`FEED_CATEGORIES`, 24 `feedFixtures` (категория `i%5`, nearby — чётные, friends — каждый третий), тесты; build/lint/test (805) зелёные.
Дальше (порядок): 2 like-post/save-post → 3 widgets/feed → 4 RouteCard в ленте → 5 sidebars → 6 compose-post → 7 pages/home (список в блоке «Главная страница» выше). Пайплайн: builder → tester → reviewer → коммит; план и DESIGN.md обновлять после каждой задачи.
Спека: макеты `Home-mobile-v2.dc.html`, `Home-desktop-v2.dc.html` (артефакт 1dafc229…). Мобайл: шапка 56, sticky-табы (glass, blur 16, 48) «Для тебя/Рядом/Друзья», кнопка фильтров с бейджем, bottom sheet с чипами (Горы, Города, Озёра, Походы, Авто; aria-pressed), строка «Фильтры: … / Сбросить». Десктоп: колонки 296/664/336 (grid 1296); слева профиль с рангом и «Мои разделы», в центре composer, табы, popover 340, посты и «Ты всё посмотрел. Новые посты появятся здесь.», справа «Топ путешественников», «Попутчики для тебя», «Популярные маршруты».
Долг по ревью задачи 1 (не блокирует): мок отдаёт `postFixtures` без tab/filters, а `feedFixtures` только с filters (подставляя 'for-you'), нет теста «filters без tab»; `feedMeta` привязан к индексу, формулы дублируются в тестах — вынести tab/category в фикстуру или `feedFor(tab, filters)`; `postKeys.feed` типизировать `FeedTab`/`FeedCategory`, сортировать фильтры один раз (в ключе) и те же передавать в queryFn; `FEED_TABS = [...] as const` с выводом типов; сверить `tab`/`category` с OpenAPI и сузить `Record<string, string|number>`; `placeholderData: keepPreviousData` решить в widgets/feed; тесты: переименовать 'unknown', `removeAllListeners()` → `removeListener`, фильтр `base` зависит от относительного `VITE_API_URL`. Эндпоинты like/save и типы — ASSUMPTION (OpenAPI недоступен).
Ранее: widgets/bottom-tab-bar (BottomTabBar, PlusMenu с клавиатурной навигацией, locales ru/kk/en, 11 тестов; 259666e), интеграция в `app/layouts/AppLayout` (отступ `pb-[calc(4rem+env(safe-area-inset-bottom))]` до lg), namespace `bottomTabBar` в `app/i18n/resources.ts`. Проверено: build/lint/test (793) зелёные, браузер 375 (панель fixed, «+» 56x56, меню, Esc, клик вне) и 1440 (скрыта). Ранее: Header и вся мобильная/десктопная навигация.
Дальше: features like-post, follow-user, create-post (planner → ок → builder → tester → reviewer → коммит).
Долг BottomTabBar: шрифт пунктов меню «+» 16px/600 без токена; пункт «Найти попутчиков» (/friends) оставляем по решению владельца (экран «Попутчики» и «Друзья» есть в макете: Companions, Header); `pb-[calc(...)]` в AppLayout → токен; нет явного теста в AppLayout.test, что панель рендерится; перекрытие контента панелью на 375 не проверено (страницы-заглушки не скроллятся); `friendsBadge` не подключён к данным.
Долг (отложено): сверка `/users/me` и nullable rank с OpenAPI (по решению пользователя, бэкенд не отвечал); заглушки страниц → реальные, `max-w-[1280px]` → `max-w-app`; kk-переводы проверить носителем; `react-icons` вне списка разрешённых (нужно решение: согласие или миграция на lucide); нет `errorElement`/маршрута `*` и индикатора навигации; хелпер `lazyPage` вместо девяти `lazy:` в router.tsx; regex `codeSplitting` в vite.config.ts завязаны на структуру node_modules; `/api/countries/translations` не замокан; стиль IconButton/SearchInput расходится с проектным, `pl-[46px]` в SearchInput, `to === '/routes'` зашито в NavItem; нет UI-теста Header/UserCard с `rank: null`; в production моки выключены при любом VITE_USE_MOCKS.

## Предыдущая передача: Шаг 3 features (post)
Сделано: entities/post (774e515, тесты cd702ba, фиксы 929cc14/631ffab; ревью пройдено, критичного нет): PostCard (+PostHeader, PostActions, PostMosaic, PostCarousel, PostLightbox, PostCardSkeleton), usePost/postKeys, моки `/posts` и `/posts/:id` (привязаны к base URL), `public/mocks/post-1..7.svg`, namespace `post`. Modal получил `variant="fullscreen"`, токены `scrim-strong`/`on-scrim` (e7a898c). Спека в DESIGN.md («Пост»).
Дальше: features like-post, save-post, share-post, follow-user (слот `actions`), меню «Ещё» (через `onMoreClick`/`moreSlot`), затем виджет ленты (нужен `useInfiniteQuery` поверх `getPosts`). RouteCard отложен.
Закрыто по ревью post (d3ca55d, 5e0d7d0): порядок блоков, aria-label лайка/комментариев/сохранения, портал лайтбокса/Modal, `tone="onScrim"`/`size="sm"` вместо `!`-оверрайдов (в post/shared), чип места по макету, DESIGN.md дополнен, `lib/testing` → `shared/lib/testing`.
Долг post: PostDto — ASSUMPTION (нет OpenAPI); нет тестов свайпа/скролла (jsdom); нет `useInfiniteQuery` для ленты; нет проверки в браузере 375/1440 и сверки с макетом (PostCard не на маршрутизируемой странице; нужен временный `dev/ui`, решение за пользователем); kk-переводы проверить носителю; aria-live («Ссылка скопирована»/«Сохранено…») не реализован, `aria-live` на span внутри кнопки (`PostActions.tsx:34`) → отдельный sr-only live-region; `aria-pressed` + меняющийся aria-label (`PostActions.tsx:51,83`); состояние ошибки MosaicCell не сбрасывается при смене image.url; стрелки карусели только с `md`; keydown лайтбокса на document; `!`-оверрайды в `entities/user/ui/UserCard.tsx:98` → `RankChip size="sm"`; class-assertions в тестах (IconButton, RankChip, Modal, PostCarousel, PostCardSkeleton) → переписать на поведение; Modal: stopPropagation только на onClick, фон без `inert`/`aria-hidden`, порядок Esc изменился из-за портала (отметить в DESIGN.md); «ещё/свернуть» в макете inline, в коде отдельный блок (`-my-3`), ряд действий `-mx-2`/gap-0.5 — сверить визуально; `PostMosaic.tsx:~26` aria-label из двух `t()` → ключ `openPhotoWithMore`; дубль-тест в `post/locales/locales.test.ts`; `React.ReactElement` без импорта в `RankChip.test.tsx:15`; предупреждение размера чанка 860 kB; jsdom создаётся 60 раз; долг `*/users/:id` в user.

## Предыдущая передача: Шаг 2 entities
Сделано (cde938e): 11 компонентов выровнены по макету, покрыты тестами и ревью: Chip, Tag, Badge, CounterBadge, RankChip, Avatar, AvatarGroup, Toast, Tooltip, Skeleton(+SkeletonGroup), SectionHeader. Новые токены: `text-badge`, `text-counter`, `text-heading-lg`, `animate-shimmer`, `animate-toast-progress`; новые ключи `ui.*` (ru/kk/en). Изменения API: Tag без `small`, + `icon`/тона; Badge тона ok/idle/line/bad; CounterBadge `dot`/`tone`; RankChip `level`+`label`; Avatar размеры 24–112 + `status`; AvatarGroup `dense`, aria-label «+N» через `ui.more`; Toast `kind`/`onAction`/`actionLabel`, onClose в ref; Tooltip: aria-describedby на триггере (cloneElement); SectionHeader `subtitle`/`onAll`/`href`/`action`. Разовые сырые размеры описаны в DESIGN.md («Raw component dimensions»).
Сделано: entities/rank (RankProgress, rankProgress.ts, locales ru/kk/en, namespace `rank` в app/i18n/resources.ts). Допущения: RankDto выдуман (OpenAPI недоступен), поле `code` не подтверждено; названия 5 уровней — заглушки «Уровень N»; kk-перевод проверить носителем.
Сделано: entities/user (UserCard compact/full, UserAvatar, UserCardSkeleton, useUser, мок `*/users/:id`, namespace `user` в app/i18n/resources.ts; ec33070).
Дальше: entities/post (макет `project/PostCard.dc.html`): planner → ок → builder → tester → reviewer → коммит. Follow-кнопка (`project/Follow.dc.html`, «Подписаться»/«Вы подписаны» с галочкой, aria-pressed) собирается в features/follow-user через слот `actions`. RouteCard отложен до экспорта бордов.
Долг user: нет браузерной проверки 375/1440; тесты focus-класса, href+onClick, a11y скелетона; UserAvatar дублирует shared Avatar (размеры 44/72); RankChip compact ужат через `h-5! gap-1.5! px-2!` (лучше проп `size="sm"`); `rankSlot` в compact игнорируется; мок `*/users/:id` слишком широкий (привязать к base URL apiClient); override steiger `fsd/no-public-api-sidestep` для `src/app/mocks/**` и тестов шире нужного; `routesCount` опционален (`?? 0`), DTO выдуманные.
Долг rank: `RankLevel` объявлен дважды (entities/rank/model/types.ts и shared/ui/RankChip); нет теста у shared/ui/ProgressBar; дубли тестов (it.each); округление в UI, а не в lib.
Мок-инфраструктура готова: `src/shared/api/mocks/{browser,server,startWorker}.ts`, `src/app/mocks/{handlers,index}.ts` (`enableMocking()`), `src/app/query/QueryProvider.tsx` (фабрика `createQueryClient()`, staleTime 60с, retry 1). Хендлеры слайсов добавлять spread-ом в `src/app/mocks/handlers.ts`. `env.useMocks` выключен в PROD. В msw 3.x вместо `onUnhandledRequest` — `onUnhandledFrame` (setup.ts). `public` добавлен в globalIgnores eslint.
Долг: на /register при 375px не видны шапка «JolTap» и ссылка «Already have an account? Log in» (есть на 1440) — сверить с макетом. `src/app/dev/` и `router.tsx` не закоммичены — не мои, судьба неизвестна. Открытые вопросы: бэкенд/OpenAPI для сверки DTO (пока допущения), названия 5 уровней ранга, карусель фото или одно изображение в PostCard.
Долг: сверка с макетом для Modal; тесты и сверка для EmptyState, ProgressBar; тест Tabs, Chip disabled, AvatarGroup keyboard; проверка в браузере 375/1440 (в т.ч. клиппинг focus outline у Tabs); Toast: пауза таймера/прогресса при hover/focus, провайдер/стек (макс 3), 4с коротко для WCAG 2.2.1; Tooltip без touch-пути и не hoverable (WCAG 1.4.13); Modal: риск Esc при Tooltip в фокусе (закрывает оба), focusin-ловушка без inert, возможный портал; DatePicker рестайл (убрать rounded-full, попап радиус 12, react-icons → lucide).
(Предыдущий статус ниже.)
Статус: Stepper + долг (a2731d2) и settings (e27af75) закоммичены. Button, IconButton, Fab, Input (ac514e2), Textarea (4cef3c3), SearchInput (84c5de9), Checkbox (f03dee2), Radio (4a36276), Switch (35be24e), Stepper (eb95819) закоммичены. Select готов (68b3bb1). Дальше: ProgressBar → EmptyState → Tabs. Каждая задача: planner → ок пользователя → builder → tester → reviewer → коммит → отметить здесь.

Stepper (сделан, спека в DESIGN.md): `− N +`, кнопки 44×44 pill, значение `text-num-lg` (новая утилита 20px mono), подпись как FieldLabel (`font-bold`, div + aria-labelledby), `step > 0` иначе 1, clamp по min/max, значение вне диапазона приводится clamp к [min, max]; на границах `aria-disabled` (фокус не теряется), при `disabled` нативный; высота 44px — решение (тач-таргет).

Switch (сделан, спека в DESIGN.md): тумблер — трек 52×32 `rounded-pill`, бегунок 24×24, галочка 14px во включённом состоянии, `role=switch`. Строка ошибки чекбокса без левого отступа.

SearchInput (сделан): пилюля 44px `rounded-pill`, фон soft, без рамки, текст 16px, лупа 20px слева, очистка 28×28 визуально, область нажатия 44 через `before:`, фокус-кольцо у поля, без очистки по Esc, debounce в фиче.

Спека из макета (`Inputs.dc.html`) для Input/Textarea — см. DESIGN.md. Расхождения с токенами проекта (радиус 8 vs `rounded-field` 10, высота 52 vs 48) — показывать пользователю, не решать молча.

Макет Design: https://claude.ai/code/artifact/1dafc229-9097-44a8-951b-1b21e9bb6d00 (файлы `project/Buttons.dc.html`, `project/Inputs.dc.html`) — только читать, ничего не менять и не публиковать.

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
