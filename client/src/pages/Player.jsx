import React, { useState, useRef, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Play, Pause, Volume2, VolumeX, Maximize, SkipForward, Rewind, FastForward, Users, ListVideo } from 'lucide-react';
import { motion } from 'framer-motion';
import axios from 'axios';

const Player = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const playerRef = useRef(null);
  const wrapperRef = useRef(null);
  const timerRef = useRef(null);

  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [played, setPlayed] = useState(0);
  const [cartoon, setCartoon] = useState(null);
  const [showControls, setShowControls] = useState(true);
  const [currentEpisodeIndex, setCurrentEpisodeIndex] = useState(0);

  useEffect(() => {
    // If id is 'bbb' (hardcoded hero click), set dummy data
    if (id === 'bbb') {
      setCartoon({ title: "Big Buck Bunny", type: 'Movie', videoURL: "http://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4" });
      return;
    }

    const fetchVideo = async () => {
      try {
        const { data } = await axios.get(`http://localhost:5000/api/cartoons/${id}`);
        setCartoon(data);
        setCurrentEpisodeIndex(0);
      } catch (err) {
        console.error("Cartoon not found", err);
      }
    };
    fetchVideo();
  }, [id]);

  const resetHideTimer = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      if (playing) setShowControls(false); // Only hide if currently playing
    }, 3500); // 3.5 seconds delay
  };

  const handleMouseMove = () => {
    setShowControls(true);
    resetHideTimer();
  };

  useEffect(() => {
    if (playing) {
      resetHideTimer();
    } else {
      setShowControls(true);
      if (timerRef.current) clearTimeout(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [playing]);

  const togglePlay = () => {
    // We handle the event manually if the user clicked the wrapper
    if (playerRef.current) {
      if (playing) {
        playerRef.current.pause();
      } else {
        playerRef.current.play();
      }
      setPlaying(!playing);
    }
  };

  const toggleMute = () => {
    if (playerRef.current) {
      playerRef.current.muted = !muted;
      setMuted(!muted);
    }
  };

  const handleTimeUpdate = () => {
    if (playerRef.current) {
      const current = playerRef.current.currentTime;
      const duration = playerRef.current.duration;
      if (duration > 0) setPlayed(current / duration);
    }
  };

  const handleSkipIntro = () => {
    if (playerRef.current) playerRef.current.currentTime += 85;
  };

  const skipForward = () => {
    if (playerRef.current) playerRef.current.currentTime += 10;
  };

  const skipBackward = () => {
    if (playerRef.current) playerRef.current.currentTime -= 10;
  };

  const toggleFullscreen = () => {
    const elem = wrapperRef.current;
    if (!document.fullscreenElement) {
      elem.requestFullscreen().catch(err => console.error(err));
    } else {
      document.exitFullscreen();
    }
  };

  if (!cartoon) return <div className="min-vh-100 bg-black text-white d-flex align-items-center justify-content-center">Loading Video...</div>;

  const isSeries = cartoon.type === 'Series';
  const episodes = cartoon.episodes || [];
  const currentVideoSrc = isSeries && episodes.length > 0
    ? episodes[currentEpisodeIndex].videoURL
    : cartoon.videoURL;
    
  const currentTitle = isSeries && episodes.length > 0 
    ? `${cartoon.title} - ${episodes[currentEpisodeIndex].title}`
    : cartoon.title;

  return (
    <div
      ref={wrapperRef}
      className="w-100 vh-100 bg-black text-white position-relative overflow-hidden"
      onMouseMove={handleMouseMove}
      onClick={handleMouseMove}
      onMouseLeave={() => playing && setShowControls(false)}
      style={{ cursor: showControls ? 'default' : 'none' }}
    >
      {/* Top Controls Overlay */}
      <motion.div
        animate={{ opacity: showControls ? 1 : 0 }}
        transition={{ duration: 0.3 }}
        className="position-absolute top-0 start-0 w-100 p-4 z-3 d-flex justify-content-between align-items-start"
        style={{ pointerEvents: showControls ? 'auto' : 'none', background: 'linear-gradient(to bottom, rgba(0,0,0,0.8), transparent)' }}
      >
        <button onClick={() => navigate(-1)} className="btn btn-link text-white text-decoration-none d-flex align-items-center fs-5 p-0 hover-scale transition">
          <ArrowLeft className="me-2" size={32} /> Back
        </button>

        <div className="d-flex align-items-center gap-3">
          {isSeries && episodes.length > 0 && (
            <div className="dropdown">
              <button onClick={(e) => e.stopPropagation()} className="btn btn-outline-light d-flex align-items-center fw-bold shadow-lg" type="button" data-bs-toggle="dropdown" aria-expanded="false">
                <ListVideo className="me-2" size={20} /> Episodes
              </button>
              <ul className="dropdown-menu dropdown-menu-end bg-dark border-secondary shadow-lg mt-2" style={{ maxHeight: '60vh', overflowY: 'auto' }}>
                {episodes.map((ep, idx) => (
                  <li key={ep._id || idx}>
                    <button 
                      className={`dropdown-item py-2 d-flex align-items-center justify-content-between text-white ${currentEpisodeIndex === idx ? 'bg-danger' : ''}`}
                      onMouseEnter={(e) => { if(currentEpisodeIndex !== idx) e.currentTarget.style.backgroundColor = '#333' }}
                      onMouseLeave={(e) => { if(currentEpisodeIndex !== idx) e.currentTarget.style.backgroundColor = 'transparent' }}
                      onClick={(e) => {
                        e.stopPropagation();
                        setCurrentEpisodeIndex(idx);
                        setPlayed(0); 
                        if (playerRef.current) {
                          playerRef.current.load();
                          playerRef.current.play();
                          setPlaying(true);
                        }
                      }}
                    >
                      <span className="fw-bold">{idx + 1}. {ep.title}</span>
                      {ep.duration && <span className="small text-white-50 ms-3">{ep.duration}m</span>}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <button onClick={() => navigate(`/watch-together?v=${id}`)} className="btn btn-danger d-flex align-items-center fw-bold shadow-lg hover-scale transition">
            <Users className="me-2" size={20} /> Watch with Friends
          </button>
        </div>
      </motion.div>



      <div className="w-100 h-100" onClick={togglePlay}>
        {currentVideoSrc ? (
          <video
            ref={playerRef}
            src={currentVideoSrc}
            className="w-100 h-100"
            style={{ objectFit: 'contain' }}
            onTimeUpdate={handleTimeUpdate}
            onPlay={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
            playsInline
            autoPlay={playing}
          />
        ) : (
          <div className="w-100 h-100 d-flex align-items-center justify-content-center bg-black">
            <h3 className="text-secondary text-center">Video source not available.<br/><small className="fs-6 text-white-50">If this is a series, episodes may not be uploaded yet.</small></h3>
          </div>
        )}
      </div>

      {/* Custom Controls Overlay */}
      <motion.div
        animate={{ opacity: showControls ? 1 : 0 }}
        transition={{ duration: 0.3 }}
        className="position-absolute bottom-0 start-0 w-100 p-4"
        style={{
          background: 'linear-gradient(to top, rgba(0,0,0,0.8), transparent)',
          pointerEvents: showControls ? 'auto' : 'none'
        }}
      >
        {/* Progress Bar */}
        <div className="w-100 bg-secondary mb-3 pointer position-relative" style={{ height: '4px' }} onClick={(e) => {
          e.stopPropagation();
          const rect = e.currentTarget.getBoundingClientRect();
          const clickX = e.clientX - rect.left;
          const percentage = clickX / rect.width;
          if (playerRef.current && playerRef.current.duration) {
            playerRef.current.currentTime = percentage * playerRef.current.duration;
          }
        }}>
          <div className="h-100 bg-danger" style={{ width: `${Math.min(played * 100, 100)}%` }}></div>
        </div>

        <div className="d-flex justify-content-between align-items-center">
          <div className="d-flex align-items-center gap-4">
            <button onClick={(e) => { e.stopPropagation(); skipBackward(); }} className="btn btn-link text-white p-0" title="Rewind 10s">
              <Rewind size={24} />
            </button>

            <button onClick={(e) => { e.stopPropagation(); togglePlay(); }} className="btn btn-link text-white p-0">
              {playing ? <Pause size={32} /> : <Play size={32} />}
            </button>

            <button onClick={(e) => { e.stopPropagation(); skipForward(); }} className="btn btn-link text-white p-0" title="Forward 10s">
              <FastForward size={24} />
            </button>

            <button onClick={(e) => { e.stopPropagation(); toggleMute(); }} className="btn btn-link text-white p-0 ms-3">
              {muted ? <VolumeX size={32} /> : <Volume2 size={32} />}
            </button>

            <div className="fs-5 fw-semibold ms-3 text-truncate" style={{ maxWidth: '400px' }}>{currentTitle}</div>
          </div>

          <div className="d-flex align-items-center gap-4">
            <button onClick={(e) => { e.stopPropagation(); handleSkipIntro(); }} className="btn btn-light fw-bold px-3 py-1 me-2 text-dark border-0">
              Skip Intro
            </button>
            <button onClick={(e) => { e.stopPropagation(); toggleFullscreen(); }} className="btn btn-link text-white p-0">
              <Maximize size={32} />
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default Player;
