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
  - [ ] 6. features/compose-post (десктопный composer → /routes/new)
  - [ ] 7. pages/home (только сборка; Fab до lg → /routes/new; `max-w-app`)
- [ ] **Шаг 4. widgets**:
  - [x] Header (десктоп, с `lg`; коммиты: 952e65e; долг закрыт: b461311 IconButton `to`, 47613d0 rankless-фикстура, 4a4a8c3 NavItem/useMatch и «+» как ссылка, 56ee9be lazy-страницы и vendor-чанки)
  - [x] BottomTabBar (мобильная навигация, `project/BottomTabBar.dc.html`); проверка в браузере 375/1440. (259666e)
- [ ] **Шаг 5. тесты поведения** по всем слайсам.

## Отдельные задачи позже
- [ ] Миграция react-icons → lucide-react, затем удалить react-icons
- [ ] UI-переключатель темы
- [ ] Экспорт бордов RouteCard / RouteExpenseKinds / RoutePost

P2 (feed) закрыт (9d7dcad): Feed.test через публичный API, popover/sheet закрываются при пересечении md, шапка sticky, FeedTabs `lg:top-18`. P3 (типизация entities/post) закрыт (1b3e258). Лайк/сохранение сериализуются по посту (125cd11), доки сжаты (5c29204), агенты только по просьбе (67bf42a). Тесты только для логики; вёрстку сверяем с макетом без тестов. Дальше долги P4–P11. Перед подключением бэкенда сверить tab/category с OpenAPI (формат `category=a,b`).

## Следующая задача (передача после /clear): Главная, задача 5 — сайдбары (после закрытия долгов)
Сделано: задача 4 (RouteCard в ленте, d9b5256). Раньше (задача 3, widgets/feed): табы `?tab=` (sticky `bg-glass`), фильтры (sheet на мобиле / popover на десктопе, бейдж, «Фильтры: … Сбросить»), `FeedList` (скелетоны, `EmptyState`, `Alert` с retry, бесконечный скролл через `useInfiniteSentinel`, текст конца ленты), слоты `likeSlot`/`saveSlot` в `PostCard`; namespace `feed` (ru/kk/en); тексты ru по макету в форме «ты».
**СТАТУС ЗАДАЧИ 5 (в процессе, план согласован, заново не спрашивать):**
- `src/widgets/home-sidebar-left/` и `home-sidebar-right/` готовы и закоммичены (397943d). Right: DTO/эндпоинты `/home/top-travelers|mate-suggestions|popular-routes` помечены ASSUMPTION: unverified (сверить со Swagger); моки в `home-sidebar-right/mocks.ts`. Сверка с макетом 375/1440 — за пользователем.
- Макет (локальная копия может быть очищена — перечитать через Artifact `read` url https://claude.ai/code/artifact/1dafc229-9097-44a8-951b-1b21e9bb6d00, читать sed/grep + `cut -c`, файл большой): `Home-desktop-v2.dc.html`. Левый aside — строки 839–849 (`aria-label="Мой профиль и разделы"`, padding 24/12/32/24, flex-col gap 16). Профиль-карточка (gap 14): аватар 56; имя 17/600, ник 13 muted; ранг: нет → пунктирный круг 32 «?» + «**Без ранга.** Опубликуй первый маршрут, и он появится.»; есть → RankChip + mono 12 muted уровень (прогресс-бар НЕ делаем, в UserDto нет xp); 3 статы (mono 17 значение, 12 muted подпись, space-between); ссылка «Мой профиль →» (ArrowRight) на `/profile`. Nav `aria-label="Мои разделы"` (padding 8, gap 2): иконка 22 (stroke 1.8, заливка при active если fillable), label flex-1, бейдж (min-w 22, h 22, px 7, primary pill, 12/600, aria-hidden, без ring — свой span, не CounterBadge), `aria-current="page"`; футер 12 muted. Правый aside — строки 996–1004 (`aria-label="Рейтинг, попутчики и популярное"`, padding 24/24/32/12, gap 16): три `.side` секции (padding 14/12/14/20, gap 2), заголовок h2 16/600/-0.3 + опц. подзаголовок 13 muted + «Все →» (SectionHeader из shared/ui). «Топ путешественников»: ol, строка = mono номер (w18, 14), аватар 40, имя 15/600 ellipsis над RankChip xs, mono очки 13. «Попутчики для тебя»: строки min-h 56, аватар 40, имя 15/600 над muted 12 sub, toggle-кнопка (`aria-pressed`, галочка 16 когда on) + aria-live заметка success 13/600. «Популярные маршруты»: ul, строка = SVG-превью 56 (r8, rect activeBg, волна `M0 44 Q14 30 28 38 T56 30 V56 H0Z`, polyline field w5 + primary w2.5, старт circle r4 primary с field stroke, финиш rect 7x7 rx2 ink с field stroke), название 15/600, рейтинг: Star 14 + muted 13.
- MENU (макет строка 1419) `[id,label,svgPath,badge,fillable]`: feed `M4 10.5L12 4l8 6.5V20h-5v-6h-6v6H4z` (fill); mates (badge 2, fill) `M9 11a3.5 3.5 0 100-7 3.5 3.5 0 000 7zM2.5 20c.6-3.8 3.2-6 6.5-6s5.9 2.2 6.5 6zM16 4.2a3.3 3.3 0 010 6.6M17.5 14.2c2.3.6 3.6 2.6 4 5.8h-3.3`; mine `M5 19a2 2 0 100-4 2 2 0 000 4zM19 9a2 2 0 100-4 2 2 0 000 4zM7 17h6a3 3 0 000-6h-2a3 3 0 010-6h6`; rating `M8 4h8v5a4 4 0 01-8 0zM5 5H3v2a3 3 0 003 3M19 5h2v2a3 3 0 01-3 3M12 13v4M8 20h8`; saved (fill) `M6 3h12v18l-6-4-6 4z`; settings `M12 15a3 3 0 100-6 3 3 0 000 6zM4 12h2M18 12h2M12 4v2M12 18v2M6.3 6.3l1.4 1.4M16.3 16.3l1.4 1.4M6.3 17.7l1.4-1.4M16.3 7.7l1.4-1.4`.
- Решения: роуты левого меню `/`, `/friends` (mates), `/routes` (mine), `/rating`, `/saved` и `/settings` (последние два — заглушки, роутов пока нет); бейдж mates через опциональный проп `badges?: Partial<Record<id, number>>`. Стиль nav как в `src/widgets/header/ui/Header.tsx` (`useMatch({path,end})`, `Link`, active `bg-active-bg text-active-ink`, иначе `text-ink hover:bg-surface-soft`). Стиль виджетов: одинарные кавычки, без `;`, отступ 2. i18n: `const { t } = useTranslation('homeSidebarLeft'); t('homeSidebarLeft.feed')`.
- Данные: `@/entities/user` → `useCurrentUser`, `displayNameOf`, `UserDto {id, username, displayName|null, avatarUrl|null, rank {level,title}|null, followersCount, followingCount, routesCount?}`; моки `@/entities/user/mocks` (`userHandlers`, `userFixtures`, `currentUserFixture`, `ranklessUserFixture`). `@/entities/rank` → `RankDto`, `RankLevel`. `@/entities/route` → `useRoutesFeed`, `formatRating` и др. `@/shared/ui`: `Avatar {src?, alt, size 24|32|40|56|80|112}` (`user.avatarUrl ?? undefined`), `RankChip {level 1..5, label?, size xs|sm|md}`, `SectionHeader {title, subtitle?, onAll?, href?, action?, className?}`. Иконки — lucide (`ArrowRight`, `Check`, `Star`) + inline SVG из MENU. Для правого сайдбара (топ, попутчики, популярные маршруты) сущностей нет → хуки в `api/` самого виджета + MSW-моки (DTO помечать «ASSUMPTION: unverified»); виджеты друг друга не импортируют; в entities компактного форматтера чисел нет — показывать сырые числа или добавить lib/.
- Правила: токены без #hex, весь текст через `t()`, Tailwind-брейкпоинты mobile-first, макет важнее DESIGN.md (потом обновить DESIGN.md), тесты только на логику.
Дальше: 5 widgets/home-sidebar-left/right (см. статус выше) → 6 features/compose-post (заглушка → /routes/new; `Composer.dc.html`) → 7 pages/home (только сборка; Fab ниже lg → /routes/new; `max-w-app`; BottomTabBar не перекрывает ленту; sticky-отступ FeedTabs под Header; Playwright 375/1440).
Долг задачи 3: сверка с `Home-*-v2` (Chips/Select/PostCard) не завершена; `useMinWidth(768)` в JS vs CSS `md:`; `lg:top-18` у FeedTabs дублирует высоту шапки h-18; EmptyState по макету (mono-тег, иллюстрация 240x160, заголовок 24, кнопки 44) и размеры Tabs (48, 2px подчёркивание, 15/600) не сверены; kk-переводы проверить носителем; в DESIGN.md описание aria-live лайка/сохранения устарело.
Долг задачи 2 (не блокирует): aria-live счётчика vs DESIGN.md; сверить эндпоинты со Swagger; гонка при быстром двойном клике по одному посту; у `patchPostCache` есть `as` и нет отдельных тестов; разбить длинную строку `handlers` в `app/mocks/handlers.ts`; kk-переводы проверить носителем; `invalidateQueries`/onSettled добавить с реальным бэкендом.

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
