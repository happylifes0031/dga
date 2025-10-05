'use client';

import { useState } from 'react';
import { Logo } from './logo';
import { Navigation } from './navigation';
import { Profile } from './profile';

const pages = [
  { name: 'Cliënten', href: '/clients' },
  { name: 'Voedingsschemas', href: '/voedingsschemas' },
  { name: 'Voedingsadvies', href: '/voedingsadvies' },
];

export const Header = () => {
  const [activePageName, setActivePageName] = useState('Agenda');

  const clickedPageName = (pageName) => {
    setActivePageName(pageName);
  };

  return (
    <header className="topbar">
      <div className="topbar__inner">
        <div className='toolbar'>
          <Logo />
          <Profile name="chantal" image="chantal.avif" onLogout={ () => { console.log("log uit")} } />
        </div>
        <Navigation
          pages={pages}
          activePageName={activePageName}
          clickedPageName={clickedPageName}
        />
      </div>
    </header>
  );
};