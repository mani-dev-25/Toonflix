import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { PlayCircle, PlusCircle, ThumbsUp, Check } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const CartoonGrid = ({ title, fetchUrl }) => {
  const navigate = useNavigate();
  const [cartoons, setCartoons] = useState([]);
  const [savedIds, setSavedIds] = useState(new Set());
  const [likedIds, setLikedIds] = useState(new Set());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      if (!fetchUrl) return;
      try {
        setLoading(true);
        const token = localStorage.getItem('token');
        const config = token ? { headers: { Authorization: `Bearer ${token}` } } : {};
        const { data } = await axios.get(fetchUrl, config);
        setCartoons(data);
        if (fetchUrl.includes('favorites')) {
          setSavedIds(new Set(data.map(c => c._id)));
        }
        if (fetchUrl.includes('likes')) {
          setLikedIds(new Set(data.map(c => c._id)));
        }
      } catch (err) {
        console.error("Failed to fetch cartoons", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [fetchUrl]);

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
    if (likedIds.has(id)) return;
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

  return (
    <div className="container-fluid py-5 px-4 px-md-5 mt-5">
      <h2 className="fs-3 fw-bold mb-4 text-light">{title}</h2>
      
      {loading ? (
        <div className="text-secondary text-center py-5">Loading...</div>
      ) : (!cartoons || cartoons.length === 0) ? (
        <div className="text-secondary text-center py-5">No content found in this category yet.</div>
      ) : (
        <div className="d-flex flex-wrap justify-content-center justify-content-md-start gap-4">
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
                  width: '240px', 
                  height: '340px',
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
      )}
    </div>
  );
};

export default CartoonGrid;
