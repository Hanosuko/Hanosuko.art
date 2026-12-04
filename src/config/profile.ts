import type { Profile } from '@/types/profile'
import { identity } from './identity'
import { photoUrl } from '@/utils/photos'
import mytiersLogo from '@/assets/tiers/mytiers-logo.svg'
// Картинки импортируются из src/assets/: сборка даёт им хеш в имени, и браузер кеширует их на год
import bannerStatic from '@/assets/discord/banner.png'
import bannerAnimated from '@/assets/discord/banner.webp'
import decorationStatic from '@/assets/discord/decoration.png'
import decorationAnimated from '@/assets/discord/decoration-animated.avif'
import decorationAnimatedPng from '@/assets/discord/decoration-animated.png'
import clanBadge from '@/assets/discord/clan-badge.png'
import nitroGoldIcon from '@/assets/badges/icons/nitro-gold.png'
import hypesquadBrillianceIcon from '@/assets/badges/icons/hypesquad-brilliance.png'
import legacyUsernameIcon from '@/assets/badges/icons/legacy-username.png'
import questIcon from '@/assets/badges/icons/quest.png'
import lastMeadowIcon from '@/assets/badges/icons/last-meadow.png'
import orbsApprenticeIcon from '@/assets/badges/icons/orbs-apprentice.png'
import giftingPatronIcon from '@/assets/badges/icons/gifting-patron.png'
import nitroGoldCard from '@/assets/badges/nitro-gold.svg'
import orbsApprenticeCard from '@/assets/badges/orbs-apprentice.webp'
import giftingPatronCard from '@/assets/badges/gifting-patron.png'
import mytlGuildIcon from '@/assets/brands/mytl-guild.webp'
import cispracticeLogo from '@/assets/brands/cispractice.webp'
import motdImage from '@/assets/server/motd.png'
import motdLogo from '@/assets/server/logo.webp'
import motdJoinImage from '@/assets/server/motd-join.webp'
import motdJoinHighlightedImage from '@/assets/server/motd-join-highlighted.webp'
import motdTooltipImage from '@/assets/server/motd-tooltip.png'
import letsPlayIntro from '@/assets/effects/lets-play/intro.avif'
import letsPlayLoop from '@/assets/effects/lets-play/loop.avif'
// APNG грузит только Safari: у него в анимированном AVIF не работает прозрачность
import letsPlayIntroPng from '@/assets/effects/lets-play/intro.png'
import letsPlayLoopPng from '@/assets/effects/lets-play/loop.png'
import letsPlayStatic from '@/assets/effects/lets-play/static.png'
import videoHiddenPing from '@/assets/videos/9NwSDtUSyoE.webp'
import videoGladiator from '@/assets/videos/Jm5SNjsbtM8.webp'
import videoTierMontage from '@/assets/videos/HUI7aU87Nk8.webp'


export const profile: Profile = {
  // 👇 НИК, АВАТАР, «ОБО МНЕ» И АДРЕС САЙТА — в src/config/identity.ts
  identity,

  // 👇 DISCORD-ПРОФИЛЬ: аватар, баннер, украшение и клан подтягиваются по ID.
  // Статус, игры и Spotify в реальном времени — через Lanyard: зайди один раз на discord.gg/lanyard.
  // «Обо мне» — это identity.bio, после интеграций идут ссылки из social ниже.
  discord: {
    userId: '835533218869936168',
    // 👇 АВАТАР, БАННЕР, УКРАШЕНИЕ И ЗНАЧОК ТЕГА — копии из Discord в src/assets/discord/
    // (аватар — в public/discord/: его же берёт превью ссылки, см. identity.ts).
    // Discord CDN без VPN в РФ не открывается, поэтому картинки лежат у нас. Сменил аватар или
    // украшение в Discord — перекачай файл (как — в README, раздел «Discord images»)
    media: {
      avatar: identity.avatarUrl,
      banner: { static: bannerStatic, animated: bannerAnimated },
      decoration: { static: decorationStatic, animated: decorationAnimated, animatedFallback: decorationAnimatedPng },
      clanBadge,
    },
    // 👇 ТЕМА ПРОФИЛЯ NITRO — два цвета из Discord → «Тема и баннер». Убери theme — карточка станет тёмной
    theme: { primary: '#cecdc8', accent: '#000000' },
    pronouns: 'https://hanosuko.art',
    // 👇 НИК: шрифт (из src/style.css) и эффект toon — белые буквы с контуром и тенью
    nameStyle: { font: 'Almendra', effect: 'toon' },
    // 👇 ЗНАЧКИ в порядке Discord. Иконки лежат в src/assets/badges/icons/ — скачаны с
    // cdn.discordapp.com/badge-icons/<хеш>.png, хеши ищи на github.com/mezotv/discord-badges. Без этого списка — только HypeSquad и Nitro из API.
    // Подсказка при наведении как в Discord: без tooltip — тёмная с текстом label,
    // kind: 'detail' — с иконкой слева, kind: 'card' — карточка с большой картинкой (лежат в src/assets/badges/)
    badges: [
      {
        label: 'Gold Nitro, subscriber since Jan 23, 2026',
        iconUrl: nitroGoldIcon,
        tooltip: { kind: 'card', theme: 'nitro', imageUrl: nitroGoldCard, title: 'Gold', text: 'Subscriber since 1/23/26' },
      },
      { label: 'HypeSquad Brilliance', iconUrl: hypesquadBrillianceIcon },
      { label: 'Originally known as metemx7echosis#9897', iconUrl: legacyUsernameIcon },
      { label: 'Completed a Quest', iconUrl: questIcon },
      {
        label: 'Last Meadow Online: Level 44 Reached',
        iconUrl: lastMeadowIcon,
        tooltip: { kind: 'detail', title: 'Last Meadow Online', text: 'Level 44 Reached' },
      },
      {
        label: 'Orbs: Apprentice',
        iconUrl: orbsApprenticeIcon,
        tooltip: { kind: 'card', theme: 'light', imageUrl: orbsApprenticeCard, eyebrow: 'Orbs', title: 'Apprentice' },
      },
      {
        label: 'Gifting: Patron',
        iconUrl: giftingPatronIcon,
        tooltip: { kind: 'card', theme: 'dark', imageUrl: giftingPatronCard, eyebrow: 'Gifting', title: 'Patron' },
      },
    ],
    // 👇 ИНТЕГРАЦИИ (Connections) в порядке Discord. Публичного API у Discord для них нет, поэтому вручную.
    // url не указан — ник без стрелки. Цифры TikTok сверены с tiktok.com/@hanosuko 14.10.2026
    connections: [
      {
        type: 'tiktok',
        name: 'hanosuko',
        url: 'https://www.tiktok.com/@hanosuko',
        metadata: { follower_count: 6763, following_count: 97, likes_count: 463917 },
      },
      { type: 'youtube', name: 'Hanosuko', url: 'https://www.youtube.com/channel/UCOOGHlOMbu1w6lRph7bP_Jg' },
    ],
    // 👇 КАРТОЧКА СЕРВЕРА по клику на тег MyTL, как в Discord. У Discord нет открытого API для чужих
    // серверов, поэтому название, иконка, баннер и цифры — вручную; дата основания считается из ID сервера.
    // Кнопка «Go to Server» никуда не ведёт — только анимация «Maybe next time»
    guild: {
      name: 'MyTiers - Высший Стафф',
      iconUrl: mytlGuildIcon,
      banner: ['#d94d47', '#f0a092'],
      online: 3,
      members: 43,
    },
    // 👇 ЭФФЕКТ ПРОФИЛЯ «Поиграем?» (Let's Play) — анимация поверх карточки, тайминги как в Discord.
    // Файлы лежат в src/assets/effects/. Как достать другой эффект — в README, раздел «Profile Effect»
    profileEffect: {
      title: "Let's Play",
      reducedMotionSrc: letsPlayStatic,
      layers: [
        { src: letsPlayIntro, fallbackSrc: letsPlayIntroPng, start: 0, duration: 4904, zIndex: 110 },
        { src: letsPlayLoop, fallbackSrc: letsPlayLoopPng, start: 7906, duration: 4906, loop: true, loopDelay: 3000, zIndex: 100 },
      ],
    },
  },

  // 👇 ЦВЕТА ТЕМЫ — все цвета сайта берутся отсюда
  theme: {
    background: '#121212',
    surface: 'rgba(41, 41, 41, 0.55)',
    text: '#f5f5f5',
    textMuted: '#a3a3a3',
    accent: '#e5e5e5',
    glow: 'rgba(229, 229, 229, 0.35)',
  },

  // 👇 ФОН: 'gradient' — анимированный градиент, 'particles' — частицы, 'static' — однотонный
  background: {
    variant: 'static',
    // imageUrl: 'https://...', // опционально, для статичного фона-картинки
  },

  // 👇 ССЫЛКИ НА СОЦСЕТИ — встают в блок Connections после интеграций Discord. kind определяет иконку,
  // handle — ник (если не указан, берётся из ссылки). Сервисы, которые уже есть в discord.connections, пропускаются.
  social: [
    { kind: 'telegram', url: 'https://t.me/hanosuko', label: 'Telegram' },
    { kind: 'github', url: 'https://github.com/hanosuko', label: 'GitHub' },
    { kind: 'namemc', url: 'https://namemc.com/profile/Hanosuko', label: 'NameMC' },
  ],

  // 👇 КАСТОМНЫЕ ССЫЛКИ — любые произвольные. enabled: false скрывает ссылку.
  customLinks: [
    {
      title: 'Personal site',
      url: 'https://Hanosuko.art',
      description: 'this page',
      enabled: false,
    },
  ],

  // 👇 ПЕРЕКЛЮЧАТЕЛИ: true — блок виден, false — скрыт (tiers — карточка MyTiers)
  features: {
    audioPlayer: true,
    viewCounter: true,
    tiers: true,
    setup: true,
    gallery: true,
    serverStatus: true,
    videos: true,
  },

  // 👇 АУДИО-ПЛЕЕР: треки берутся автоматически из public/music/.
  // Просто положи туда песню — они появятся в плеере. Здесь только настройки поведения.
  // Включать ли музыку сразу, посетитель решает сам на заставке: кнопки «with music» и «no music».
  audio: {
    volume: 0.4,
    shuffle: false,
  },

  // 👇 БЛОК MYTIERS: тиры, ранг и скин из https://mytiers.ru/api — через кеш нашего бэкенда (/api/mytiers),
  // поэтому при падении mytiers.ru видны последние известные тиры. Сменил ник — поменяй и MYTIERS_USERNAME на сервере.
  // Меняй username на свой ник на mytiers.ru. Список китов берётся с сайта, а иконки лежат в проекте:
  // src/assets/tiers/mytiers/<slug кита>.svg (новый кит без файла получит иконку с сайта)
  mytiers: {
    username: 'Hanosuko',
    siteUrl: 'https://mytiers.ru',
    // 👇 ЦВЕТ ПЛИТКИ КАЖДОГО КИТА (ключ — slug кита из mytiers.ru/api/guilds).
    // Если кита нет в списке — плитка красится в цвет тира.
    kitColors: {
      sword: '#539eff',
      op: '#4fd1b0',
      netherpot: '#b753ff',
      dpot: '#ff5050',
      crystal: '#a96bff',
      uhc: '#e93a3d',
      mace: '#7c7c96',
      diaop: '#5375ff',
      axe: '#5cceff',
      smp: '#8d8da3',
    },
  },

  // 👇 ВКЛАДКА CISTIERS в карточке тиров. Тиры берутся из публичного API cistiers.com
  // через наш сервер (/api/cistiers): у CISTiers нет CORS, напрямую из браузера нельзя.
  // В dev отвечает сам Vite. Удали этот блок — останется только MyTiers.
  // Иконки китов — src/assets/tiers/cistiers/<slug кита>.webp, логотипы вкладок — src/assets/tiers/
  cistiers: {
    username: 'Hanosuko',
    apiUrl: '/api/cistiers',
    siteUrl: 'https://cistiers.com',
  },

  // 👇 СТАТУС MINECRAFT-СЕРВЕРА: плитка — экран «Сетевая игра» из Minecraft: заголовок, список со строкой
  // сервера (MOTD) и поиском игр в локальной сети, кнопки «Играть» и «Обновить». Если плитка низкая,
  // лишнее прячется. По клику строка выделяется рамкой, клик в любое другое место снимает выделение.
  // Наведение на строку показывает стрелку в иконке, клик по стрелке открывает siteUrl.
  // Онлайн «45/991» рисуется поверх картинки шрифтом игры (src/utils/minecraftText.ts), наведение
  // на онлайн и значок пинга показывает подсказку. Картинки лежат в src/assets/server/, как их
  // сделать — в README, раздел «Minecraft Server Status».
  // Онлайн пингует наш сервер (/api/server, раз в 30 секунд), запасной вариант — api.mcsrvstat.us.
  // Адрес для /api/server задаётся в server/minecraft.js или переменной MC_SERVER_ADDRESS. Выключить — features.serverStatus.
  server: {
    name: 'CISPractice',
    address: 'cisprac.xyz',
    siteUrl: 'https://www.cisprac.xyz',
    title: 'My Server',
    description: 'CISPractice — Minecraft PvP server',
    labels: {
      scanning: 'Поиск игр в локальной сети',
      play: 'Играть',
      refresh: 'Обновить',
    },
    motd: {
      image: motdImage,
      logo: motdLogo,
      joinImage: motdJoinImage,
      joinHighlightedImage: motdJoinHighlightedImage,
      tooltipImage: motdTooltipImage,
      tooltipText: 'dsc.gg/cisprac, t.me/cisprac',
    },
  },

  // 👇 ПАРТНЁРЫ — короткие плашки в ряд под карточкой тиров. Иконки — те же логотипы, что лежат в проекте
  partners: [
    {
      name: 'cisprac.xyz',
      url: 'https://cisprac.xyz',
      iconUrl: cispracticeLogo,
    },
    {
      name: 'mytiers.ru',
      url: 'https://mytiers.ru',
      iconUrl: mytiersLogo,
    },
  ],

  // 👇 БЛОК «MY SETUP»: плитка с фото сетапа и списком комплектующих.
  // Место и ширина плитки в бенто-сетке — в src/App.vue.
  // Фото класть в src/assets/photos/setup.webp (как пережать — в README, раздел «Photos»).
  // Добавляй/убирай пункты в specs свободно — верстка подхватит.
  setup: {
    photoUrl: photoUrl('setup.webp'),
    title: 'My Setup',
    description: 'My current PC build and peripherals.',
    specs: [
      { label: 'CPU',         value: 'Intel i3-10100F' },
      { label: 'GPU',         value: 'NVIDIA GTX 1660 SUPER 6 GB' },
      { label: 'RAM',         value: '16 GB DDR4 3200 MHz' },
      { label: 'Storage',     value: '960 GB SSD Kingston A400' },
      { label: 'Laptop',      value: 'MacBook Pro 16 M2 Pro 1 TB' },
      { label: 'Monitor',     value: '23.8" ARDOR AF24H1 180 Hz' },
      { label: 'Keyboard',    value: 'Red Square Keyrox TKL' },
      { label: 'Mouse',       value: 'VXE R1 SE+' },
      { label: 'Mousepad',    value: 'Ardor Parton Purple XL' },
      { label: 'Headset',     value: 'Fifine H16' },
      { label: 'Microphone',  value: 'Fifine K669B' },
      { label: 'Webcam',      value: 'KEYRON KQ4M3FA1 2560×1440' },
    ],
  },

  // 👇 ГАЛЕРЕЯ: плитка-бенто до 6 фото: 1-е — широкое сверху, 2-е и 3-е — квадраты слева,
  // 4-е — высокое справа (под вертикальное фото), 5-е и 6-е — нижний ряд. Раскладка сама
  // подстраивается под число фото. Фото лежат в src/assets/photos/ в WebP (как пережать — в README,
  // раздел «Photos»): так они в разы легче и кешируются на год. Фото без файла просто не показывается.
  // По клику фото открывается на весь экран. description — текст рядом с ним (перенос строки — \n),
  // пустой — фото откроется без текста
  gallery: {
    title: 'me :]',
    photos: [
      { src: photoUrl('photo1.webp'), description: 'лучшего друга с др поздравлял' },
      { src: photoUrl('photo2.webp'), description: 'подстригся и оч крутые волосы' },
      { src: photoUrl('photo3.webp'), description: 'в астрахани я на рыбалке ночное фото' },
      { src: photoUrl('photo4.webp'), description: 'с дургом из майна встретился он про' },
      { src: photoUrl('photo5.webp'), description: 'вкусное мясо пожарил' },
      { src: photoUrl('photo6.webp'), description: 'с любовью всей жизни едем на свадьбу мамы ^^' },
    ],
    // 👇 ПОЛОСА ПОД СЕТАПОМ: карточка «me :]» продолжается вниз и заворачивает под сетап.
    // Узор повторяется на каждые 7 фото — 1-е маленькое, 2-е высокое, 3-е широкое, 4-е высокое,
    // 5-е маленькое, 6-е высокое, 7-е широкое, — так что 7, 14, 21 фото закрывают ряды ровно.
    // Под высокие места лучше вертикальные фото, под широкие — горизонтальные. Для ровно 4 фото
    // своя раскладка в два ряда: 1-е вертикальное, 2-е широкое, 3-е и 4-е — квадраты друг под другом
    // справа. description — подпись при наведении и в просмотре; без него фото открывается одно.
    // position — какая часть фото видна в плитке, если та его обрезает ('center 75%' — ближе к низу)
    more: [
      { src: photoUrl('photo7.webp') },
      { src: photoUrl('photo9.webp') },
      { src: photoUrl('photo8.webp') },
      { src: photoUrl('photo11.webp') },
    ],
  },

  // 👇 ВИДЕО С YOUTUBE: первое — большое, остальные рядом. Превью лежат в src/assets/videos/
  // (так они грузятся и без VPN), плеер YouTube подгружается только по клику
  videos: {
    title: 'My Videos',
    items: [
      { id: '9NwSDtUSyoE', title: 'Скрытый пинг в PvP о котором ты не знал...', thumbnail: videoHiddenPing },
      { id: 'Jm5SNjsbtM8', title: 'gladiator', thumbnail: videoGladiator },
      { id: 'HUI7aU87Nk8', title: '[TIER 2] 1 Year in CIS Tierlist PvP Montage', thumbnail: videoTierMontage },
    ],
  },
}
