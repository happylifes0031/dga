// app/layout.js
import './globals.css';
import { Logo } from './components/logo';
import { Navigation } from './components/navigation';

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
            <Logo />
            <Navigation />
          </div>
        </header>

        <main className="container">{children}</main>
      </body>
    </html>
  );
}
