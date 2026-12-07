export function Brand({ inverse = false }) {
  return <a className="brand" href="/">
    <img className="brand-lockup" src={inverse ? "/aoc-logo-dark.svg" : "/aoc-logo.svg"} width="254" height="40" alt="Always Open Commerce" />
  </a>;
}
