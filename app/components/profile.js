import React from "react";
import "../styling/globals.css";

export const Profile = ({ name, image, onLogout }) => {
  return (
    <div className="profile">
      <img src={`./images/${image}`} alt={name} className="profile__image" />
      <div className="profile__info">
        <span className="profile__name">Hi, {name}!</span>
        { onLogout && (
          <button className="profile__logout" onClick={onLogout}>
            Log uit
          </button>
        )}
      </div>
    </div>
  );
}
