import './styling/globals.css';

export const metadata = {
  title: 'De Groene Appel – Agenda',
  description: 'Interne agenda voor diëtisten',
  icons: {
    icon: '/icons/icon-192.png',
    apple: '/icons/icon-192.png',
  }
};

export default function RootLayout({ children }) {
  return (
    <html lang="nl">
      <body>
        <main>{children}</main>
      </body>
    </html>
  );
}
