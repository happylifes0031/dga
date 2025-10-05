// app/layout.js
'use client';

import '../styling/globals.css';
import React, { useState } from "react";
import { useRouter } from "next/navigation";
import RegisterSW from '../components/register-sw'; // laat staan als je deze file hebt

export default function RootLayout({ children }) {
  const [email, setEmail] = useState("");
  const [wachtwoord, setWachtwoord] = useState("");
  const router = useRouter();

  const metadata = {
    title: 'De Groene Appel – Agenda',
    description: 'Interne agenda voor diëtisten',
    icons: {
      icon: '/icons/icon-192.png',
      apple: '/icons/icon-192.png',
    },
    manifest: '/site.webmanifest',
  };


  const handleSubmit = (e) => {
    e.preventDefault();
    // TODO: Afhandelen van login (API-call, redirect, etc)
    //alert(`Ingelogd met: ${email}`);
    router.push("/clients"); // stuurt naar de hoofdpagina
  };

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
        <div className="login-page-wrapper">
          <form className="login-form" onSubmit={handleSubmit}>
            <h2>Inloggen</h2>
            <label>
              E-mail:
              <input
                type="email"
                value={'test@dga.nl'}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </label>
            <label>
              Wachtwoord:
              <input
                type="password"
                value={"whatever"}
                onChange={(e) => setWachtwoord(e.target.value)}
                required
              />
            </label>
            <button type="submit">Inloggen</button>
          </form>
        </div>
      </body>
    </html>
  );
}