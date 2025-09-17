import Link from 'next/link';

export const Navigation = () => (
  <nav className="nav">
    <Link href="/" className="nav__link">Agenda</Link>
    <Link href="/clients/1" className="nav__link">Cliënten</Link>
    <Link href="/ai" className="nav__link">Advies vriend</Link>
  </nav>
);