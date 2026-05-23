import React, { useState, useEffect, useRef } from 'react';
import { Play, Info, ChevronLeft, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const Hero = () => {
  const navigate = useNavigate();
  const [cartoons, setCartoons] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const loopStartRef = useRef(0);

  useEffect(() => {
    const fetchHero = async () => {
      try {
        const { data } = await axios.get('http://localhost:5000/api/cartoons');
        if (data && data.length > 0) {
          setCartoons(data);
        }
      } catch (err) {
        console.error("Failed to fetch hero cartoons", err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchHero();
  }, []);

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % cartoons.length);
  };

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev - 1 + cartoons.length) % cartoons.length);
  };

  if (isLoading) {
    return (
      <div className="position-relative w-100 bg-dark placeholder-glow d-flex flex-column justify-content-center" style={{ aspectRatio: '16/9', minHeight: '500px', maxHeight: '85vh', overflow: 'hidden' }}>
        <div className="position-relative z-3 d-flex flex-column gap-3 w-100" style={{ marginLeft: '80px', maxWidth: '600px', paddingRight: '20px' }}>
          <div className="placeholder col-8 bg-secondary rounded" style={{ height: '60px' }}></div>
          <div className="placeholder col-12 bg-secondary rounded mt-3" style={{ height: '20px' }}></div>
          <div className="placeholder col-10 bg-secondary rounded" style={{ height: '20px' }}></div>
          <div className="d-flex gap-3 mt-4">
            <div className="placeholder col-4 col-md-3 bg-secondary rounded" style={{ height: '50px' }}></div>
            <div className="placeholder col-4 col-md-3 bg-secondary rounded" style={{ height: '50px' }}></div>
          </div>
        </div>
      </div>
    );
  }

  const heroCartoon = cartoons.length > 0 ? cartoons[currentIndex] : null;

  const displayTitle = heroCartoon ? heroCartoon.title : "Big Buck Bunny";
  const displayDesc = heroCartoon ? heroCartoon.description : "A large and lovable rabbit deals with three bullying rodents: a flying squirrel, a marmot, and a chinchilla. An open-source classic known for its beautiful 3D animation.";
  
  let displayVideo = "http://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4";
  if (heroCartoon) {
    if (heroCartoon.type === 'Series' && heroCartoon.episodes && heroCartoon.episodes.length > 0) {
      displayVideo = heroCartoon.episodes[0].videoURL;
    } else if (heroCartoon.videoURL) {
      displayVideo = heroCartoon.videoURL;
    }
  }
  const playUrl = heroCartoon ? `/watch/${heroCartoon._id}` : '/watch/bbb';

  const handleLoadedMetadata = (e) => {
    const video = e.target;
    if (video.duration > 120) {
      // Find the middle of the movie and step back 60 seconds
      const middleStart = Math.max(0, (video.duration / 2) - 60);
      loopStartRef.current = middleStart;
      video.currentTime = middleStart;
    } else {
      loopStartRef.current = 0;
    }
  };

  const handleTimeUpdate = (e) => {
    const video = e.target;
    // Loop strictly after 120 seconds of playback from the calculated middle
    if (video.duration > 120 && video.currentTime >= loopStartRef.current + 120) {
      video.currentTime = loopStartRef.current;
    }
  };

  return (
    <div className="position-relative w-100 text-white d-flex flex-column justify-content-center" style={{ aspectRatio: '16/9', minHeight: '500px', maxHeight: '85vh', overflow: 'hidden' }}>
      
      {/* Background Video */}
      <AnimatePresence mode="wait">
        <motion.div 
          key={displayVideo}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1 }}
          className="position-absolute top-0 start-0 w-100 h-100"
        >
          <video 
            className="w-100 h-100" 
            style={{ objectFit: 'cover' }}
            autoPlay 
            loop 
            muted 
            playsInline
            onLoadedMetadata={handleLoadedMetadata}
            onTimeUpdate={handleTimeUpdate}
          >
            <source src={displayVideo} />
          </video>
        </motion.div>
      </AnimatePresence>

      {/* Gradient Overlays */}
      <div className="position-absolute top-0 start-0 w-100 h-100 z-1" style={{ background: 'linear-gradient(to right, rgba(20,20,20,1) 0%, rgba(20,20,20,0.6) 40%, transparent 100%)' }}></div>
      <div className="position-absolute bottom-0 start-0 w-100 z-1" style={{ height: '40%', background: 'linear-gradient(to top, rgba(20,20,20,1) 0%, transparent 100%)' }}></div>

      {/* Left/Right Carousel Controls */}
      {cartoons.length > 1 && (
        <>
          <button 
            onClick={handlePrev} 
            className="btn position-absolute start-0 z-3 text-white h-100 d-flex align-items-center justify-content-center" 
            style={{ top: 0, width: '60px', background: 'transparent', border: 'none' }}
          >
            <ChevronLeft size={64} style={{ filter: 'drop-shadow(2px 4px 6px black)' }} className="hover-scale transition" />
          </button>
          
          <button 
            onClick={handleNext} 
            className="btn position-absolute end-0 z-3 text-white h-100 d-flex align-items-center justify-content-center" 
            style={{ top: 0, width: '80px', background: 'linear-gradient(to left, rgba(0,0,0,0.8), transparent)', border: 'none' }}
          >
            <ChevronRight size={64} style={{ filter: 'drop-shadow(2px 4px 6px black)' }} className="hover-scale transition" />
          </button>
        </>
      )}

      {/* Content */}
      <div className="position-relative z-3 d-flex flex-column gap-3 w-100" style={{ marginLeft: '80px', maxWidth: '600px', paddingRight: '20px' }}>
        <AnimatePresence mode="wait">
          <motion.div key={`info-${displayTitle}`} initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 30 }} transition={{ duration: 0.5 }}>
            <h1 
              className="display-5 display-md-2 fw-bold font-serif mb-3 text-shadow-lg"
              style={{ overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}
            >
              {displayTitle}
            </h1>
            
            <p 
              className="fs-5 text-light text-shadow-md mb-4"
              style={{ maxHeight: '120px', overflow: 'hidden', textOverflow: 'ellipsis', display: '-webkit-box', WebkitLineClamp: 4, WebkitBoxOrient: 'vertical' }}
            >
              {displayDesc}
            </p>

            <div className="d-flex gap-3">
              <button onClick={() => navigate(playUrl)} className="btn btn-light d-flex align-items-center fw-bold px-4 py-2 fs-5 shadow-lg hover-scale transition">
                <Play className="me-2" size={24} fill="currentColor" /> Play
              </button>
              <button onClick={() => alert("More info details panel coming in V2!")} className="btn btn-secondary d-flex align-items-center fw-bold px-4 py-2 fs-5 text-white shadow-lg hover-scale transition" style={{ backgroundColor: 'rgba(109, 109, 110, 0.7)', border: 'none' }}>
                <Info className="me-2" size={24} /> More Info
              </button>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
};

export default Hero;
