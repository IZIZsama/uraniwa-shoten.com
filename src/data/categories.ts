export const categories = {
  video: {
    title: '動画紹介',
    short: '新着動画',
    icon: 'film',
    intro: '動画で取り上げた短編を、見どころと一緒に紹介します。',
  },
  sale: {
    title: 'セール情報',
    short: '今週のセール',
    icon: 'tag',
    intro: '気になる一冊を、お得に読めるタイミングで。',
  },
  genre: {
    title: 'ジャンル別まとめ',
    short: 'ジャンル別',
    icon: 'books',
    intro: '二人の関係や物語の舞台から、今夜の気分に合う短編を探せます。',
  },
  ranking: {
    title: 'ランキング',
    short: 'ランキング',
    icon: 'crown',
    intro: 'よく読まれている短編を、順位とともに紹介します。',
  },
  news: { title: 'お知らせ', short: 'お知らせ', icon: 'bell', intro: '裏庭書店からのお知らせです。' },
} as const;
export type Category = keyof typeof categories;
export const categoryIds = Object.keys(categories) as Category[];
export const entrances: Category[] = ['sale', 'genre', 'ranking', 'video'];
