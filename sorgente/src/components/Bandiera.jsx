export function Bandiera({ league }) {
  let t =
    league === "ita.1" ? (
      <>
        <path fill="#009246" d="M0 0h10v20H0z" />
        <path fill="#fff" d="M10 0h10v20H10z" />
        <path fill="#ce2b37" d="M20 0h10v20H20z" />
      </>
    ) : league === "eng.1" ? (
      <>
        <path fill="#fff" d="M0 0h30v20H0z" />
        <path fill="#ce1124" d="M12 0h6v20h-6zM0 7h30v6H0z" />
      </>
    ) : league === "esp.1" ? (
      <>
        <path fill="#aa151b" d="M0 0h30v20H0z" />
        <path fill="#f1bf00" d="M0 5h30v10H0z" />
      </>
    ) : league === "ger.1" ? (
      <>
        <path fill="#000" d="M0 0h30v7H0z" />
        <path fill="#dd0000" d="M0 7h30v6H0z" />
        <path fill="#ffce00" d="M0 13h30v7H0z" />
      </>
    ) : league === "fra.1" ? (
      <>
        <path fill="#002395" d="M0 0h10v20H0z" />
        <path fill="#fff" d="M10 0h10v20H10z" />
        <path fill="#ed2939" d="M20 0h10v20H20z" />
      </>
    ) : league.startsWith("uefa.") ? (
      <>
        <path fill="#003399" d="M0 0h30v20H0z" />
        {Array.from(
          {
            length: 12,
          },
          (e, t) => {
            let n = (t * Math.PI) / 6;
            return (
              <circle key={t} cx={15 + 6 * Math.sin(n)} cy={10 - 6 * Math.cos(n)} r=".9" fill="#ffcc00" />
            );
          },
        )}
      </>
    ) : null;
  return t ? (
    <svg
      className="nation-flag"
      viewBox="0 0 30 20"
      width="24"
      height="16"
      aria-hidden="true"
      focusable="false"
    >
      {t}
      <path d="M.5.5h29v19H.5z" fill="none" stroke="#000" strokeOpacity=".12" />
    </svg>
  ) : null;
}
