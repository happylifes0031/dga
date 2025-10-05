'use client';

import { useState } from 'react';
import { Logo } from './logo';
import { Navigation } from './navigation';
import InstallPWAButton from './install-pwa-button';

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
        <InstallPWAButton />
      </div>
    </header>
  );
};

