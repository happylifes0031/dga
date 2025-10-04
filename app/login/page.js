// app/layout.js
'use client';

import '../styling/globals.css';
import React, { useState } from "react";
import { useRouter } from "next/navigation";


export default function RootLayout({ children }) {
  const [email, setEmail] = useState("");
  const [wachtwoord, setWachtwoord] = useState("");
  const router = useRouter();

  const handleSubmit = (e) => {
    e.preventDefault();
    // TODO: Afhandelen van login (API-call, redirect, etc)
    //alert(`Ingelogd met: ${email}`);
    router.push("/dashboard"); // stuurt naar de hoofdpagina
  };

  return (
    <html lang="nl">
      <body>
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