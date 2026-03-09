// app/layout.js
'use client';

import '../styling/globals.css';
import React, { useState } from "react";
import { useRouter } from "next/navigation";
import RegisterSW from '../components/register-sw'; // laat staan als je deze file hebt

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [wachtwoord, setWachtwoord] = useState("");
  const router = useRouter();

  const handleSubmit = (e) => {
    e.preventDefault();
    // TODO: Afhandelen van login (API-call, redirect, etc)
    //alert(`Ingelogd met: ${email}`);
    router.push("/dashboard"); // stuurt naar het dashboard
  };

   return (
    <div className="login-page-wrapper">
      <RegisterSW />
      <form className="login-form" onSubmit={handleSubmit}>
        <h2>Inloggen</h2>
        <label>
          E-mail:
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </label>
        <label>
          Wachtwoord:
          <input
            type="password"
            value={wachtwoord}
            onChange={(e) => setWachtwoord(e.target.value)}
            required
          />
        </label>
        <button type="submit">Inloggen</button>
      </form>
    </div>
  );
}
