import type { KilnStatus } from '@/types/shop';

interface KilnHintText {
  title: string;
  text: string;
}

type UnfiredStatus = Exclude<KilnStatus, 'fired'>;

export const KILN_HINTS: Record<UnfiredStatus, KilnHintText> = {
  idle: {
    title: 'Запечіть її самі',
    text: 'Тримайте кнопку. Колір глазурі залежить від жару, на якому ви її відпустите.',
  },
  heating: {
    title: 'Ще трохи',
    text: 'Відпустіть, коли шкала дійде до вашого кольору.',
  },
  tooCold: {
    title: 'Зарано',
    text: 'Глазур плавиться від 600°. Потримайте довше.',
  },
};

export const FIRED_TEXT =
  'Такий відтінок буває лише на цій температурі. Гортайте далі, її ще треба вдарити.';

export const FIRE_BUTTON_LABELS: Record<KilnStatus, string> = {
  idle: 'Тримайте, щоб запекти',
  heating: 'Відпустіть на своєму кольорі',
  tooCold: 'Тримайте, щоб запекти',
  fired: 'Запекти ще раз',
};
