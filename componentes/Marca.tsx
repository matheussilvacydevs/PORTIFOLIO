/** O mesmo desenho do ícone do site: a sombra, o anel e o disco passando na frente. */
export function Marca() {
  return (
    <svg className="simbolo" viewBox="0 0 32 32" aria-hidden="true">
      <defs>
        <linearGradient id="disco" x1="0" x2="1">
          <stop stopColor="#c25bd0" />
          <stop offset=".6" stopColor="#a993ff" />
          <stop offset="1" stopColor="#eef1ff" />
        </linearGradient>
      </defs>
      <g fill="none" stroke="url(#disco)" strokeLinecap="round" transform="rotate(-19 16 16)">
        <path d="M6.6 16a9.4 9.4 0 0 1 18.8 0" strokeWidth="2.6" />
        <path d="M1.5 16.5c5 3.4 24 3.4 29 0" strokeWidth="2.6" />
        <path d="M9.5 20.5a8 8 0 0 0 13 0" strokeWidth="1.2" opacity=".7" />
      </g>
    </svg>
  );
}
