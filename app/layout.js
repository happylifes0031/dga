// app/layout.js
import './globals.css';
import { Header } from './components/header';
import RegisterSW from './components/register-sw'; // laat staan als je deze file hebt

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
      <head>
        {/* Zet het manifest hard in de <head> */}
        <link rel="manifest" href="/site.webmanifest" />
        <link rel="icon" href="/icons/icon-192.png" />
        <link rel="apple-touch-icon" href="/icons/icon-192.png" />
        <meta name="theme-color" content="#8bc34a" />
      </head>
      <body>
        <RegisterSW />
        <Header />
        <main className="container">{children}</main>
      </body>
    </html>
  );
}
