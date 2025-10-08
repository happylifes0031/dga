// app/layout.js
import './styling/globals.css';
import { Header } from './components/header';
import RegisterSW from './components/register-sw';

export const metadata = {
  title: 'De Groene Appel – Agenda',
  description: 'Interne agenda voor diëtisten',
  icons: {
    icon: '/icons/icon-192.png',
    apple: '/icons/icon-192.png',
  },
  manifest: '/site.webmanifest',
};

export default function RootLayout({ children }) {
  return (
    <html lang="nl">
      <body>
        <RegisterSW />
        <Header />
        <main className="container">{children}</main>
      </body>
    </html>
  );
}
