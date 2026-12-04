// 👇 ПОРТФОЛИО под плитками главной — проекты, опыт и стек.
// Скриншоты лежат в src/assets/portfolio/<папка>/<экран>-desktop.webp и <экран>-mobile.webp.
// Страницы сняты целиком и листаются внутри кадра. WebP не бывает выше 16 383 px, поэтому
// длинный кадр режется на части <экран>-mobile-1.webp, -2.webp… — они встают друг под другом.
// Добавь файлы и строку в screens — экран появится в просмотре.

export interface Screen {
  title: string
  /** Части одного кадра сверху вниз; обычно одна */
  desktop: string[]
  mobile: string[]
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

const shot = (path: string): string[] => {
  const whole = shots[`/src/assets/portfolio/${path}.webp`]
  if (whole) return [whole]
  const parts: string[] = []
  for (let i = 1; shots[`/src/assets/portfolio/${path}-${i}.webp`]; i++) {
    parts.push(shots[`/src/assets/portfolio/${path}-${i}.webp`]!)
  }
  if (!parts.length) throw new Error(`Нет скриншота: src/assets/portfolio/${path}.webp`)
  return parts
}

const screens = (folder: string, list: Array<[file: string, title: string]>): Screen[] =>
  list.map(([file, title]) => ({
    title,
    desktop: shot(`${folder}/${file}-desktop`),
    mobile: shot(`${folder}/${file}-mobile`),
  }))

export const portfolio = {
  projects: [
    {
      id: 'cisprac',
      title: 'CISPractice',
      description:
        'Мой Minecraft PvP-сервер. Дизайн и разработка: сайт с магазином, лидерборд, админка, боты и плагины (author Gaf1k).',
      links: [
        { label: 'cisprac.xyz', url: 'https://www.cisprac.xyz' },
      ],
      stack: ['Vue', 'TypeScript', 'Fastify', 'Prisma', 'Redis', 'Java', 'Docker'],
      sets: [
        {
          id: 'site',
          label: 'Сайт',
          screens: screens('cisprac', [
            ['home', 'Главная'],
            ['shop', 'Магазин'],
            ['top', 'Топ игроков'],
            ['account', 'Аккаунт'],
          ]),
        },
        {
          id: 'admin',
          label: 'Админка',
          note: 'Все данные в админке вымышленные.',
          screens: screens('admin', [
            ['dashboard', 'Сводка'],
            ['orders', 'Заказы'],
            ['tickets', 'Тикеты'],
            ['moderation', 'Модерация'],
            ['server', 'Сервер'],
          ]),
        },
      ],
    },
    {
      id: 'lxvecvlt',
      title: 'lxve cvlt',
      description:
        'Лендинг альбома lxvecvlt автора huzzy b: ссылки на стриминги и билеты, разбор РисаЗаТворчество. Дизайн и разработка мои, палитра и швы взяты с обложки.',
      links: [
        { label: 'lxvecvlt.com', url: 'https://lxvecvlt.com' },
        { label: 'Код', url: 'https://github.com/Hanosuko/lxvecvlt' },
      ],
      stack: ['Vue', 'TypeScript', 'GSAP', 'Docker', 'nginx'],
      sets: [
        {
          id: 'site',
          label: 'Сайт',
          screens: screens('lxvecvlt', [
            ['home', 'Главная'],
          ]),
        },
      ],
    },
  ] satisfies Project[] as Project[],

  skills: [
    { title: 'Web & backend', items: ['TypeScript', 'Vue', 'Python', 'Node.js', 'Fastify', 'Prisma'] },
    { title: 'Databases', items: ['PostgreSQL', 'MySQL', 'MariaDB', 'SQLite', 'Redis'] },
    { title: 'Servers & networking', items: ['Docker', 'Dokploy', 'nginx', 'systemd', 'Velocity', 'Paper'] },
    { title: 'Plugins & bots', items: ['Java', 'discord.js', 'grammY'] },
    { title: 'UI/UX & graphics', items: ['Figma', 'Adobe Photoshop'] },
    { title: '3D', items: ['Blender', 'Blockbench'] },
    { title: 'Video', items: ['After Effects', 'Sony Vegas', 'CapCut'] },
  ],

  // 👇 ОПЫТ. about — что это за место; нет period, role или url — их просто не видно
  experience: [
    { name: 'CISPractice', about: 'Minecraft PvP server', role: 'Owner', url: 'https://www.cisprac.xyz' },
    { name: 'CISTiers', about: 'Minecraft PvP tier list', role: 'Network Admin, UI/UX Designer', period: '2024–2026', url: 'https://cistiers.com' },
    // На triada.gg теперь посторонний сайт, поэтому ссылка — на feelz.gg
    { name: 'triada.gg (feelz.gg)', about: 'Minecraft PvP server', role: 'Admin / Owner', period: '2024–2025', url: 'https://feelz.gg' },
    { name: 'SeasonWorld', about: 'Minecraft server', role: 'UI Designer', period: '2025', url: 'https://t.me/SeasonWorld' },
    { name: 'WellMine.fun', about: 'Minecraft server', role: 'Admin', url: 'https://wellmine.fun' },
    { name: 'Edité', about: 'Content & design studio', role: 'Admin', url: 'https://t.me/edite_notes' },
    { name: 'Other', about: 'Freelance and many small projects' },
  ] as Array<{ name: string; about: string; role?: string; period?: string; url?: string }>,
}
