import React from "react";
import leftPaw from "../assets/icons/lefthand_teddy.png";
import rightPaw from "../assets/icons/righthand_teddy.png";
import sparkleHeart from "../assets/icons/sparkel_heart.png";

export default function TeddyHug({ visible, onClose, message }) {
  if (!visible) return null;

  return (
    <div className="teddy-hug-overlay" onClick={onClose}>
      <div
        className="teddy-hug-backdrop"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="teddy-hug-wrapper">
          <div className="teddy-hug-glow" />
          <div className="teddy-hug-sparkles" />

          <img
            src={leftPaw}
            alt="Soft teddy paw"
            className="teddy-paw teddy-paw-left"
          />
          <img
            src={rightPaw}
            alt="Soft teddy paw"
            className="teddy-paw teddy-paw-right"
          />

          <div className="teddy-hug-heart">
            <img
              src={sparkleHeart}
              alt="Warm glowing heart"
              className="teddy-hug-heart-img"
            />
          </div>
          <div className="teddy-hug-pill">Warm hug sent!</div>
          <p className="teddy-hug-text">{message || "You've got this."}</p>
        </div>
      </div>
    </div>
  );
}
