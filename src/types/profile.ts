export type SocialKind =
  | 'telegram'
  | 'discord'
  | 'github'
  | 'tiktok'
  | 'youtube'
  | 'minecraft'
  | 'namemc'
  | 'modrinth'
  | 'steam'
  | 'epicgames'
  | 'twitch'
  | 'xbox'

export interface SocialLink {
  kind: SocialKind
  url: string
  label?: string
  // Ник в карточке; по умолчанию берётся из последней части ссылки
  handle?: string
}

export interface CustomLink {
  title: string
  url: string
  description?: string
  icon?: string
  enabled: boolean
}

export interface ThemeColors {
  background: string
  surface: string
  text: string
  textMuted: string
  accent: string
  glow: string
}

export interface BackgroundSettings {
  variant: 'gradient' | 'particles' | 'static'
  imageUrl?: string
}

export interface AudioSettings {
  volume: number
  shuffle: boolean
}

export interface MyTiersSettings {
  username: string
  siteUrl: string
  kitColors: Record<string, string>
}

// Подсказка значка при наведении, как в Discord
export type DiscordBadgeTooltip =
  // Тёмная подсказка с иконкой значка слева: заголовок и строка под ним
  | { kind: 'detail'; title: string; text: string }
  // Карточка с большой картинкой: надпись сверху, крупный заголовок, строка под ним.
  // light / dark — светлая или тёмная, nitro — светлая с золотым отливом и словом NITRO после заголовка
  | {
      kind: 'card'
      theme: 'light' | 'dark' | 'nitro'
      imageUrl: string
      eyebrow?: string
      title: string
      text?: string
    }

export interface DiscordBadgeConfig {
  // Название значка: текст обычной подсказки (если tooltip не задан) и подпись для скринридеров
  label: string
  iconUrl: string
  tooltip?: DiscordBadgeTooltip
}

// Интеграция из Discord («Connections»). Публичного API у Discord для них нет — список ведётся вручную
export interface DiscordConnectionConfig {
  // Сервис, как в Discord: steam, tiktok, twitch, youtube, epicgames, xbox…
  type: string
  name: string
  // Без ссылки ник показывается без стрелки, как у Epic Games и Xbox в Discord
  url?: string
  // Цифры под ником, ключи как в Discord: created_at, game_count, item_count_dota2, follower_count…
  metadata?: Record<string, string | number>
}

// Слой эффекта профиля — поля как в Discord (collectibles-products → items[].effects[])
export interface ProfileEffectLayer {
  src: string
  // Тот же слой в APNG — для Safari, где у анимированного AVIF не работает прозрачность
  fallbackSrc?: string
  // Через сколько мс после старта показать и сколько он играет
  start: number
  duration: number
  loop?: boolean
  // Пауза между повторами петли
  loopDelay?: number
  zIndex?: number
}

export interface ProfileEffect {
  title: string
  // Статичная картинка вместо анимации при prefers-reduced-motion
  reducedMotionSrc?: string
  layers: ProfileEffectLayer[]
}

// Карточка сервера по клику на тег. Открытого API у чужих серверов нет, поэтому данные вручную
export interface DiscordGuildConfig {
  name: string
  iconUrl: string
  // Баннер карточки: цвет сверху и снизу
  banner: [string, string]
  online: number
  members: number
}

// Картинки профиля из проекта (public/discord/). Discord CDN без VPN в РФ не открывается,
// поэтому заданные здесь файлы всегда важнее того, что пришло из API
export interface DiscordMedia {
  avatar?: string
  // Баннер и украшение: статичная картинка сразу, анимированная подменяет её после загрузки
  banner?: { static: string; animated: string | null }
  // animatedFallback — украшение в APNG для Safari, где у анимированного AVIF нет прозрачности
  decoration?: { static: string; animated: string | null; animatedFallback?: string }
  // Значок тега сервера рядом с ником
  clanBadge?: string
}

export interface DiscordSettings {
  userId: string
  media?: DiscordMedia
  // Цвета темы профиля Nitro («Тема и баннер»): основной сверху, акцент снизу. Без них — тёмная карточка сайта
  theme?: { primary: string; accent: string }
  // Строка после юзернейма (в Discord — поле «Местоимения»)
  pronouns?: string
  // Стиль отображаемого имени: шрифт и эффект toon (белая заливка, контур и тень)
  nameStyle?: { font: string; effect: 'toon' | 'none' }
  // Значки целиком. API отдаёт только HypeSquad и Nitro — остальные (Quest, Orbs и т.д.) только так
  badges?: DiscordBadgeConfig[]
  // Интеграции (Steam, TikTok…) — встают в блок Connections перед ссылками из social
  connections?: DiscordConnectionConfig[]
  // Эффект профиля — анимация поверх карточки
  profileEffect?: ProfileEffect
  // Сервер тега рядом с ником: без этого поля тег просто плашка, с ним — открывает карточку сервера
  guild?: DiscordGuildConfig
}

// Строка сервера из списка серверов Minecraft. Картинки строки — скриншоты игры при интерфейсе ×2
export interface ServerMotd {
  // Строка 610×72 с прозрачным фоном и пустым квадратом иконки. Рамку выделения по клику рисует сайт
  image: string
  // Логотип в иконке — в высоком качестве, без фона
  logo: string
  // Стрелка поверх иконки при наведении на строку и она же, когда курсор на самой стрелке
  joinImage: string
  joinHighlightedImage: string
  // Подсказка при наведении на онлайн и значок пинга
  tooltipImage: string
  // Текст подсказки для скринридеров
  tooltipText: string
}

// Надписи экрана «Сетевая игра» вокруг строки
export interface ServerScreenLabels {
  scanning: string
  play: string
  refresh: string
}

export interface ServerSettings {
  name: string
  // IP для игроков: по нему проверяется онлайн
  address: string
  // Сайт сервера: стрелка в иконке и кнопка «Играть» открывают его в новой вкладке
  siteUrl: string
  // Заголовок плитки, как у соседних блоков
  title: string
  description?: string
  labels: ServerScreenLabels
  motd: ServerMotd
}

export interface CistiersSettings {
  username: string
  apiUrl: string
  siteUrl: string
}

export interface PartnerLink {
  name: string
  url: string
  iconUrl: string
}

export interface FeatureFlags {
  audioPlayer: boolean
  viewCounter: boolean
  tiers: boolean
  setup: boolean
  gallery: boolean
  serverStatus: boolean
  videos: boolean
}

export interface GalleryPhoto {
  src: string
  // Текст рядом с фото в просмотре (на телефоне — под ним), переносы строк сохраняются.
  // Пустой или без поля — фото открывается одно
  description?: string
  // Какая часть фото видна, когда плитка его обрезает (CSS object-position), например 'center 70%'
  // — показать низ. Без поля — середина. В просмотре на весь экран фото всегда целиком
  position?: string
}

export interface GallerySettings {
  title: string
  // Коллаж в левой колонке
  photos: GalleryPhoto[]
  // Полоса под сетапом: карточка продолжается вниз и заворачивает под него
  more: GalleryPhoto[]
}

export interface Video {
  // ID ролика — часть ссылки после youtu.be/
  id: string
  title: string
  // Превью из src/assets/videos/
  thumbnail: string
}

export interface VideosSettings {
  title: string
  // Первое видео — большое
  items: Video[]
}

export interface SetupSpecItem {
  label: string
  value: string
}

export interface SetupSettings {
  photoUrl: string
  title: string
  description: string
  specs: SetupSpecItem[]
}

export interface Identity {
  nickname: string
  avatarUrl: string
  bio: string
  siteUrl: string
}

export interface Profile {
  identity: Identity
  discord: DiscordSettings
  theme: ThemeColors
  background: BackgroundSettings
  social: SocialLink[]
  customLinks: CustomLink[]
  features: FeatureFlags
  audio: AudioSettings
  mytiers: MyTiersSettings
  cistiers?: CistiersSettings
  partners: PartnerLink[]
  server: ServerSettings
  setup: SetupSettings
  gallery: GallerySettings
  videos: VideosSettings
}
