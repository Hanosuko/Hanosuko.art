import { readonly, ref } from 'vue'

// Заставка закрыта — всё, что должно быть увидено (эффект профиля), стартует после неё.
// withMusic — выбор посетителя на заставке: войти с музыкой или без
const entered = ref(false)
const withMusic = ref(false)

export function useIntro() {
  return {
    entered: readonly(entered),
    withMusic: readonly(withMusic),
    enter: (music: boolean): void => {
      withMusic.value = music
      entered.value = true
    },
  }
}
