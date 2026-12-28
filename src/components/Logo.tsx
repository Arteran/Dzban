/** Силует дзбана, розділений тріщиною: крізь неї видно тло */
export default function Logo() {
  return (
    <h1 className="flex items-center gap-2 text-[24px] leading-none font-medium tracking-[-0.04em]">
      <svg viewBox="3 2 26 28" aria-hidden="true" className="h-8 w-7.5">
        <mask id="logo-crack">
          <rect width="32" height="32" fill="white" />
          <path
            d="M2 16.5l7.5 3 4-4.5 5.5 5.5 4-3.5 7 1.5"
            fill="none"
            stroke="black"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
        </mask>
        <path
          d="M11 3h10v2.5l-1.6 1.7v2.3c4.9 1.7 8.1 5.3 8.1 9.7 0 4.3-2.9 7.7-6.9 9.8h-9.2c-4-2.1-6.9-5.5-6.9-9.8 0-4.4 3.2-8 8.1-9.7V7.2L11 5.5z"
          fill="currentColor"
          mask="url(#logo-crack)"
        />
      </svg>
      Дзбан
    </h1>
  );
}
