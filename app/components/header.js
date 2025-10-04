'use client';

import { useState } from 'react';
import { Logo } from './logo';
import { Navigation } from './navigation';

const pages = [
  { name: 'Cliënten', href: '/clients' },
  { name: 'Voedings Schema', href: '/ai' },
  { name: 'Voedings Advies', href: '/ai' },
];

export const Header = () => {
  const [activePageName, setActivePageName] = useState('Agenda');

  const clickedPageName = (pageName) => {
    setActivePageName(pageName);
  };

  return (
    <header className="topbar">
      <div className="topbar__inner">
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