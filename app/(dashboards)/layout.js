import '../styling/globals.css';
import { Header } from '../components/header';

export const metadata = {
  title: 'De Groene Appel – Agenda',
  description: 'Interne agenda voor diëtisten',
  icons: {
    icon: '/icons/icon-192.png',
    apple: '/icons/icon-192.png',
  }
};

export default function DashboardLayout({ children }) {
  return (
    <div>
        <Header />
        <main>{children}</main>
    </div>
  );
}
