// app/layout.js
import './globals.css';
import { Header } from './components/header';


export const metadata = {
  title: 'De Groene Appel – Agenda',
  description: 'Interne agenda voor diëtisten',
};

export default function RootLayout({ children }) {
  return (
    <html lang="nl">
      <body>
        <Header />
        <main className="container">{children}</main>
      </body>
    </html>
  );
}
