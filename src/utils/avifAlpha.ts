import probe from '@/assets/probe/animated-alpha.avif'

// Safari открывает анимированный AVIF, но не умеет в нём прозрачность: вместо неё чёрный фон
// (проверено на WebKit 26.5). По версии браузера гадать не надо — рисуем пробный AVIF из двух
// полностью прозрачных кадров на canvas и смотрим, прозрачный ли получился пиксель.
// Проба весит 2 КБ и вшита в JS, проверка одна на всю страницу
let supported: Promise<boolean> | null = null

const check = async (): Promise<boolean> => {
  try {
    const image = new Image()
    image.src = probe
    await image.decode()
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = 1
    const context = canvas.getContext('2d')
    if (!context) return false
    context.drawImage(image, 0, 0)
    return context.getImageData(0, 0, 1, 1).data[3] === 0
  } catch {
    return false
  }
}

export const supportsAnimatedAvifAlpha = (): Promise<boolean> => (supported ??= check())

export interface AnimatedSource {
  // AVIF — лёгкий, но не везде с прозрачностью
  src: string
  // Тот же кадр в кадр APNG для остальных браузеров. Не задан — src грузится всегда
  fallbackSrc?: string
}

export const pickAnimated = async ({ src, fallbackSrc }: AnimatedSource): Promise<string> =>
  fallbackSrc && !(await supportsAnimatedAvifAlpha()) ? fallbackSrc : src
