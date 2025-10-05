'use client';

import { useState } from 'react';
import { Logo } from './logo';
import { Navigation } from './navigation';

const pages = [
  { name: 'Agenda', href: '/' },
  { name: 'Cliënten', href: '/clients' },
  { name: 'Voedings Advies', href: '/ai' },
];

export const Header = () => {
  const [activePageName, setActivePageName] = useState('Agenda');

  const clickedPageName = (pageName) => {
    setActivePageName(pageName);
  };

  return (
    <header className="topbar">
      <div className="container topbar__inner">
        <Logo />
        <Navigation
          pages={pages}
          activePageName={activePageName}
          clickedPageName={clickedPageName}
        />
      </div>
    </header>
  );
};
import InstallPWAButton from './install-pwa-button';

export function Header() {
  return (
    <header className="topbar">
      {/* ... jouw bestaande header ... */}
      <nav className="nav">
        {/* ... jouw links ... */}
        <InstallPWAButton />
      </nav>
    </header>
  );
}
