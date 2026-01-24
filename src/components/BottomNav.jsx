import React from "react"
import { useLocation, useNavigate } from "react-router-dom"

export default function BottomNav(){
  const navigate = useNavigate()
  const location = useLocation()

  const path = location.pathname || ""

  let active = "home"
  if (path.startsWith("/mood")) {
    active = "mood"
  } else if (path.startsWith("/comfort")) {
    active = "journal"
  } else if (path.startsWith("/ai")) {
    active = "ai"
  } else if (path.startsWith("/privacy")) {
    active = "privacy"
  } else if (path === "/" || path.startsWith("/home") || path.startsWith("/period")) {
    active = "home"
  }

  return (
    <>
    <div className="bottom-nav-spacer" />
    <nav className="home-bottom-nav">
      <button
        type="button"
        onClick={() => navigate("/home")}
        className={active === "home" ? "nav-item nav-item-active" : "nav-item"}
      >
        <span className="nav-emoji">🏠</span>
        <span className="nav-label">Home</span>
      </button>
      <button
        type="button"
        onClick={() => navigate("/mood")}
        className={active === "mood" ? "nav-item nav-item-active" : "nav-item"}
      >
        <span className="nav-emoji">💭</span>
        <span className="nav-label">Mood</span>
      </button>
      <button
        type="button"
        onClick={() => navigate("/ai")}
        className={active === "ai" ? "nav-item nav-item-active" : "nav-item"}
      >
        <span className="nav-emoji">💜</span>
        <span className="nav-label">Bloom AI</span>
      </button>
      <button
        type="button"
        onClick={() => navigate("/comfort")}
        className={active === "journal" ? "nav-item nav-item-active" : "nav-item"}
      >
        <span className="nav-emoji">📓</span>
        <span className="nav-label">Journal</span>
      </button>
      <button
        type="button"
        onClick={() => navigate("/privacy")}
        className={active === "privacy" ? "nav-item nav-item-active" : "nav-item"}
      >
        <span className="nav-emoji">🔒</span>
        <span className="nav-label">Privacy</span>
      </button>
    </nav>
    </>
  )
}

