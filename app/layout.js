// app/layout.js
import './globals.css';
import Image from 'next/image';
import Link from 'next/link';

export const metadata = {
  title: 'De Groene Appel – Agenda',
  description: 'Interne agenda voor diëtisten',
};

export default function RootLayout({ children }) {
  return (
    <html lang="nl">
      <body>
        <header className="topbar">
          <div className="container topbar__inner">
            <div className="brand brand--center">
              <Image
                src="/logoappel.jpg"
                alt="De Groene Appel"
                width={48}
                height={48}
                className="brand__logo"
                priority
              />
              <div className="brand__text">
                <div className="brand__title">De Groene Appel</div>
                <div className="brand__subtitle">diëtistenpraktijk</div>
              </div>
            </div>

            <nav className="nav">
              <Link href="/" className="nav__link">Agenda</Link>
              <Link href="/clients/1" className="nav__link">Cliënten</Link>
            </nav>
          </div>
        </header>

        <main className="container">{children}</main>
      </body>
    </html>
  );
}
