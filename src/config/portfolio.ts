// 👇 ПОРТФОЛИО (/portfolio) — все тексты, проекты, опыт и стек страницы.
// Скриншоты лежат в src/assets/portfolio/<папка>/<экран>-desktop.webp и <экран>-mobile.webp:
// добавь пару файлов и строку в screens — экран появится в просмотре.

export interface Screen {
  title: string
  desktop: string
  mobile: string
}

export interface ScreenSet {
  id: string
  label: string
  /** Адрес в строке нарисованного браузера */
  address: string
  note?: string
  screens: Screen[]
}

export interface Project {
  id: string
  title: string
  role: string
  description: string
  url: string
  stack: string[]
  sets: ScreenSet[]
}

const shots = import.meta.glob('/src/assets/portfolio/*/*.webp', {
  eager: true,
  import: 'default',
  query: '?url',
}) as Record<string, string>

const shot = (path: string): string => {
  const url = shots[`/src/assets/portfolio/${path}.webp`]
  if (!url) throw new Error(`Нет скриншота: src/assets/portfolio/${path}.webp`)
  return url
}

const screens = (folder: string, list: Array<[file: string, title: string]>): Screen[] =>
  list.map(([file, title]) => ({
    title,
    desktop: shot(`${folder}/${file}-desktop`),
    mobile: shot(`${folder}/${file}-mobile`),
  }))

export const portfolio = {
  headline: 'Делаю проекты целиком: от макета до сервера',
  intro:
    'Fullstack-разработчик и UI/UX-дизайнер. Рисую интерфейс, пишу фронтенд и бэкенд, поднимаю серверы и слежу за сетью. Ещё делаю 3D, монтирую видео и рисую.',

  contacts: [
    { label: 'Telegram', url: 'https://t.me/hanosuko' },
    { label: 'GitHub', url: 'https://github.com/Hanosuko' },
    { label: 'YouTube', url: 'https://youtube.com/@hanosuko' },
    { label: 'TikTok', url: 'https://www.tiktok.com/@hanosuko' },
  ],

  projects: [
    {
      id: 'cisprac',
      title: 'CISPractice',
      role: 'Владелец, разработка и дизайн',
      description:
        'Minecraft PvP-сервер и всё вокруг него: сайт с магазином, страницы игроков, топы и турниры, админка, плагины и боты.',
      url: 'https://www.cisprac.xyz',
      stack: ['Vue 3', 'TypeScript', 'Fastify', 'Prisma', 'Redis', 'Java', 'Docker'],
      sets: [
        {
          id: 'site',
          label: 'Сайт',
          address: 'www.cisprac.xyz',
          screens: screens('cisprac', [
            ['home', 'Главная'],
            ['modes', 'Режимы'],
            ['training', 'Тренировка'],
            ['shop', 'Магазин'],
            ['privileges', 'Привилегии'],
            ['top', 'Топ игроков'],
            ['tournaments', 'Турниры'],
          ]),
        },
        {
          id: 'admin',
          label: 'Админка',
          address: 'www.cisprac.xyz/admin',
          note: 'Данные выдуманы: ники, ID, почты, суммы и онлайн ненастоящие.',
          screens: screens('admin', [
            ['dashboard', 'Сводка'],
            ['orders', 'Заказы'],
            ['tickets', 'Тикеты'],
            ['moderation', 'Модерация'],
            ['server', 'Мониторинг'],
          ]),
        },
      ],
    },
    {
      id: 'lxvecvlt',
      title: 'lxve cvlt',
      role: 'Дизайн и разработка',
      description:
        'Неофициальный лендинг альбома huzzy b: ссылки на стриминги, тур и видео-оценка. Палитра и прошивка взяты с обложки.',
      url: 'https://lxvecvlt.com',
      stack: ['Vue 3', 'TypeScript', 'GSAP', 'Docker', 'nginx'],
      sets: [
        {
          id: 'site',
          label: 'Сайт',
          address: 'lxvecvlt.com',
          screens: screens('lxvecvlt', [
            ['home', 'Обложка'],
            ['streaming', 'Стриминги'],
            ['tour', 'Тур'],
            ['rating', 'Оценка альбома'],
          ]),
        },
      ],
    },
  ] satisfies Project[] as Project[],

  // 👇 ОПЫТ. Нет period — даты не показываются
  experience: [
    { name: 'CISPractice', role: 'Owner', url: 'https://www.cisprac.xyz' },
    { name: 'CISTiers', role: 'Network Admin', period: '2024–2026', url: 'https://cistiers.com' },
    { name: 'triada.gg (feelz.gg)', role: 'Admin / Owner', period: '2024–2025', url: 'https://triada.gg' },
    { name: 'SeasonWorld', role: 'UI Designer', period: '2025', url: 'https://t.me/SeasonWorld' },
    { name: 'WellMine.fun', role: 'Admin', url: 'https://wellmine.fun' },
    { name: 'Edité', role: 'Admin', url: 'https://t.me/edite_notes' },
  ] as Array<{ name: string; role: string; period?: string; url: string }>,

  skills: [
    { title: 'Фронтенд', items: ['TypeScript', 'Vue 3', 'Vite', 'Pinia', 'Tailwind', 'SCSS', 'GSAP', 'Three.js'] },
    { title: 'Бэкенд', items: ['Node.js', 'Fastify', 'Prisma', 'MySQL', 'Redis', 'Python'] },
    { title: 'Серверы и сеть', items: ['Docker', 'Dokploy', 'nginx', 'systemd', 'Velocity', 'Paper'] },
    { title: 'Боты и плагины', items: ['discord.js', 'grammY', 'Java', 'Paper API'] },
    { title: 'UI/UX и графика', items: ['Figma', 'Рисование'] },
    { title: '3D', items: ['Blender', 'Blockbench'] },
    { title: 'Видео', items: ['After Effects', 'Sony Vegas', 'CapCut'] },
  ],

  openSource: [
    { name: 'cispractice-frontend', text: 'Открытая версия магазина CISPractice с демо-оплатой', stack: 'Vue, TypeScript', url: 'https://github.com/Hanosuko/cispractice-frontend' },
    { name: 'Hanosuko.art', text: 'Мой сайт-визитка, можно взять как шаблон', stack: 'Vue, Node.js', url: 'https://github.com/Hanosuko/Hanosuko.art' },
    { name: 'lxvecvlt', text: 'Исходники лендинга альбома', stack: 'Vue, TypeScript', url: 'https://github.com/Hanosuko/lxvecvlt' },
    { name: 'tick-phase-minecraft', text: 'Фаза тиков в Minecraft: модели, данные и тест к видео', stack: 'Python', url: 'https://github.com/Hanosuko/tick-phase-minecraft' },
    { name: 'dedsec-glitch-converter', text: 'Конвертер фото и видео в 1-битный глитч', stack: 'Python', url: 'https://github.com/Hanosuko/dedsec-glitch-converter' },
  ],
}
