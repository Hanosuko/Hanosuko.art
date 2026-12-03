// 👇 ПОРТФОЛИО под плитками главной — все тексты, проекты, опыт и стек.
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
  note?: string
  screens: Screen[]
}

export interface Project {
  id: string
  title: string
  description: string
  links: Array<{ label: string; url: string }>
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

  projects: [
    {
      id: 'cisprac',
      title: 'CISPractice',
      description:
        'Minecraft PvP-сервер и всё вокруг него: сайт с магазином, страницы игроков, топы и турниры, админка, плагины и боты.',
      links: [
        { label: 'cisprac.xyz', url: 'https://www.cisprac.xyz' },
        { label: 'Код магазина', url: 'https://github.com/Hanosuko/cispractice-frontend' },
      ],
      stack: ['Vue 3', 'TypeScript', 'Fastify', 'Prisma', 'Redis', 'Java', 'Docker'],
      sets: [
        {
          id: 'site',
          label: 'Сайт',
          screens: screens('cisprac', [
            ['home', 'Главная'],
            ['modes', 'Режимы'],
            ['shop', 'Магазин'],
            ['tournaments', 'Турниры'],
          ]),
        },
        {
          id: 'admin',
          label: 'Админка',
          note: 'Данные выдуманы: ники, ID, почты, суммы и онлайн ненастоящие.',
          screens: screens('admin', [
            ['dashboard', 'Сводка'],
            ['orders', 'Заказы'],
            ['tickets', 'Тикеты'],
            ['moderation', 'Модерация'],
          ]),
        },
      ],
    },
    {
      id: 'lxvecvlt',
      title: 'lxve cvlt',
      description:
        'Неофициальный лендинг альбома huzzy b: ссылки на стриминги, тур и видео-оценка. Палитра и прошивка взяты с обложки.',
      links: [
        { label: 'lxvecvlt.com', url: 'https://lxvecvlt.com' },
        { label: 'Код', url: 'https://github.com/Hanosuko/lxvecvlt' },
      ],
      stack: ['Vue 3', 'TypeScript', 'GSAP', 'Docker', 'nginx'],
      sets: [
        {
          id: 'site',
          label: 'Сайт',
          screens: screens('lxvecvlt', [
            ['home', 'Обложка'],
            ['tour', 'Тур'],
            ['rating', 'Оценка'],
          ]),
        },
      ],
    },
  ] satisfies Project[] as Project[],

  skills: [
    { title: 'Веб и бэкенд', items: ['TypeScript', 'Vue', 'Python', 'Node.js', 'Fastify', 'Prisma', 'MySQL', 'Redis'] },
    { title: 'Серверы и сеть', items: ['Docker', 'nginx', 'systemd', 'Velocity', 'Paper'] },
    { title: 'Плагины и боты', items: ['Java', 'discord.js', 'grammY'] },
    { title: 'UI/UX', items: ['Figma'] },
    { title: '3D', items: ['Blender', 'Blockbench'] },
    { title: 'Видео', items: ['After Effects', 'Sony Vegas', 'CapCut'] },
  ],

  // 👇 ОПЫТ. about — что это за место; нет period — даты не показываются
  experience: [
    { name: 'CISPractice', about: 'Minecraft PvP-сервер', role: 'Owner', url: 'https://www.cisprac.xyz' },
    { name: 'CISTiers', about: 'Тирлист Minecraft PvP', role: 'Network Admin', period: '2024–2026', url: 'https://cistiers.com' },
    // На triada.gg теперь посторонний сайт, поэтому ссылка — на feelz.gg
    { name: 'triada.gg (feelz.gg)', about: 'Minecraft PvP-сервер', role: 'Admin / Owner', period: '2024–2025', url: 'https://feelz.gg' },
    { name: 'SeasonWorld', about: 'Minecraft-сервер', role: 'UI Designer', period: '2025', url: 'https://t.me/SeasonWorld' },
    { name: 'WellMine.fun', about: 'Minecraft-сервер', role: 'Admin', url: 'https://wellmine.fun' },
    { name: 'Edité', about: 'Студия контента и дизайна', role: 'Admin', url: 'https://t.me/edite_notes' },
  ] as Array<{ name: string; about: string; role: string; period?: string; url: string }>,

  openSource: [
    { name: 'Hanosuko.art', text: 'Код этого сайта', url: 'https://github.com/Hanosuko/Hanosuko.art' },
    { name: 'tick-phase-minecraft', text: 'Как тики Minecraft добавляют задержку: модель и тест к видео', url: 'https://github.com/Hanosuko/tick-phase-minecraft' },
    { name: 'dedsec-glitch-converter', text: 'Конвертер фото и видео в 1-битный глитч', url: 'https://github.com/Hanosuko/dedsec-glitch-converter' },
  ],
}
