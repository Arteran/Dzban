export interface VasePart {
  title: string;
  text: string;
  /** Де підпис на широкому екрані; на телефоні вони стоять сіткою */
  className: string;
}

/** Порядок важливий: виноски йдуть до верхнього й нижнього черепка зліва, тоді справа */
export const VASE_PARTS: VasePart[] = [
  {
    title: 'Стінка 6 мм',
    text: 'Тонша, ніж здається.',
    className: 'left-page top-[46%]',
  },
  {
    title: 'Груба глина',
    text: 'З піском, щоб не боялася вогню.',
    className: 'left-page top-[74%]',
  },
  {
    title: 'Два шари глазурі',
    text: 'Тонкий мазок і товстий.',
    className: 'right-page top-[27%]',
  },
  {
    title: 'Сліди пальців',
    text: 'Лишилися всередині від круга.',
    className: 'right-page top-[66%]',
  },
];
