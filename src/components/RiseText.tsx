/** Splits lines into masked, per-letter spans for the scroll "rise" reveal. Screen readers get the plain text. */
export function RiseLines({ lines }: { lines: string[] }) {
  return (
    <>
      <span className="sr-only">{lines.join(' ')}</span>
      {lines.map((line) => (
        <span key={line} className="rise-line" aria-hidden="true">
          {line.split('').map((ch, i) => (
            <span key={i} data-rise-char>
              {ch}
            </span>
          ))}
        </span>
      ))}
    </>
  );
}
