// app/layout.js
import './globals.css';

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
            {/* Linkerkolom (lege spacer) */}
            <div className="topbar__spacer" />

            {/* Midden: merk/ logo gecentreerd */}
            <a href="/" className="brand brand--center">
              <img
                src="/logoappel.jpg?v=2"       // bestand plaatsen in /public
                alt="De Groene Appel"
                className="brand__logo brand__logo--xl"
              />
              <div className="brand__text">
                <div className="brand__title">De Groene Appel van sjors en wes</div>
                <div className="brand__subtitle">diëtistenpraktijk</div>
              </div>
            </a>

            {/* Rechterkolom: navigatie rechts uitgelijnd */}
            <nav className="nav">
              <a href="/" className="nav__link">Agenda</a>
              <a href="/clients/1" className="nav__link">Cliënten</a>
            </nav>
          </div>
        </header>

        <main className="container">{children}</main>
      </body>
    </html>
  );
}
