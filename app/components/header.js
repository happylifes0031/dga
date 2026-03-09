'use client';

import { useRouter } from "next/navigation";
import { useState } from 'react';
import { Logo } from './logo';
import { Navigation } from './navigation';
import InstallPWAButton from './install-pwa-button';
import { Profile } from './profile';

const pages = [
  { name: 'Dashboard', href: '/dashboard' },
  { name: 'Cliënten', href: '/clients' },
  { name: 'Voedingsschemas', href: '/mealplans' },
  { name: 'Voedingsadvies', href: '/voedingsadvies' },
];

export const Header = () => {
  const router = useRouter();
  const [activePageName, setActivePageName] = useState('Agenda');

  const clickedPageName = (pageName) => {
    setActivePageName(pageName);
  };


  const handleSubmit = (e) => {
    e.preventDefault();
    // TODO: Afhandelen van login (API-call, redirect, etc)
    //alert(`Ingelogd met: ${email}`);
    //router.push("/"); // stuurt naar de hoofdpagina
  };


  return (
    <header className="topbar">
      <div className="topbar__inner">
        <div className='toolbar'>
          <Logo />
          <Profile name="chantal" image="chantal.avif" onLogout={handleSubmit} />
        </div>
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
