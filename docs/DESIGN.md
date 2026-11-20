# JolTap — DESIGN.md

Дизайн-система JolTap: принципы, токены, компоненты. Собрано из дизайн-системы и утверждённых экранов.
Дизайн-система JolTap, соцсети о путешествиях по Казахстану. Основа: тёплый кремовый фон (светлая тема) и тёплый графит (тёмная), белые карточки, главный цвет действий «глубокий лесной зелёный», горчичный акцент и фото путешествий как главный контент. Формы строгие, не пилюли: радиусы 6–8 у тегов, 10 у кнопок и полей, 12 у карточек. Документ сверен с утверждёнными экранами холста: главная, карточка маршрута, рейтинг, поиск, профиль, ранги, архетипы, достижения, настройки, попутчики, «Следовать маршруту», «Мои маршруты».

## Принципы

- **Фото и контент важнее интерфейса.** Цвет появляется в фото и в редких цветовых блоках.
- **Кремовый фон, белые карточки.** Экран — `canvas` (#f3efe8 / #1b1917). Всё, с чем работают, лежит на нём карточкой `card` (белая / #2f2b28): посты, маршруты, секции форм, шторки, модалки. `surface` — шапка и нижняя панель, `surface-soft` — тихие зоны (поиск, трек прогресса, сегмент).
- **Тёмная тема — тёплый графит** без синевы. Главная кнопка — светлый лесной `forest-300` с тёмным текстом. Карточку отделяет светлое кольцо 1px.
- **Один акцент на экран.** Горчица `mustard-400` — кнопка «+» в шапке десктопа, FAB, один бейдж. Главная кнопка — `primary`.
- **Строгая форма.** Радиусы: 6 мелкие бейджи, 8 теги и пункты списков, 10 кнопки, поля, чипы, степперы (`radius-field`), 12 карточки, модалки, шторки, 24 drawer и цветовые блоки; пилюля только для аватаров, прогресса, тумблера, снэкбара, ранг-чипов, поля поиска (SearchInput) и его кнопки очистки.

## Тон текста

- На «ты», коротко и тепло: «Куда едем?», «Стать попутчиком», «Твой план».
- Заголовки с заглавной буквы только в начале, без точки. Надзаголовки `eyebrow` ЗАГЛАВНЫМИ моноширинным шрифтом.
- Необязательные поля подписаны словом «необязательно». Ошибка всегда словами: «Укажите, куда едем».
- Без эмодзи в интерфейсе.

## Цвет

- Текст: `ink` на `canvas`, `card`, `surface-soft`; вторичный — `ink-muted` (≥6:1).
- Главная кнопка: `primary` + `on-primary`. Ghost: прозрачная, обводка `border-strong`, текст `ink`. Выбранное: `active-bg` + `active-ink` + рамка `active-ink`.
- Границы полей, чекбоксов, степперов и чипов — `border-strong` (≥3:1). `hairline` только для разделителей и тонкой обводки карточек.
- Статусы: `success` (галочка + слово), `danger` (круг «!» + текст), недоступное — `disabled-bg`/`disabled-ink`. Цвет никогда не единственный признак.
- Горчица `mustard-400` — только заливка, текст поверх `ink`; как цвет текста на белом — `mustard-ink`. Лайк — `like`/`like-bg`.
- Теги категорий: подложка `*-100` + тёмный цвет: «Природа» `forest-100`/`forest-700`, «Еда» `burgundy-100`/`burgundy-500`, «Пляж» `mustard-100`/`ink`, «Горы» `sand-100`/`ink`, «Города» `indigo-100`/`indigo-800`.
- Цветовые блоки (`forest-500`, `burgundy-500`, `indigo-800`, `mustard-400`, `sand-300`): не больше одного в видимой части экрана.

## Типографика

- `sans` Manrope для всего текста, `mono` DM Mono для чисел: даты, цены, счётчики, время, прогресс, а также `eyebrow`. Оба с Google Fonts.
- Размеры экранов: заголовок страницы 26 (десктоп 28–30)/600, раздел и шторка 18/600, название в карточке 18–21 (десктоп 24)/600, основной текст 15, подписи 13.5–14, кнопки 14 (крупные 15), теги 12.5, подписи нижней панели 11.
- Display-стили (56 и 40, светлый вес) — только для обложек и онбординга.

## Отступы, глубина, размеры

- Боковые поля телефона 16, между карточками 12–14, между разделами 24; внутри карточки 16 (десктоп 20). Десктоп: контейнер 1280 (токен `container-app`, `max-w-app`; по макету), колонки 280/720/300.
- Кнопки: основная 48, компактная визуально 36 внутри области нажатия 44. Иконочные кнопки 44×44. **Любая интерактивная область ≥44px**; у мелких элементов (теги-удаления, звёзды, чипы) область расширяется псевдоэлементом.
- Карточки на `canvas` — `shadow-card`; модалки, drawer и меню — `shadow-raised`; FAB — `shadow-fab`. Карточка: либо тень, либо `hairline`.

## Состояния и доступность

- hover: подложка `surface-soft`; focus-visible: кольцо `focus-ring` 2px со смещением 2px (индиго в светлой, горчица в тёмной); pressed: `active-bg`; disabled: `disabled-bg`, `aria-disabled`; error: рамка `danger` 2px + иконка и текст (`role=alert`, `aria-invalid`, `aria-describedby`).
- Контраст текста ≥4.5:1, границ контролов, иконок и колец ≥3:1 в обеих темах.
- Диалоги: `role=dialog aria-modal`, фокус внутрь, focus-trap, Esc закрывает, фокус возвращается на открывавшую кнопку. Вкладки: `role=tablist/tab`. Выбор: `aria-pressed` у чипов, `role=radio/checkbox/switch` у контролов, `role=progressbar` и `role=slider` со значениями.
- Анимации короткие (.15–.22s): hover, поворот стрелки, въезд drawer. При `prefers-reduced-motion: reduce` отключаются все.

## Иконки и изображения

- Линейные иконки 24×24, штрих 1.8px (до 2.4 у акцентов), `currentColor`, скругление `round`, размеры 14–26. Набор собран вручную (SVG-контуры), общий реестр не выбран.
- Фото: без фильтров, радиус 12. Заглушка — градиент `active-bg` → `surface-soft` с силуэтом гор.
- Логотипа нет: название «JolTap» набирается Manrope 600 (24px на телефоне, 22px на десктопе) и служит кнопкой, открывающей боковое меню.

## Компоненты

Button, Chip (с тегами и ранг-чипом), Tabs (вкладки-подчёркивание и сегмент), Fields (поле, ошибка, степпер, чекбокс, радио, тумблер), Rating (звёзды, прогресс), BottomTabBar, Sheet (шторка, drawer, модалка), Snackbar, Accordion, Cards (маршрут, попутчик, достижение, архетип). У каждого есть `README.md` с правилами и `preview.html` с примерами. Устаревшая `CollectionCard` в системе не найдена.

## Не синхронизировано

Система выросла из описаний Starbucks и Figma (VoltAgent/awesome-design-md) и цветов с референса, затем приведена к утверждённым экранам. Шрифты подключаются с Google Fonts, файлов шрифтов нет. Нет общего набора иконок и собранного `bundle.js`: компоненты описаны статическими превью, не кодом.


---

## Токены

Источник истины — `docs/tokens.json` (цвета, типографика, отступы, радиусы, тени). Читай его только когда нужен конкретный токен: `grep` по имени, целиком не открывай. Здесь значения токенов не дублируем.

---

## Компоненты

### Accordion

Аккордеон: заголовок — `button` с `aria-expanded` и `aria-controls`, область `role=region` с `aria-labelledby`, высота заголовка ≥48, разделители `hairline`, стрелка поворачивается (.15s, без анимации при reduced-motion). Используется в панели фильтров и на странице плана («День 1…»). Без чипов-таблеток: направления — чекбоксы со счётчиками DM Mono, бюджет — двойной ползунок (`role=slider`, `aria-valuetext`) и два числовых поля.

### BottomTabBar

Нижняя панель телефона: 5 пунктов (Главная, Поиск, «+» создать, Попутчики, Профиль), высота пункта 64px (`h-16`) + safe-area, «+» 48×48 внутри панели (не выступает), квадрат со скруглением 12 (`rounded-md`), `primary`, без тени. Активный: `text-ink`, подпись 600, иконка залита цветом `primary`, без пилюли, `aria-current=page`. Подписи `text-counter` (12px/600). Счётчик на пункте — бейдж-пилюля.

### Button

Кнопки JolTap: радиус 10 (`radius-field`), не пилюли. Основная `btn pri` (заливка `primary`, текст `on-primary`) — одна на экран, высота 48; компактная — визуально 36px внутри области нажатия 44px (псевдоэлемент `::before` с отступом 4px). Ghost — прозрачная, обводка `border-strong`. Состояния: hover — подложка `surface-soft`; focus — кольцо `focus-ring` 2px со смещением 2px; disabled — `disabled-bg` и `disabled-ink`, курсор not-allowed, `aria-disabled`; успех — галочка `success` + слово. Подпись 14px/600 (`button`). Кнопка «+ Подписаться» — ghost с иконкой плюс, после нажатия «Вы подписаны».

### Cards

Карточки: радиус 12, фон `card`, `shadow-card`, фото-заглушка сверху на всю ширину (градиент `active-bg` → `surface-soft` с иконкой) у карточки маршрута. **Маршрут**: название 18px/600, «от Автора», статус-чип (радиус 8: «В пути», «Пройден · дата», «Не завершён»), числа DM Mono, прогресс у активных, звёзды оценки у пройденных. **Попутчик**: автор (аватар 36, ранг-чип, «Общие друзья»), назначение 21px, даты DM Mono, места (мини-аватары 28px + пунктирные пустые), бюджет, теги, 2 строки описания, кнопки: компактная основная + ghost. Состояния кнопок: «Стать попутчиком» → «Заявка отправлена» + «Отменить» → «Вы в группе» → «Мест нет» (disabled); своя — «Моё объявление · N заявок» + «Управлять». **Достижение**: круглая медаль 44px (получено — `mustard-400` с ink, не получено — серая) + условие и прогресс. **Архетип**: карточка одной высоты (104px телефон / 156px десктоп), действие в углу, выбранная — `active-bg` и рамка. Вся карточка кликабельна одной кнопкой с `aria-label`.

**Пользователь** (`entities/user`, макет приоритетнее): тень `shadow-raised`, фон `card`. Compact: радиус 12 (`rounded-md`), аватар 44, имя 16px/600, под ним компактная пилюля ранга высотой 20; справа слот `actions` (кнопка подписки). Full: радиус 24 (`rounded-lg`), padding 20, аватар 72, имя 18px/600 заголовком, `@username` под ним, пилюля ранга высотой 32 и слот `rankSlot` с прогрессом, затем три стата (маршруты, подписчики, подписки) в сетке 3 колонки между линиями `hairline`: число DM Mono 18px/500, подпись `counter` цветом `ink-muted`, числа форматируются по языку интерфейса. Единственная ссылка/кнопка — имя (`aria-label` «Профиль {имя}»), вся карточка кликабельна через `::after`; слот `actions` — отдельный контрол поверх (`relative z-10`), его клик не открывает профиль.

### Chip

Макет приоритетнее. Чип-фильтр: пилюля (`rounded-pill`), высота 44 целиком (без области нажатия через `::before`), padding 16, рамка 1px, gap 8, текст 15px. Hover — `surface-soft`; нажатие — `scale .97`, `active-bg`, рамка `primary`; focus-visible — контур 2px `focus-ring`, смещение 2px. Выбранный: `active-bg`, рамка `primary`, `active-ink`, вес 600, слева иконка `Check` 16px (штрих 2.4); `aria-pressed`. Disabled: `disabled-bg`, рамка `hairline`, `disabled-ink`.

### Tag, Badge, CounterBadge, RankChip

Название ранга везде берётся из перевода по уровню (`useRankName` из `shared/lib/rankName`, ключи `common` `ui.rankNames.1–5`), а не из `rank.title` API.

Теги (не кликабельные): высота 28, padding 10, радиус 8, gap 6, 13px/600, иконка 14. Тона: neutral/soft, nature, mint, food, beach, mountains, city, active, line (рамка `hairline`), danger, ok, mono (DM Mono). Вариант `small` удалён.

Бейдж статуса (Badge): пилюля, высота 28, padding `0 12 0 8`, 13px/600, иконка 16, gap 6. Тона: ok (`success` на `active-bg`), idle (`ink-muted` на `surface-soft`), line (рамка), bad (`danger` на `danger-surface`).

CounterBadge: min-width 20, высота 20, padding 6, пилюля, 12px/600, кольцо 2px цвета `card`; больше 99 — «99+»; вариант `dot` 12×12; тон default — `primary`/`on-primary`, error — `danger`/`on-primary`.

RankChip: высота 32, padding `0 14 0 12`, пилюля; пропсы `level` (1–5) и `label`; 5 точек 6px (gap 3, заполненные opacity 1, остальные .3) и подпись «УР. i / 5» DM Mono 12px (`ui.rankLevel`). Цвета уровней: 1 `surface-soft`/`ink`, 2 `card`/`ink` + рамка, 3 `active-bg`/`active-ink` + рамка `primary`, 4 `primary`/`on-primary`, 5 `ink`/`canvas`.

### Avatar, AvatarGroup

Avatar: размеры 24/32/40/56/80/112 (по умолчанию 40, числовой union). Инициалы из `alt` (без фото или при ошибке загрузки): размер шрифта size*0.38, вес 600; иконка `User` size*0.58 — только если `alt` пуст. Палитра из 3 пар (`primary`/`on-primary`, `active-bg`/`active-ink`, `surface-soft`/`ink`) по хэшу `alt`. Статус `online|offline`: точка max(8, size*0.26), справа-снизу -1px, кольцо 2px `card`; online — `success`, offline — `card` + рамка 2px `ink-muted`; `aria-label` «Имя, в сети/не в сети».

AvatarGroup: размер 40, перекрытие -12px; `dense` — 32 и -8px. Чип «+N» — кнопка 44×44 (min-width), `surface-soft`, 14px/600, кольцо 2px, `aria-expanded`; по нажатию показывает всех, подпись «Свернуть» (`ui.collapse`).

### Toast

Макет приоритетнее прежнего «снэкбара». max-width 440, радиус 12, фон `card`, `shadow-raised`, padding `12 4 12 14`, gap 12. Слева круглая иконка-плашка 32px (иконка 18) по виду: ok (`success` на `active-bg`, `role=status`), bad (`danger` на `surface-soft`, `role=alert`), info (`active-ink` на `active-bg`), undo (`ink` на `surface-soft`, действие «Отменить»). Текст 14px/1.4, жирное слово вида с точкой («Готово.», «Ошибка.», «Совет.», «Удалено.») цвета вида. Кнопка действия: высота 44, подчёркнутая 14/600, пилюля, hover `surface-soft`. Закрыть: 44×44 круглая, `X` 18, `ui.closeNotification`. Автоскрытие 4000мс (6000 для bad/undo), полоса 3px снизу сжимается (отключена при reduced-motion). Провайдера/стека нет, API через `onClose`.

### Tooltip

Пузырь `ink`, текст `canvas`, радиус 8, padding `8 12`, 13px/600, line-height 1.35, max-width 220, необязательная иконка 16. Стрелка 8×8 под 45°, отступ 10px, `placement` top|bottom|left|right (по умолчанию top). Показ через 300мс при hover, сразу при focus; скрытие на mouseleave, blur, Esc. `role=tooltip`, `aria-describedby` на обёртке, opacity .12s (без анимации при reduced-motion). Реализовано через state.

### Skeleton

Фон `surface-soft` + волна-shimmer (градиент transparent → `card` → transparent, opacity .75, 1.5s infinite; keyframes в теме, отключена при reduced-motion). Радиус 8 для строк, 12 для картинок (`variant` line|image|circle). Блоки `aria-hidden`; контейнер `SkeletonGroup` — `role=status`, `aria-busy`, `sr-only` «Загрузка» (`ui.loading`).

### SectionHeader

Заголовок: мобильный 20px/600, с `md:` 28px/400, tracking -0.3. Подзаголовок 13px `ink-muted`, отступ 2. Справа готовая кнопка «Все →» (`onAll` или `href`): высота 44, padding `0 8 0 12`, 14/600, `active-ink`, `ArrowRight` 18, hover `surface-soft`, `aria-label` `ui.seeAllOf`; слот `action` — альтернатива.

### Fields

Поля и контролы форм. Поле (макет Inputs.dc.html приоритетнее): высота 52, радиус 8, фон `card`, граница `border-strong` ≥3:1 (не `hairline`), hover — граница `ink-muted`, focus — рамка `primary` 2px (граница 1px + inset-тень 1px, без смещения вёрстки), успех — рамка `success` 2px + галочка и текст, ошибка — рамка `danger` 2px + иконка и текст под полем (`role=alert`, `aria-describedby`, `aria-invalid`). Под полем зарезервирована строка 20px (подсказка/ошибка/успех), чтобы вёрстка не прыгала. Иконка слева — отступ 44, кнопки справа (очистка, глаз пароля) 44×44. Каждое необязательное поле помечено словом «необязательно».

Степпер (числовой «− N +», например число пассажиров, не шаги прогресса; макета нет, стиль по иконкам-кнопкам макета и контролам): controlled, `value`/`onChange`, `min=1`, `max=10`, `step=1` (step > 0, иначе используется 1; значение вне диапазона приводится к [min, max] через clamp для отображения и как база шага: value=0, min=1 показывает 1, «+» даёт 2).

- Подпись — как у FieldLabel (`font-bold`).
- Кнопки 44×44 (`size-11`), `rounded-pill`, рамка `border-strong` на `card`, иконка Minus/Plus 20px `ink-muted`; hover — `surface-soft`, нажатие — `active-bg`, disabled — рамка `hairline`, `disabled-bg`, `disabled-ink`; focus-visible — контур 2px `focus-ring`, смещение 3px.
- Значение `text-num-lg` (DM Mono 20px) `ink` в `output` с `aria-live=polite`. Границы min/max: кнопка получает `aria-disabled` (остаётся фокусируемой, клики игнорируются, вид disabled через `aria-disabled:`-варианты), чтобы фокус не терялся; при `disabled` у всего компонента — нативный `disabled`.
- Обёртка `role=group` с `aria-labelledby` (подпись 15px/600) или `aria-label`; кнопки названы через `field.decrease`/`field.increase`.
- Подсказка 13px `ink-muted` и ошибка 13px/600 `danger` с иконкой через `FieldHint` (ошибка `role=alert`, `aria-invalid` и `aria-describedby` на группе; при disabled ошибка скрыта).
- Высота 44px (не 52px полей) — решение: тач-таргет, совпадает с иконками-кнопками макета.

Чекбокс (макет Controls.dc.html приоритетнее): строка целиком кликабельна, высота ≥44, подпись 15px, отступ 12 между рамкой и подписью, левый отступ 4. Рамка 24×24, радиус 8 (`rounded-sm`), граница 2px: выкл — `border-strong` на `card`, hover — `ink`; вкл/неопределён — `primary` + иконка Check/Minus 16px штрих 3 цвета `on-primary`; ошибка (только без галочки) — `danger` + строка 13px/600 с иконкой; disabled — `hairline` на `disabled-bg` (вкл — заливка `hairline`), подпись `disabled-ink`. Hover — ореол `0 0 0 8px surface-soft`, нажатие — `0 0 0 10px active-bg` и scale .92 (.15s, без анимации при reduced-motion); focus-visible — контур 2px `focus-ring` со смещением 3px вокруг рамки. Строка ошибки чекбокса без левого отступа.

Радио (круг — исключение для `rounded-full`, как и точка; остальные скругления только токены): те же строка, высота ≥44, подпись 15px, отступ 12 и левый отступ 4, что у чекбокса. Круг 24, `rounded-full`, граница 2px; точка 12 (`size-3`) `primary` при выборе. Состояния: выкл — `border-strong` на `card`, hover — `ink`; выбран — рамка `primary` + точка `primary`; ошибка группы — рамка `danger` только у невыбранных; disabled — рамка `hairline` на `disabled-bg`, точка `hairline`, подпись `disabled-ink`. Hover-ореол, нажатие (scale .92), reduced-motion и focus-visible — как у чекбокса. Группа: `role=radiogroup` с `aria-label` или видимой подписью (`aria-labelledby`), вертикальная раскладка, один `name` (стрелки переключают нативно). Ошибка группы: `aria-invalid` и `aria-describedby` на группе, одна строка 13px/600 с иконкой `CircleAlert` под группой (`role=alert`, без левого отступа); при disabled не показывается.

Тумблер (макет Controls.dc.html приоритетнее): `role=switch`, строка и подпись как у чекбокса (высота ≥44, подпись 15px/400, отступ 12, отступ 0 4). Трек 52×32 (`rounded-pill`), граница 2px; бегунок 24×24 круглый, абсолютно сверху 2px, слева 2px (выкл) / 22px (вкл), сдвиг .15s (без анимации при reduced-motion). Выкл: рамка `border-strong`, фон трека `surface-soft` (не `card`), бегунок `ink-muted`, без галочки. Вкл: рамка и фон `primary`, бегунок `on-primary` с галочкой 14px (штрих 3.2, круглые окончания) цвета `primary`. Disabled: рамка `hairline`, фон `disabled-bg`, бегунок `disabled-ink`, галочка `disabled-bg`, подпись `disabled-ink`, без hover и нажатия. Hover — ореол `0 0 0 8px surface-soft` без смены рамки; нажатие — `0 0 0 10px active-bg` и scale .92; focus-visible — контур 2px `focus-ring`, смещение 3px, на треке. Ошибки у тумблера нет.

Подсказки городов и места — `listbox` с кнопками 44px. Группы-секции формы: карточки на `canvas`, внутри поля на `canvas`-подложке для заметной границы.

### Остальные компоненты shared/ui

Chip, Tag, Badge, CounterBadge, RankChip, Avatar, AvatarGroup, Toast, Tooltip, Skeleton, SectionHeader сверены с макетом (см. разделы выше). Tabs, Modal, EmptyState, ProgressBar проверены по общим правилам (тач 44, focus 2px со смещением 2px, reduced-motion). Select приведён к полям: высота 52, радиус 8 (`rounded-sm`), не 48/10; состояния через `fieldStateClasses` (focus 2px, error, disabled), пропсы `error`/`hint` с `aria-invalid`/`aria-describedby`, lucide `ChevronDown`.

### Пост (PostCard)

Карточка `card`, радиус `lg` 24, `shadow-raised` (по макету, вместо `shadow-card` и радиуса 12 из правила Cards). «Поле» в макете = `card`. Шапка: Avatar 40, имя 14/600 (line-height 1.3), под ним строка «Ранг · время» 12px `ink-muted` (line-height 1.4, без RankChip; время — `Intl.RelativeTimeFormat`); справа кнопка «Ещё» 44×44 (`onMoreClick` или `moreSlot`). Текст длиннее 110 символов обрезается, кнопка «ещё/свернуть» высотой 44 (`aria-expanded`, `aria-controls`). Ряд действий: кнопки h44, счётчики DM Mono.

Порядок блоков: шапка, фото, текст, чип места, действия; gap 12, отступы карточки 16 16 8. Шапка: gap 10, колонка имя/«ранг · время» без gap. Кнопка «Ещё» рисуется только при `onMoreClick`; `moreSlot` выводится рядом и без неё. Чип места: h28, `rounded-sm` 8, 13/600, иконка MapPin 14, фон `surface-soft` (по макету: отступы 8/10, gap 6). Состояния: лайк `like-bg`/`like`, сохранение `active-bg`/`active-ink`. `aria-label` зависит от состояния: «Нравится, N лайков / Снять лайк, N лайков» и «Сохранить / Убрать из сохранённых»; счётчик лайков с `aria-live=polite`. Стрелки карусели — `IconButton tone="onScrim"` (без `!`-переопределений); неактивные слайды `aria-hidden` + `inert`. Modal рендерится порталом в `document.body` и гасит всплытие клика (`stopPropagation`), чтобы клики в просмотре не доходили до карточки.

Мозаика фото: блок h-60 `rounded-md`, сетка 2fr/1fr; одно фото занимает весь блок; при 2 фото второе занимает всю правую колонку (`row-span-2`); «+N» 18/600 `on-scrim` на `scrim`. Просмотр фото: Modal `variant="fullscreen"` на `scrim-strong`, текст и иконки `on-scrim`, карусель на scroll-snap, стрелки с `md`, счётчик «2 / 7» DM Mono с `aria-live=polite`, стрелки влево/вправо на клавиатуре.

### Rating

Звёзды оценки: пользовательская оценка — `primary` (светлая лес, тёмная светлый лес); пустые — контур `border-strong`; кнопки 36×44, `role=radiogroup` + `role=radio` с `aria-label` «N из 5». Фактический рейтинг других — звезда `mustard-ink` + число DM Mono. Прогресс: трек `surface-soft` 6px (10px в ранге), заливка `primary`, `role=progressbar` с aria-valuenow; рядом всегда число. Кольцевая шкала сводки — SVG, штрих 8px `primary` по треку `surface-soft`.

### Sheet

Нижняя шторка (телефон) и модалка (десктоп): `card`, радиус 12 сверху (модалка со всех сторон), `shadow-raised`, под ними `scrim`; шторка с «ручкой» 40×4. Боковой drawer 300px: правые углы `radius-lg` 24, пункты высотой ≥52 с иконкой, метой справа (DM Mono). Поведение: `role=dialog aria-modal`, фокус внутрь при открытии, focus-trap, Esc закрывает, фокус возвращается на открывавшую кнопку (логотип JolTap для drawer). Анимация drawer .22s, при `prefers-reduced-motion` отключена.

### Tabs

Вкладки-подчёркивание («Для тебя / Друзья», «Активные / Пройденные»): `role=tablist`, высота 48, текст 15px, неактивная 400 `ink-muted`, активная 600 `ink`; линия `primary` 2px только под текстом (`px-0.5`), без линии на всю ширину. Нижнюю `hairline`-границу и sticky задаёт обёртка (FeedTabs: `top-14` на мобильной под MobileTopBar, `lg:top-18`). Сегмент-контрол (свободные места, «Все / Мои / Мои заявки»): трек `surface-soft`, выбранный сегмент `card` + `shadow-card`, `role=radiogroup`.

### Textarea

Многострочное поле (макет приоритетнее токена `rounded-field` 10): радиус 8 (`rounded-sm`), как у всех полей формы (Input, Select, DatePicker). `min-height` 104, padding 14/16, `line-height` 1.5, `resize-y`, `maxlength` по умолчанию 1000. Состояния как у поля (`fieldStateClasses`). Нижняя строка: слева подсказка/ошибка/успех (`FieldHint`, резерв 20px), справа счётчик `N / max` (обычный шрифт, не mono, 13px `text-body-sm`, `ink-muted`, `aria-hidden`). «Необязательно» (с заглавной, ключ `field.optionalCapital`) — не рядом с подписью, а слева в нижней строке, когда нет подсказки/ошибки/успеха (сообщение приоритетнее). Нижняя строка: `flex`, `justify-between`. Счётчик обновляется только при вводе (`form.reset` его не сбросит).

### SearchInput

Поле поиска (макет приоритетнее): пилюля (`rounded-pill`), высота 44, фон `surface-soft`, без рамки, лупа слева (lucide `Search` 20px, `ink-muted`), отступы `pl-[46px] pr-12`. Шрифт 16px (`text-base`), а не 15px макета: иначе iOS Safari зумит страницу при фокусе. Кнопка очистки (`X` 14px) видна только при непустом значении и не disabled: визуально 28px, пилюля на `card`, область нажатия 44×44 через `::before`. Подпись `sr-only` (по умолчанию `field.search`), `type=search`, нативный крестик скрыт. Focus — кольцо `focus-ring` 2px. Esc и debounce не реализованы.

### MobileTopBar

Мобильная шапка (макет `Home-mobile-v2`), виджет `widgets/mobile-top-bar`, `lg:hidden`, sticky `top-0`. Высота 56, `surface`, отступы `0 4px 0 16px`. Слева лого «JolTap» (`text-logo`, ссылка на `/`, h44, `px-2`, `-ml-2`, радиус 12). Справа две круглые кнопки 44×44: колокольчик (CounterBadge, пока заглушка 5) и кубок → `/rating`; иконки 24, stroke 1.8, `:active` — `surface-soft`.

### HomeSidebarRight

Колонка `sticky top-18`, `max-h` = высота окна минус шапка, внутренний скролл (доходит до конца и остаётся). Карточки белые без рамки: `rounded-md`, `shadow-raised`, padding `14 12 14 20`, gap 12. Заголовок `card-title` + ссылка «Все →» (`active-ink`, ArrowRight 14). Топ путешественников: 3 строки, номер, Avatar 32, имя «Данияр С.», `RankChip xs` залитый. Попутчики: 2 строки, квадратная кнопка 32px `rounded-field` «Предложить»/«Предложено» (`aria-pressed`). Маршруты: 3 строки, превью 44px (мини-график), название, ★ рейтинг · «Следовали N».

### Header

Десктопная шапка (макет `Header.dc.html`), виджет `widgets/header`, видна с `lg` (`hidden lg:block`); на мобильной ширине навигация — BottomTabBar. Высота 72, фон `surface`, нижняя граница `hairline`, контейнер `max-w-app` (`--container-app` 1280), `px-8`, `gap-6`. Слева лого (знак + «Jol» `primary` и «Tap» `accent`, `font-extrabold`): токен `text-logo` (22px, line-height 1.2, 600, letter-spacing −0.2px). Поиск 260×40 (`SearchInput size="sm"`, `rounded-field`, лупа 18, крестик 28); submit → `/search?q=`. Навигация (Лента, Попутчики, Маршруты, Друзья, Рейтинг): h40 `rounded-field` `px-2.25`, активная `active-bg`/`active-ink` (`aria-current=page`), hover `surface-soft`. Справа: переключатель языка (кнопка h40, рамка `hairline`, `rounded-field`, Globe + RU + ChevronDown; listbox w200, p6, радиус 12, опция h40 радиус 8, выбранная `active-bg`/`active-ink` + галочка; ~98×40), переключатель темы (40 квадрат `rounded-field` с рамкой, Moon/Sun), колокольчик (IconButton bordered lg + CounterBadge 18px, кольцо `surface`), «+» (40 квадрат `rounded-field`, `mustard-400`/`ink`, hover в макете не задан) → `/routes/new` (реализован как `IconButton` со ссылкой `to`), профиль (h52, `rounded-field`, Avatar 40, имя 14/600, `@username` + RankChip `xs` h18 `rounded-xs` с `amber` (токены `rank-amber-bg`/`rank-amber-ink`) с названием ранга либо «· без ранга» + HelpCircle 14 «Как получить ранг?», ChevronDown 16 `ink-muted`; ~278×52, без ранга ~219×52) → `/profile`. Дополнения к макету: пункт «Маршруты» (`/routes`) не активен на `/routes/new`, активен на `/routes/:id`; в ссылке профиля есть sr-only текст «Открыть профиль» (a11y); высота профиля через токен `h-13`, поиск `w-65`.
Вместо произвольных значений используются штатные шкалы Tailwind: `h-18` (72px), `h-4.5` (18px), `top-2.75` (11px).
Новые пропсы shared: `IconButton size="lg"`, `shape="round"`, `variant="bordered" | "accent"`; `RankChip size="xs"`; `SearchInput size="sm"`. `UserDto.rank` может быть `null` (пользователь без ранга); текущий пользователь — `GET /users/me`.

### Raw component dimensions

Разовые размеры в компонентах shared/ui, не вынесенные в токены: Toast `bottom-[92px]` (над нижней навигацией), `max-w-[440px]`, прогресс `h-[3px]`; Tooltip `max-w-[220px]`, `duration-[120ms]`; Chip `active:scale-[.97]`; Tabs `border-b-[3px]`.
