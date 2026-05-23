import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Search, Bell, User, PlayCircle, LogOut } from 'lucide-react';
import useAuthStore from '../store/authStore';
import axios from 'axios';

const Navbar = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [showSearch, setShowSearch] = useState(false);
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  
  const { user, logout, token } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();

  const getNavClass = (path) => {
    return location.pathname === path 
      ? "text-white fw-bold text-decoration-none transition"
      : "text-white-50 text-decoration-none hover-text-white transition cursor-pointer";
  };

  const isHomePage = location.pathname === '/';
  const navBgClass = (isHomePage && !isScrolled) ? 'bg-transparent' : 'bg-black shadow';

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 0);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (!searchTerm.trim()) {
      setSearchResults([]);
      return;
    }
    const timer = setTimeout(async () => {
      setIsSearching(true);
      try {
        const { data } = await axios.get(`http://localhost:5000/api/cartoons?search=${searchTerm}`);
        setSearchResults(data);
      } catch (err) {
        console.error(err);
      } finally {
        setIsSearching(false);
      }
    }, 300); // 300ms debounce
    return () => clearTimeout(timer);
  }, [searchTerm]);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const handleMakeAdmin = async () => {
    try {
      const { data } = await axios.post('http://localhost:5000/api/auth/make-admin', {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      alert(data.message);
      logout();
      navigate('/login');
    } catch (err) {
      alert('Error: ' + err.message);
    }
  };

  return (
    <nav className={`navbar navbar-expand-md fixed-top overflow-visible transition-colors duration-300 ${navBgClass} py-3 px-4 px-md-5`}>
      <div className="container-fluid d-flex justify-content-between align-items-center">
        <div className="d-flex align-items-center gap-4">
          <Link to="/" className="text-decoration-none">
            <h1 className="m-0 fs-3 fw-bolder text-danger tracking-wider">ToonFlix</h1>
          </Link>
          <ul className="navbar-nav d-none d-md-flex flex-row gap-4 fs-6 fw-medium text-light m-0 p-0 align-items-center">
            <li className="nav-item">
              <Link to="/" className={getNavClass('/')}>Home</Link>
            </li>
            <li className="nav-item">
              <Link to="/series" className={getNavClass('/series')}>Series</Link>
            </li>
            <li className="nav-item">
              <Link to="/movies" className={getNavClass('/movies')}>Movies</Link>
            </li>
            <li className="nav-item">
              <Link to="/trending" className={getNavClass('/trending')}>Trending</Link>
            </li>
            {user && (
              <li className="nav-item">
                <Link to="/my-list" className={getNavClass('/my-list')}>My List</Link>
              </li>
            )}
          </ul>
        </div>

        <div className="d-flex align-items-center gap-3 text-light">
          <div className="position-relative">
            <form onSubmit={(e) => e.preventDefault()} className="d-flex align-items-center bg-dark rounded px-2 py-1 border border-secondary" style={{ width: showSearch ? '240px' : '40px', transition: 'width 0.3s ease' }}>
              <Search className="cursor-pointer text-white flex-shrink-0" size={18} onClick={() => { setShowSearch(!showSearch); if(!showSearch) setTimeout(() => document.getElementById('searchInput')?.focus(), 100); }} />
              {showSearch && (
                <input id="searchInput" type="text" placeholder="Titles, genres..." className="bg-transparent border-0 text-white outline-none ms-2 w-100" style={{ fontSize: '14px', minWidth: '0px' }} value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
              )}
            </form>

            {/* Live Search Results Dropdown */}
            {showSearch && searchTerm && (
              <div className="position-absolute top-100 end-0 mt-2 rounded shadow-lg bg-dark border border-secondary overflow-hidden z-3" style={{ width: '320px', maxHeight: '400px', overflowY: 'auto' }}>
                {isSearching ? (
                  <div className="p-3 text-center text-secondary small">Searching...</div>
                ) : searchResults.length > 0 ? (
                  searchResults.map(movie => (
                    <div 
                      key={movie._id} 
                      className="d-flex align-items-center gap-3 p-2 cursor-pointer transition border-bottom border-secondary"
                      style={{ borderBottomColor: 'rgba(255,255,255,0.1)' }}
                      onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#333'}
                      onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                      onClick={() => {
                        navigate(`/watch/${movie._id}`);
                        setSearchTerm('');
                        setShowSearch(false);
                      }}
                    >
                      <img src={movie.thumbnailURL || "https://images.unsplash.com/photo-1542204165-65bf26472b9b?q=80&w=600"} alt={movie.title} onError={(e) => { e.target.onerror=null; e.target.src="https://images.unsplash.com/photo-1542204165-65bf26472b9b?q=80&w=600"; }} className="rounded object-fit-cover flex-shrink-0" style={{ width: '80px', height: '45px' }} />
                      <div className="d-flex flex-column overflow-hidden text-truncate w-100">
                        <span className="text-white fw-bold small text-truncate">{movie.title}</span>
                        <span className="text-white-50 text-truncate" style={{ fontSize: '11px' }}>{movie.genre} • {movie.ageRating}</span>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="p-3 text-center text-secondary small">No movies found for "{searchTerm}"</div>
                )}
              </div>
            )}
          </div>

          <Link to="/watch-together" title="Watch Together" className="text-primary text-decoration-none d-flex align-items-center">
            <PlayCircle size={22} />
          </Link>
          <Bell className="cursor-pointer text-white" size={22} />
          
          {user ? (
            <div className="dropdown">
              <div className="d-flex align-items-center gap-2 cursor-pointer" data-bs-toggle="dropdown" aria-expanded="false">
                <img src={user.avatar || `https://ui-avatars.com/api/?name=${user.name}&background=E50914&color=fff`} alt="user" className="rounded" width="32" height="32" />
                <span className="d-none d-md-block fw-bold small text-white text-decoration-none">{user.name}</span>
              </div>
              <ul className="dropdown-menu dropdown-menu-end bg-black border-secondary mt-3 shadow">
                {user.role === 'admin' ? (
                  <li><Link className="dropdown-item text-white hover-bg-dark" to="/admin">Admin Dashboard</Link></li>
                ) : (
                  <li><button onClick={handleMakeAdmin} className="dropdown-item text-warning hover-bg-dark">Become Admin (Demo)</button></li>
                )}
                <li><button onClick={handleLogout} className="dropdown-item text-white hover-bg-dark d-flex align-items-center"><LogOut size={16} className="me-2"/> Sign out</button></li>
              </ul>
            </div>
          ) : (
            <Link to="/login" className="btn btn-sm btn-danger fw-bold px-3">Sign In</Link>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
