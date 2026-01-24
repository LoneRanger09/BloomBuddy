import React from "react";
import { BrowserRouter, Routes, Route, Outlet } from "react-router-dom";

import Welcome from "./pages/Welcome";
import Home from "./pages/Home";
import Period from "./pages/Period";
import Mood from "./pages/Mood";
import Comfort from "./pages/Comfort";
import Privacy from "./pages/Privacy";
import AI from "./pages/AI";
import BottomNav from "./components/BottomNav";

function MainLayout() {
  return (
    <>
      <Outlet />
      <BottomNav />
    </>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Welcome />} />
        <Route element={<MainLayout />}>
          <Route path="/home" element={<Home />} />
          <Route path="/period" element={<Period />} />
          <Route path="/mood" element={<Mood />} />
          <Route path="/comfort" element={<Comfort />} />
          <Route path="/privacy" element={<Privacy />} />
          <Route path="/ai" element={<AI />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
