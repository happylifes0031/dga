'use client';
import { useEffect, useState } from 'react';

export default function InstallPWAButton() {
  const [deferred, setDeferred] = useState(null);
  const [canInstall, setCanInstall] = useState(false);

  useEffect(() => {
    const onPrompt = (e) => {
      e.preventDefault();          // onderdruk de automatische banner
      setDeferred(e);              // bewaar het event
      setCanInstall(true);         // toon onze knop
    };
    window.addEventListener('beforeinstallprompt', onPrompt);
    return () => window.removeEventListener('beforeinstallprompt', onPrompt);
  }, []);

  async function handleInstall() {
    if (!deferred) return;
    deferred.prompt();                      // toon Chrome install-dialoog
    await deferred.userChoice;              // (optioneel) wacht op keuze
    setDeferred(null);
    setCanInstall(false);
  }

  if (!canInstall) return null;
  return (
    <button className="select" onClick={handleInstall} style={{ marginLeft: 8 }}>
      Installeren
    </button>
  );
}
