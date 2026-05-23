import React from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Player from './pages/Player';
import WatchTogether from './pages/WatchTogether';
import Login from './pages/Login';
import Register from './pages/Register';
import VerifyOTP from './pages/VerifyOTP';
import Admin from './pages/Admin';
import Movies from './pages/Movies';
import Series from './pages/Series';
import Trending from './pages/Trending';
import MyList from './pages/MyList';

const AppContent = () => {
  const location = useLocation();
  const hideNavbar = location.pathname.startsWith('/watch/');

  return (
    <div className="bg-dark text-white min-vh-100 font-sans">
      {!hideNavbar && <Navbar />}
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/verify-otp" element={<VerifyOTP />} />
        <Route path="/movies" element={<Movies />} />
        <Route path="/series" element={<Series />} />
        <Route path="/trending" element={<Trending />} />
        <Route path="/my-list" element={<MyList />} />
        <Route path="/watch/:id" element={<Player />} />
        <Route path="/watch-together" element={<WatchTogether />} />
        <Route path="/admin" element={<Admin />} />
      </Routes>
    </div>
  );
};

function App() {
  return (
    <Router>
      <AppContent />
    </Router>
  );
}

export default App;
