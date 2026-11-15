# План: дизайн-система Jolda

Источник истины по токенам: `docs/tokens.json` + `docs/DESIGN.md` (радиус 10, высота кнопок/полей 48; пилюли только для аватаров, прогресса, switch, snackbar, rank chip, счётчиков).
После каждого шага: build, lint, test, коммит. Отмечаем выполненное здесь.

## Решения
- Иконки: lucide-react в новых компонентах; замена react-icons в 11 файлах — отдельная задача после компонентов, потом удалить react-icons.
- axios остаётся (добавлен в разрешённые в CLAUDE.md).
- i18n: общие строки в `src/shared/i18n`, строки фичи — в `locales` слайса.
- Линтер FSD: только Steiger; eslint-plugin-boundaries — если нарушения проскользнут.
- Темы: токены строятся под `data-theme`; переключатель темы в UI — отдельная маленькая задача позже.
- CollectionCard исключён (устарел в DESIGN.md). RouteCard отложен до экспорта бордов RouteCard/RouteExpenseKinds/RoutePost.

## Шаги
- [x] **Шаг 0. Токены** (коммит c9ce0b3) — `src/app/styles/index.css`: primary light = forest-700 (#2e4a3f); dark surface-soft #3a3532; scrim и тени card/raised; новые токены (card, active-bg/ink, disabled-bg/ink, like-bg, glass, mustard-ink, радиусы xs/field/pill); шкала текста (page-title 26, section-title 18, card-title 20, body 15, body-sm 14, button 14, tag 12.5, caption 11, num DM Mono); убрать rounded-full и h-52 из .btn-*/.chip; danger-surface — добавить в tokens.json или убрать; data-theme.
- [x] **Шаг 0.5. Зависимости** — установить MSW, TanStack Query, Playwright, lucide-react; проверить Vitest и Testing Library.
- [ ] **Шаг 1. shared/ui** (одна задача = один компонент, `src/shared/ui/<Name>/`, index.ts + тест):
  - [x] Button
  - [x] IconButton
  - [x] Fab (buttonVariants не выносить, вынести при третьем потребителе тех же вариантов, например Chip/Select; в компонентах нативный `disabled` соответствует `aria-disabled` из DESIGN.md)
  - [ ] Input, Textarea (счётчик 1000), SearchInput
  - [ ] Checkbox, Radio, Switch, Stepper
  - [ ] Select
  - [ ] Chip, Tag, RankChip
  - [ ] Badge, CounterBadge
  - [ ] Avatar, AvatarGroup
  - [ ] Tabs
  - [ ] Toast/Snackbar
  - [ ] Tooltip
  - [ ] Modal/Sheet/Drawer
  - [ ] Skeleton
  - [ ] EmptyState, SectionHeader, ProgressBar
  - [ ] DatePicker, Alert (рестайл)
- [ ] **Шаг 2. entities**: user (UserCard), rank (RankProgress), post (PostCard); route (RouteCard) — после экспорта бордов.
- [ ] **Шаг 3. features**: like-post, follow-user, create-post (на MSW-моках).
- [ ] **Шаг 4. widgets**: Header, BottomTabBar; проверка в браузере 375/1440.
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

## Следующая задача: Fab (передача после /clear)
Статус: IconButton закоммичен (1f497f3). Дальше — Fab в `src/shared/ui/Fab/`. Запусти агента **planner** (код пока не писать), покажи план пользователю на русском и жди его ок. Дальше по CLAUDE.md: builder → tester → reviewer → коммит.

Что должен сделать planner:
1. Прочитать `docs/DESIGN.md` (раздел про Fab/FAB, позиционирование, тени, размеры) и `docs/tokens.json`; сверить с `src/app/styles/index.css` (есть ли `shadow-fab`, `mustard-*`, `text-ink`).
2. Взять за образец `src/shared/ui/IconButton/` (IconButton.tsx, тест, index.ts) и `src/shared/ui/Button/`.
3. Предложить: пропсы (`aria-label` обязателен, иконка lucide-react, `loading`, `disabled`), размеры и область нажатия (мин. 44), собственный акцент (bg-mustard-400 / text-ink), тень `shadow-fab`, позиционирование (fixed, отступы под BottomTabBar, safe-area), нужен ли extended-вариант с текстом (текст только через t()/пропс), `motion-reduce`.
4. Решить вопрос дублирования variants: вынести `variants` Button/IconButton в `src/shared/lib/buttonVariants.ts` (ревью IconButton рекомендовал это при появлении Fab) или нет, если Fab своих primary/outline не использует. Если выносить — это правка Button и IconButton, учесть в плане и тестах.
5. Учесть: нативный `disabled` соответствует `aria-disabled` из DESIGN.md; без новых библиотек (clsx/tailwind-merge только с согласия пользователя); радиусы/цвета только токены, без #hex; FSD: публичный API через index.ts, соседние слайсы не импортировать.
6. Перечислить файлы, тесты (поведение: клик, Enter/Space, disabled, loading, accessible name), критерии готовности: build, lint, test; 375/1440 в браузере — отдельно (нужен `npx playwright install`).

Мелкие замечания ревью IconButton (по желанию учесть в рефакторинге): тесты частично проверяют Tailwind-классы и дублируют друг друга; `data-testid` спиннера в продакшн-разметке; тест-файл форматирован иначе, чем компонент.
