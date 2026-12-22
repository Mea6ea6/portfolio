// All projects shown on the site. Only public repositories are listed.
// Screenshots live in public/projects/<id>/ and are described in shots.ts.
export type Lang = "en" | "ru";
export type L = Record<Lang, string>;
export type Kind = "app" | "multipage" | "landing" | "course";

export interface Project {
  id: string;
  name: string;
  kind: Kind;
  /** One line for the card. */
  tagline: L;
  /** A few sentences for the popup. */
  about: L;
  stack: string[];
  repo: string;
  live?: string;
  /** Extra links (label key is a plain dictionary-free proper noun, so it stays untranslated). */
  download?: string;
  /** Bullet list, used by the featured project only. */
  highlights?: L[];
}

const gh = (name: string) => `https://github.com/Mea6ea6/${name}`;
const pages = (name: string) => `https://mea6ea6.github.io/${name}/`;
const mockup: L = {
  en: "Educational layout mockup, not affiliated with the brand it imitates; all text, numbers and addresses are placeholders.",
  ru: "Учебный макет, не связан с брендом, на который он похож; все тексты, числа и адреса — заглушки.",
};
const withMockup = (l: L): L => ({ en: `${l.en} ${mockup.en}`, ru: `${l.ru} ${mockup.ru}` });

/** The one featured project (own block, not in the grid). */
export const featured: Project = {
  id: "lectern",
  name: "Lectern",
  kind: "app",
  tagline: {
    en: "A calm, offline file viewer for the classroom.",
    ru: "Спокойный офлайн-просмотрщик файлов для аудитории.",
  },
  about: {
    en: "Lectern opens presentations, PDFs, documents, spreadsheets, photos, video and more straight from a flash drive, or runs as an installable app. It was built for classroom computers and touch boards, where you cannot install anything: one HTML file and a folder, no account, no internet. Files are read locally in the browser and never uploaded.",
    ru: "Lectern открывает презентации, PDF, документы, таблицы, фото, видео и многое другое прямо с флешки или работает как устанавливаемое приложение. Сделан для компьютеров и интерактивных досок в аудиториях, где ничего нельзя установить: один HTML-файл и папка, без аккаунта и интернета. Файлы читаются прямо в браузере и никуда не загружаются.",
  },
  highlights: [
    { en: "One viewer for presentations, PDF, documents, spreadsheets, photos (including HEIC), video, audio, books and archives.", ru: "Один просмотрщик для презентаций, PDF, документов, таблиц, фото (включая HEIC), видео, аудио, книг и архивов." },
    { en: "Read-only and private: nothing is uploaded, a student's file can't be changed by accident.", ru: "Только чтение и приватность: ничего не загружается, файл студента нельзя случайно изменить." },
    { en: "Built for touch boards: large targets, swipe, immersive full screen, pen and marker over any page.", ru: "Сделан для сенсорных досок: крупные элементы, свайпы, полноэкранный режим, перо и маркер поверх любой страницы." },
    { en: "Presenter view, speaker notes, laser pointer, timer, queue and bookmarks.", ru: "Режим докладчика, заметки, лазерная указка, таймер, очередь и закладки." },
    { en: "Black-and-white Swiss style with the Inter typeface, light and dark glass themes, installable offline PWA.", ru: "Чёрно-белый швейцарский стиль, шрифт Inter, светлая и тёмная стеклянные темы, устанавливаемое офлайн-PWA." },
  ],
  stack: ["Vanilla JavaScript", "PWA", "Service Worker", "Python build scripts", "Vercel"],
  repo: gh("lectern"),
  live: "https://lectern-wheat.vercel.app",
  download: "https://github.com/Mea6ea6/Lectern/raw/main/downloads/Lectern-v1.0.0.zip",
};

export const projects: Project[] = [
  {
    id: "soulflow", name: "SoulFlow", kind: "app",
    tagline: { en: "Local-first workspace for psychologists, encrypted in the browser.", ru: "Локальное рабочее место психолога с шифрованием в браузере." },
    about: {
      en: "A pet-project single-page app for a practitioner who keeps client records, sessions and notes on their own device. There is no backend: data lives in IndexedDB, encrypted with a key derived from a master password. It has a client list, a calendar, a rich-text document editor with templates, export to TXT/PDF/DOCX and four interface languages. Not a certified medical product.",
      ru: "Личный проект: одностраничное приложение для практика, который хранит карточки клиентов, сессии и заметки на своём устройстве. Бэкенда нет: данные лежат в IndexedDB и шифруются ключом из мастер-пароля. Есть список клиентов, календарь, редактор документов с шаблонами, экспорт в TXT/PDF/DOCX и четыре языка интерфейса. Не сертифицированный медицинский продукт.",
    },
    stack: ["React 19", "TypeScript", "Vite", "Tailwind CSS", "TipTap", "Dexie / IndexedDB", "Web Crypto"],
    repo: gh("soulflow"), live: "https://soulflow-six.vercel.app",
  },
  {
    id: "wishlist", name: "Wishlist", kind: "app",
    tagline: { en: "A gift wishlist with anonymous booking, glass UI and light/dark themes.", ru: "Вишлист с анонимной бронью, стеклянным интерфейсом и светлой/тёмной темой." },
    about: {
      en: "A small, build-free wishlist site: gift cards with descriptions, filters and popups that fly out of the tapped card with a 3D tilt. Gifts can be booked anonymously so two friends never buy the same thing (a tiny serverless API on Vercel). Includes a live birthday countdown and respects reduced motion. This portfolio reuses its visual style.",
      ru: "Небольшой сайт-вишлист без сборки: карточки подарков с описанием, фильтры и попапы, которые вылетают из нажатой карточки с 3D-наклоном. Подарки можно бронировать анонимно, чтобы два друга не купили одно и то же (небольшое serverless API на Vercel). Есть живой отсчёт до дня рождения, уважает настройку «уменьшить движение». Этот портфолио-сайт использует его стиль.",
    },
    stack: ["HTML", "CSS", "JavaScript (ES modules)", "Vercel Functions", "Vercel Blob"],
    repo: gh("wishlist"), live: "https://mea6ea6.github.io/wishlist/",
  },
  {
    id: "vipawn", name: "VIPAWN", kind: "multipage",
    tagline: { en: "Six linked pages of a fictional luxury pawn shop and marketplace.", ru: "Шесть связанных страниц вымышленного ломбарда-маркетплейса." },
    about: {
      en: "A layout and interaction practice project: home, market, product, cart, pawn and profile pages built from a design mockup. It has a burger menu, filters, a layaway popup with a months dropdown, a cart with a card-input mask and a multi-step pawn flow. No backend: forms do not submit. Educational mockup, not affiliated with any brand.",
      ru: "Практика вёрстки и интерактива: главная, каталог, товар, корзина, залог и профиль по дизайн-макету. Бургер-меню, фильтры, попап рассрочки, корзина с маской ввода карты и пошаговый сценарий залога. Бэкенда нет: формы не отправляются. Учебный макет, не связан с брендами.",
    },
    stack: ["HTML5", "CSS3", "BEM", "Vanilla JS"],
    repo: gh("vipawn"), live: pages("vipawn"),
  },
  {
    id: "vipawn-mockup", name: "VIPAWN Mockup", kind: "landing",
    tagline: { en: "The earlier one-page version of the VIPAWN pawn-shop catalog.", ru: "Ранняя одностраничная версия каталога ломбарда VIPAWN." },
    about: {
      en: "One landing/catalog page of a fictional luxury pawn shop, built from a design mockup: floating navbar, search panel, promo cards, a product grid and log-in / register popups in vanilla JS. Desktop-first. Later grew into the multi-page VIPAWN project. Educational mockup.",
      ru: "Одна страница-каталог вымышленного ломбарда по дизайн-макету: плавающая навигация, панель поиска, промо-карточки, сетка товаров и попапы входа и регистрации на чистом JS. Сначала десктоп. Позже выросла в многостраничный VIPAWN. Учебный макет.",
    },
    stack: ["HTML5", "CSS3", "BEM", "Vanilla JS"],
    repo: gh("vipawn-mockup"), live: pages("vipawn-mockup"),
  },
  {
    id: "expi", name: "EXPI", kind: "multipage",
    tagline: { en: "Startups and vacancies platform: list page with filters and sign-in pages.", ru: "Платформа стартапов и вакансий: список с фильтрами и страницы входа." },
    about: {
      en: "A layout practice project for a fictional platform where startups publish projects and open vacancies. Three pages from a design mockup: the startups list with a filter sidebar and project cards, plus log-in and sign-in forms. Dropdowns work in vanilla JS; the data is static and the forms do not submit. Desktop layout only.",
      ru: "Практика вёрстки для вымышленной платформы, где стартапы публикуют проекты и вакансии. Три страницы по макету: список стартапов с боковыми фильтрами и карточками, формы входа и регистрации. Выпадающие списки на чистом JS; данные статичны, формы не отправляются. Только десктопная вёрстка.",
    },
    stack: ["HTML5", "CSS3", "BEM", "Vanilla JS"],
    repo: gh("expi"), live: pages("expi"),
  },
  {
    id: "apple-sold-out", name: "AppleSoldOut", kind: "landing",
    tagline: { en: "Landing for an iPhone buyback service with tabs, templates and a slider.", ru: "Лендинг сервиса выкупа iPhone с вкладками, шаблонами и слайдером." },
    about: {
      en: "A practice landing page for a fictional iPhone buyback and exchange service. Besides the layout it practises component-style vanilla JavaScript: model cards are rendered from data through HTML templates, with tabs for each generation, an FAQ slider and a burger menu. Prices are placeholders. Not affiliated with Apple.",
      ru: "Учебный лендинг вымышленного сервиса выкупа и обмена iPhone. Кроме вёрстки — компонентный подход на чистом JS: карточки моделей рендерятся из данных через HTML-шаблоны, есть вкладки по поколениям, слайдер FAQ и бургер-меню. Цены — заглушки. Не связан с Apple.",
    },
    stack: ["HTML5 templates", "CSS3", "BEM", "Vanilla JS"],
    repo: gh("apple-sold-out"), live: pages("apple-sold-out"),
  },
  {
    id: "crypto-simple-swap", name: "Simple Swap", kind: "landing",
    tagline: { en: "Crypto exchange mockup with a converter and demo order dialogs.", ru: "Макет крипто-обменника с конвертером и демо-окнами заказа." },
    about: withMockup({
      en: "The most JavaScript-heavy of the crypto mockups: panels with nine selectable coins and amount inputs, converter logic, order dialogs built with the native dialog element and a how-it-works section.",
      ru: "Самый насыщенный JavaScript среди крипто-макетов: панели с девятью монетами и полями суммы, логика конвертера, окна заказа на нативном dialog и блок «как это работает».",
    }),
    stack: ["HTML5", "CSS3", "BEM", "Vanilla JS", "dialog", "jQuery"],
    repo: gh("crypto-simple-swap"), live: pages("crypto-simple-swap"),
  },
  {
    id: "crypto-terium", name: "Terium", kind: "landing",
    tagline: { en: "Crypto swap page with a tabbed price chart and a two-way converter.", ru: "Страница обмена с графиком по вкладкам и конвертером в обе стороны." },
    about: withMockup({
      en: "A swap page for a fictional TERR/USDT pair: a price chart card whose 5m/15m/1h/1d tabs switch between prepared SVG charts, a converter that works both ways at a fixed rate, and a token promo block.",
      ru: "Страница обмена вымышленной пары TERR/USDT: карточка с графиком, вкладки 5м/15м/1ч/1д переключают заготовленные SVG-графики, конвертер работает в обе стороны по фиксированному курсу, промо-блок токена.",
    }),
    stack: ["HTML5", "CSS3", "BEM", "Vanilla JS"],
    repo: gh("crypto-terium"), live: pages("crypto-terium"),
  },
  {
    id: "crypto-beastbot", name: "BeastBot", kind: "landing",
    tagline: { en: "Dark animated landing in English and Russian, SCSS and scroll animations.", ru: "Тёмный анимированный лендинг на английском и русском, SCSS и анимации при скролле." },
    about: {
      en: "A marketing landing for an imaginary NFT-purchase bot, made to practise responsive layout, SCSS and scroll animations (WOW.js, animate.css). Two language versions with a header switch, benefits, how it works, demo pricing tiers and a call to action. There is no real product behind it.",
      ru: "Маркетинговый лендинг вымышленного бота для покупки NFT: практика адаптивной вёрстки, SCSS и анимаций при скролле (WOW.js, animate.css). Две языковые версии с переключателем, преимущества, как это работает, демо-тарифы и призыв к действию. Реального продукта нет.",
    },
    stack: ["HTML5", "SCSS", "BEM", "WOW.js", "animate.css"],
    repo: gh("crypto-beastbot"), live: pages("crypto-beastbot"),
  },
  {
    id: "crypto-magic-eden", name: "Magic Eden", kind: "landing",
    tagline: { en: "NFT marketplace home: ticker, multi-level sidebar and a featured launch.", ru: "Главная NFT-маркетплейса: тикер, многоуровневое меню и блок запуска." },
    about: withMockup({
      en: "A homepage recreation with a scrolling market-stats ticker (a vertical carousel on narrow screens), a collapsible sidebar with six dropdown menus, sticky header and a featured launch card with a progress bar.",
      ru: "Воссоздание главной: бегущий тикер статистики (вертикальная карусель на узких экранах), сворачиваемое меню с шестью выпадающими разделами, липкая шапка и карточка запуска с прогресс-баром.",
    }),
    stack: ["HTML5", "CSS3", "BEM", "JavaScript", "jQuery", "Slick"],
    repo: gh("crypto-magic-eden"), live: pages("crypto-magic-eden"),
  },
  {
    id: "crypto-doge", name: "Doge", kind: "landing",
    tagline: { en: "Dogecoin-themed one-page landing with a calculator and demo QR cards.", ru: "Лендинг на тему Dogecoin с калькулятором и демо-QR." },
    about: withMockup({
      en: "A dark one-page landing: hero with 3D coin artwork, a sample rate table, demo QR cards for three networks, how-it-works, an amount multiplier and a closing banner. Local fonts, responsive down to 350 px.",
      ru: "Тёмный одностраничный лендинг: первый экран с 3D-монетой, таблица курсов, демо-QR для трёх сетей, как это работает, множитель суммы и финальный баннер. Локальные шрифты, адаптив до 350 px.",
    }),
    stack: ["HTML5", "CSS3", "BEM", "Vanilla JS"],
    repo: gh("crypto-doge"), live: pages("crypto-doge"),
  },
  {
    id: "crypto-shib", name: "SHIB", kind: "landing",
    tagline: { en: "Shiba-themed coin landing with FAQ, calculator and copy-to-clipboard fields.", ru: "Лендинг монеты на тему Shiba: FAQ, калькулятор и копирование в буфер." },
    about: withMockup({
      en: "A sibling of the Doge mockup written in SCSS: neon artwork, price list, demo QR cards, a calculator, an FAQ with five questions, and address fields that copy to the clipboard on click.",
      ru: "Родственник макета Doge на SCSS: неоновая графика, список цен, демо-QR, калькулятор, FAQ из пяти вопросов и поля адресов с копированием по клику.",
    }),
    stack: ["HTML5", "SCSS", "BEM", "Vanilla JS"],
    repo: gh("crypto-shib"), live: pages("crypto-shib"),
  },
  {
    id: "crypto-aptos", name: "Aptos", kind: "landing",
    tagline: { en: "Wallet-app landing with a native dialog settings popup.", ru: "Лендинг кошелька с попапом настроек на нативном dialog." },
    about: withMockup({
      en: "A single-page wallet landing: welcome hero, key-features list and a Settings popup built on the native dialog element with six toggle chips. Responsive from 1440 px to 320 px, BEM throughout.",
      ru: "Одностраничный лендинг кошелька: приветствие, список возможностей и попап настроек на нативном dialog с шестью переключаемыми чипами. Адаптив от 1440 до 320 px, везде BEM.",
    }),
    stack: ["HTML5", "CSS3", "BEM", "Vanilla JS"],
    repo: gh("crypto-aptos"), live: pages("crypto-aptos"),
  },
  {
    id: "crypto-phantom", name: "Phantom", kind: "landing",
    tagline: { en: "Wallet-app landing with a phone preview and a custom font.", ru: "Лендинг кошелька с превью телефона и собственным шрифтом." },
    about: withMockup({
      en: "A welcome hero, a phone mock-up with placeholder collectibles and a key-features list with icon cards. Practice in responsive layout, BEM and a self-hosted font.",
      ru: "Приветственный экран, макет телефона с коллекционными карточками-заглушками и список возможностей с иконками. Практика адаптивной вёрстки, BEM и локального шрифта.",
    }),
    stack: ["HTML5", "CSS3", "BEM"],
    repo: gh("crypto-phantom"), live: pages("crypto-phantom"),
  },
  {
    id: "crypto-serum", name: "Serum", kind: "landing",
    tagline: { en: "NFT collection landing: about, collection, steps and a closing section.", ru: "Лендинг NFT-коллекции: о проекте, коллекция, шаги и финальный блок." },
    about: withMockup({
      en: "A landing for a fictional NFT drop with an about block, an Explore the Collection block, numbered step-by-step instructions and a closing section with a back-to-top button.",
      ru: "Лендинг вымышленного NFT-дропа: блок «о проекте», «Explore the Collection», пронумерованные шаги и финальный раздел с кнопкой «наверх».",
    }),
    stack: ["HTML5", "CSS3", "BEM"],
    repo: gh("crypto-serum"), live: pages("crypto-serum"),
  },
  {
    id: "crypto-solscan-1", name: "Solscan vol. 1", kind: "landing",
    tagline: { en: "Solana NFT claim page, first take: cards, gradient buttons, SVG art.", ru: "Страница клейма Solana NFT, первая версия: карточки, градиентные кнопки, SVG." },
    about: withMockup({
      en: "The first of two takes on the same design: header, intro card, a wallet-connection demo section, how-it-works cards and a closing block. Buttons are visual only.",
      ru: "Первая из двух версий одного дизайна: шапка, вводная карточка, демо-блок подключения кошелька, карточки «как это работает» и финальный блок. Кнопки только визуальные.",
    }),
    stack: ["HTML5", "CSS3", "BEM"],
    repo: gh("crypto-solscan-1"), live: pages("crypto-solscan-1"),
  },
  {
    id: "crypto-solscan-2", name: "Solscan vol. 2", kind: "landing",
    tagline: { en: "Second take on the Solana NFT page, with a large hero headline.", ru: "Вторая версия страницы Solana NFT с крупным заголовком." },
    about: withMockup({
      en: "Compared with vol. 1 it adds a large hero headline and tighter responsive rules (breakpoints from 1320 to 480 px). Gradient buttons and SVG artwork.",
      ru: "По сравнению с первой версией добавлен крупный заголовок и более аккуратный адаптив (брейкпоинты от 1320 до 480 px). Градиентные кнопки и SVG-графика.",
    }),
    stack: ["HTML5", "CSS3", "BEM"],
    repo: gh("crypto-solscan-2"), live: pages("crypto-solscan-2"),
  },
  {
    id: "mesto", name: "Mesto", kind: "course",
    tagline: { en: "Photo-card app in vanilla JS with classes, Webpack and an API.", ru: "Приложение с фото-карточками на чистом JS: классы, Webpack и API." },
    about: {
      en: "A Yandex Practicum project: edit your profile and avatar, add and delete photo cards, like them and open a photo in a popup. Written with OOP classes (Api, Card, FormValidator, Popup…), form validation, Webpack 5 and Babel; talks to the course's shared API.",
      ru: "Проект Яндекс Практикума: редактирование профиля и аватара, добавление и удаление фото-карточек, лайки и просмотр фото в попапе. Написан на ООП-классах (Api, Card, FormValidator, Popup…), с валидацией форм, Webpack 5 и Babel; работает с общим API курса.",
    },
    stack: ["JavaScript (classes)", "Webpack 5", "Babel", "PostCSS", "REST API"],
    repo: gh("mesto"), live: pages("mesto"),
  },
  {
    id: "react-mesto", name: "React Mesto", kind: "course",
    tagline: { en: "Mesto rebuilt in React with routing, login and a protected page.", ru: "Mesto на React: роутинг, вход и защищённая страница." },
    about: {
      en: "The second stage of the Mesto course project: the same app rebuilt as React components with sign-up and sign-in pages, a protected main route, JWT in localStorage and the current user shared through React Context. A learning project.",
      ru: "Второй этап учебного проекта Mesto: то же приложение на React-компонентах со страницами регистрации и входа, защищённым маршрутом, JWT в localStorage и текущим пользователем через React Context. Учебный проект.",
    },
    stack: ["React 18", "React Router 6", "Vite", "ESLint", "BEM"],
    repo: gh("react-mesto"),
  },
  {
    id: "express-mesto-gha", name: "Express Mesto API", kind: "course",
    tagline: { en: "Backend of Mesto: Express, MongoDB, JWT in an httpOnly cookie.", ru: "Бэкенд Mesto: Express, MongoDB, JWT в httpOnly-куке." },
    about: {
      en: "The backend part of the Mesto course project, with no UI. Sign-up and sign-in with bcrypt-hashed passwords, JWT in an httpOnly cookie, auth middleware, users and cards endpoints, Joi request validation, centralized error handling, winston logs, helmet and a CORS allow-list.",
      ru: "Серверная часть учебного проекта Mesto, без интерфейса. Регистрация и вход с bcrypt-хешами, JWT в httpOnly-куке, middleware авторизации, эндпоинты пользователей и карточек, валидация Joi, централизованная обработка ошибок, логи winston, helmet и белый список CORS.",
    },
    stack: ["Node.js", "Express", "MongoDB", "Mongoose", "JWT", "Joi"],
    repo: gh("express-mesto-gha"),
  },
  {
    id: "react-mesto-api-full-gha", name: "Mesto Full-stack", kind: "course",
    tagline: { en: "React frontend and Express API combined in one monorepo.", ru: "React-фронтенд и Express API в одном монорепозитории." },
    about: {
      en: "The final stage of the Mesto course project: the React frontend and the Express + MongoDB API in a monorepo, with registration, login and per-user cards. The original course deployment is no longer online, so this one is source only.",
      ru: "Финальный этап учебного проекта Mesto: React-фронтенд и API на Express + MongoDB в монорепозитории, с регистрацией, входом и карточками пользователя. Исходное развёртывание курса больше не работает, поэтому здесь только код.",
    },
    stack: ["React 18", "Vite", "Node.js", "Express", "MongoDB", "JWT"],
    repo: gh("react-mesto-api-full-gha"),
  },
  {
    id: "how-to-learn", name: "How to learn", kind: "course",
    tagline: { en: "Long-read about learning methods, built from a design mockup.", ru: "Лонгрид о методах обучения по дизайн-макету." },
    about: {
      en: "A layout practice project from the Yandex Practicum course: a long-read about modern learning approaches (Barbara Oakley, the Feynman method, Josh Kaufman, Salman Khan) with semantic HTML, Grid, Flexbox and nested BEM folders. Static, no JavaScript; desktop layout only.",
      ru: "Практика вёрстки из курса Яндекс Практикума: лонгрид о современных подходах к обучению (Барбара Оакли, метод Фейнмана, Джош Кауфман, Салман Хан) на семантическом HTML, Grid, Flexbox и вложенном BEM. Статика без JavaScript; только десктопная вёрстка.",
    },
    stack: ["HTML5", "CSS3", "BEM", "Grid"],
    repo: gh("how-to-learn"), live: pages("how-to-learn"),
  },
  {
    id: "russian-travel", name: "Russian travel", kind: "course",
    tagline: { en: "Adaptive Travel in Russia page with a photo grid and place cards.", ru: "Адаптивная страница «Путешествия по России» с фотосеткой и карточками мест." },
    about: {
      en: "An adaptive single page built from a design mockup with semantic HTML, Flexbox, Grid and BEM: a hero with a route over a photo, a 12-image grid, five place cards (Curonian Spit, Kola, Altai, Baikal, Karelia) and a banner. Breakpoints at 1023, 767 and 424 px; no JavaScript.",
      ru: "Адаптивная одностраничная вёрстка по макету на семантическом HTML, Flexbox, Grid и BEM: первый экран с маршрутом на фото, сетка из 12 изображений, пять карточек мест (Куршская коса, Кольский, Алтай, Байкал, Карелия) и баннер. Брейкпоинты 1023, 767 и 424 px; без JavaScript.",
    },
    stack: ["HTML5", "CSS3", "BEM", "Grid"],
    repo: gh("russian-travel"), live: pages("russian-travel"),
  },
];
