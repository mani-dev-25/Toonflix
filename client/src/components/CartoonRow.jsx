import React, { useRef, useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { PlayCircle, PlusCircle, ThumbsUp, ChevronLeft, ChevronRight, Check } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const CartoonRow = ({ title, isLarge = false, fetchUrl }) => {
  const rowRef = useRef(null);
  const navigate = useNavigate();
  const [cartoons, setCartoons] = useState([]);
  const [savedIds, setSavedIds] = useState(new Set());
  const [likedIds, setLikedIds] = useState(new Set());

  useEffect(() => {
    const fetchData = async () => {
      if (!fetchUrl) return;
      try {
        const { data } = await axios.get(fetchUrl);
        setCartoons(data);
      } catch (err) {
        console.error("Failed to fetch cartoons", err);
      }
    };
    fetchData();
  }, [fetchUrl]);

  const scrollLeft = () => {
    if (rowRef.current) rowRef.current.scrollBy({ left: -window.innerWidth / 2, behavior: 'smooth' });
  };

  const scrollRight = () => {
    if (rowRef.current) rowRef.current.scrollBy({ left: window.innerWidth / 2, behavior: 'smooth' });
  };

  const handleSave = async (e, id) => {
    e.stopPropagation();
    try {
      const token = localStorage.getItem('token');
      if (!token) return alert('Please Login to save videos!');
      await axios.post('http://localhost:5000/api/auth/favorites', { cartoonId: id }, { headers: { Authorization: `Bearer ${token}` }});
      setSavedIds(prev => {
        const newSet = new Set(prev);
        if (newSet.has(id)) newSet.delete(id);
        else newSet.add(id);
        return newSet;
      });
    } catch(err) {
      console.error(err);
      alert('Failed to save to My List');
    }
  };

  const handleLike = async (e, id) => {
    e.stopPropagation();
    if (likedIds.has(id)) return; // Prevent multiple likes in same session for UI simplicity
    try {
      const token = localStorage.getItem('token');
      if (!token) return alert('Please Login to like videos!');
      await axios.post(`http://localhost:5000/api/cartoons/${id}/like`, {}, { headers: { Authorization: `Bearer ${token}` }});
      setLikedIds(prev => new Set(prev).add(id));
    } catch(err) {
      console.error(err);
      alert('Failed to like video');
    }
  };

  if (!cartoons || cartoons.length === 0) return null;

  return (
    <div className="my-4 position-relative ps-4 ps-md-5">
      <h2 className="fs-4 fw-bold mb-3 text-light">{title}</h2>
      
      <button 
        onClick={scrollLeft}
        className="btn position-absolute start-0 z-3 text-white h-100 d-flex align-items-center justify-content-center hover-scale transition"
        style={{ top: '0', width: '50px', backgroundColor: 'rgba(0,0,0,0.5)', border: 'none' }}
      >
        <ChevronLeft size={32} />
      </button>

      <div 
        ref={rowRef}
        className="d-flex gap-3 overflow-x-auto hide-scrollbar py-3 pe-5"
        style={{ scrollBehavior: 'smooth' }}
      >
        {cartoons.map((cartoon) => {
          const isSaved = savedIds.has(cartoon._id);
          const isLiked = likedIds.has(cartoon._id);
          
          return (
            <motion.div 
              key={cartoon._id}
              onClick={() => navigate(`/watch/${cartoon._id}`)}
              whileHover={{ scale: 1.05, zIndex: 10 }}
              className={`flex-shrink-0 shadow cursor-pointer rounded overflow-hidden position-relative`}
              style={{ 
                width: isLarge ? '250px' : '200px', 
                height: isLarge ? '350px' : '150px',
                transition: 'all 0.3s ease'
              }}
            >
              <img 
                src={cartoon.thumbnailURL || "https://images.unsplash.com/photo-1542204165-65bf26472b9b?q=80&w=600&auto=format"} 
                onError={(e) => { e.target.onerror = null; e.target.src = "https://images.unsplash.com/photo-1542204165-65bf26472b9b?q=80&w=600&auto=format"; }}
                alt={cartoon.title} 
                className="w-100 h-100 object-fit-cover rounded"
              />
              
              <div className="position-absolute top-0 start-0 w-100 h-100 d-flex flex-column justify-content-end p-3 text-white"
                   style={{ background: 'linear-gradient(transparent, rgba(0,0,0,0.9))' }}>
                <div className="d-flex align-items-center gap-2 mb-2">
                  <PlayCircle size={28} className="text-white hover-scale transition cursor-pointer" onClick={(e) => { e.stopPropagation(); navigate(`/watch/${cartoon._id}`); }} />
                  {isSaved ? (
                    <Check size={28} className="text-success hover-scale transition cursor-pointer" onClick={(e) => handleSave(e, cartoon._id)} title="Remove from My List" />
                  ) : (
                    <PlusCircle size={28} className="text-white hover-scale transition cursor-pointer" onClick={(e) => handleSave(e, cartoon._id)} title="Save to My List" />
                  )}
                  <ThumbsUp size={24} className={`ms-auto hover-scale transition cursor-pointer ${isLiked ? 'text-primary' : 'text-white'}`} onClick={(e) => handleLike(e, cartoon._id)} title="Like" />
                </div>
                <p className="mb-0 fw-bold small">{cartoon.title}</p>
              </div>
            </motion.div>
          );
        })}
      </div>

      <button 
        onClick={scrollRight}
        className="btn position-absolute end-0 z-3 text-white h-100 d-flex align-items-center justify-content-center hover-scale transition"
        style={{ top: '0', width: '50px', backgroundColor: 'rgba(0,0,0,0.5)', border: 'none' }}
      >
        <ChevronRight size={32} />
      </button>
    </div>
  );
};

export default CartoonRow;
