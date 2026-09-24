// Case- and diacritic-insensitive, so both "djordjevic" and "dordevic" find "Đorđević".
const fold = (s: string, dj: string) =>
  s.toLowerCase().replace(/đ/g, dj).normalize('NFD').replace(/[̀-ͯ]/g, '')

export const matchesName = (text: string, query: string) =>
  ['d', 'dj'].some((dj) => fold(text, dj).includes(fold(query, dj)))
