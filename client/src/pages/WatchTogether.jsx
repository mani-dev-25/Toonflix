import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { io } from 'socket.io-client';
import axios from 'axios';

const socket = io('http://localhost:5000');

const WatchTogether = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const videoId = searchParams.get('v');
  const playerRef = useRef(null);
  const [roomId, setRoomId] = useState('');
  const [joined, setJoined] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [messages, setMessages] = useState([]);
  const [chatMessage, setChatMessage] = useState('');
  const [cartoon, setCartoon] = useState(null);

  useEffect(() => {
    socket.on('receive_message', (data) => {
      setMessages((prev) => [...prev, data]);
    });
    
    socket.on('sync_play', (time) => {
      setPlaying(true);
      if (playerRef.current) {
        if (time !== undefined && Math.abs(playerRef.current.currentTime - time) > 2) {
          playerRef.current.currentTime = time;
        }
        playerRef.current.play().catch(e => console.log('Autoplay blocked', e));
      }
    });

    socket.on('sync_pause', (time) => {
      setPlaying(false);
      if (playerRef.current) {
        if (time !== undefined) playerRef.current.currentTime = time;
        playerRef.current.pause();
      }
    });

    socket.on('receive_sync_time', (time) => {
      if (playerRef.current && Math.abs(playerRef.current.currentTime - time) > 2) {
        playerRef.current.currentTime = time;
      }
    });
    
    socket.on('sync_video', (cartoonData) => {
      if (cartoonData) setCartoon(cartoonData);
    });

    socket.on('send_sync', () => {
      if (cartoon) socket.emit('change_video', { roomId, cartoon });
      if (playing && playerRef.current) socket.emit('play', { roomId, time: playerRef.current.currentTime });
    });

    return () => {
      socket.off('receive_message');
      socket.off('sync_play');
      socket.off('sync_pause');
      socket.off('receive_sync_time');
      socket.off('sync_video');
      socket.off('send_sync');
    };
  }, [cartoon, playing, roomId]);

  useEffect(() => {
    const fetchVideo = async () => {
      if (!videoId) return;
      if (videoId === 'bbb') {
        setCartoon({ title: "Big Buck Bunny", videoURL: "http://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4" });
        return;
      }
      try {
        const { data } = await axios.get(`http://localhost:5000/api/cartoons/${videoId}`);
        setCartoon(data);
      } catch(err) {
        console.error(err);
      }
    };
    fetchVideo();
  }, [videoId]);

  const videoUrl = cartoon ? cartoon.videoURL : "http://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4";
  const displayTitle = cartoon ? cartoon.title : "Wait for Host to load a movie...";

  // Strictly enforce React Video DOM synchronization
  useEffect(() => {
    if (playerRef.current) {
      if (playing) {
        playerRef.current.play().catch(e => console.log('Autoplay blocked', e));
      } else {
        playerRef.current.pause();
      }
    }
  }, [playing, videoUrl]);

  const handleJoin = () => {
    if (roomId.trim()) {
      socket.emit('join_room', roomId);
      setJoined(true);
      
      if (cartoon) {
        socket.emit('change_video', { roomId, cartoon });
      }
      
      socket.emit('request_sync', roomId);
    }
  };

  const handleLeave = () => {
    socket.emit('leave_room', roomId);
    setJoined(false);
    navigate('/');
  };

  const handlePlay = () => {
    setPlaying(true);
    socket.emit('play', { roomId, time: playerRef.current?.currentTime || 0 }); 
    if (cartoon) socket.emit('change_video', { roomId, cartoon });
  };

  const handlePause = () => {
    setPlaying(false);
    socket.emit('pause', { roomId, time: playerRef.current?.currentTime || 0 });
  };

  const handleSeeked = () => {
    if (playerRef.current) {
      socket.emit('sync_time', { roomId, time: playerRef.current.currentTime });
    }
  };

  const sendMessage = (e) => {
    e.preventDefault();
    if (chatMessage.trim()) {
      const data = { roomId, text: chatMessage, user: 'User ' + Math.floor(Math.random() * 100) };
      socket.emit('chat_message', data);
      setChatMessage('');
    }
  };

  if (!joined) {
    return (
      <div className="min-vh-100 bg-dark text-white d-flex align-items-center justify-content-center">
        <div className="bg-black p-5 rounded shadow text-center w-100" style={{ maxWidth: '400px' }}>
          <h2 className="fs-2 fw-bold mb-4 text-danger">Watch Together</h2>
          <p className="mb-4 text-secondary">Create or join a room to sync video playback with friends.</p>
          <input 
            type="text" 
            placeholder="Enter Room Code" 
            className="form-control bg-dark text-white border-secondary mb-3 p-3"
            value={roomId}
            onChange={(e) => setRoomId(e.target.value)}
          />
          <button 
            onClick={handleJoin}
            className="btn btn-danger w-100 py-3 fw-bold"
          >
            Join / Create Room
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="container-fluid min-vh-100 bg-black text-white pt-5 mt-4">
      <div className="row h-100 g-3">
        {/* Video Section */}
        <div className="col-12 col-md-9 d-flex flex-column" style={{ height: '80vh' }}>
          <div className="bg-dark rounded overflow-hidden flex-grow-1 position-relative d-flex align-items-center justify-content-center">
            <video 
              key={videoUrl}
              ref={playerRef}
              src={videoUrl}
              className="w-100 h-100"
              style={{ objectFit: 'contain' }}
              controls
              onPlay={handlePlay}
              onPause={handlePause}
              onSeeked={handleSeeked}
              playsInline
            />
          </div>
          <div className="mt-3 d-flex justify-content-between align-items-center">
            <div>
              <h3 className="fs-4 fw-bold text-danger">{displayTitle}</h3>
              <p className="text-secondary small mb-0">Room: {roomId} — Playback is synced with everyone in the room.</p>
            </div>
            <button onClick={handleLeave} className="btn btn-outline-danger fw-bold rounded-pill px-4" title="Disconnect and exit room">
              Leave Party
            </button>
          </div>
        </div>

        {/* Chat Section */}
        <div className="col-12 col-md-3">
          <div className="bg-dark rounded d-flex flex-column h-100" style={{ maxHeight: '80vh' }}>
            <div className="p-3 bg-secondary text-center fw-bold border-bottom border-dark">Live Chat</div>
            <div className="flex-grow-1 p-3 overflow-auto d-flex flex-column gap-2">
              {messages.map((msg, i) => (
                <div key={i} className="bg-secondary p-2 rounded w-auto" style={{ maxWidth: '90%' }}>
                  <span className="text-danger small fw-bold d-block">{msg.user}</span>
                  <span className="small">{msg.text}</span>
                </div>
              ))}
            </div>
            <form onSubmit={sendMessage} className="p-3 border-top border-dark">
              <div className="input-group">
                <input 
                  type="text" 
                  className="form-control bg-dark text-white border-secondary"
                  placeholder="Say..."
                  value={chatMessage}
                  onChange={(e) => setChatMessage(e.target.value)}
                />
                <button type="submit" className="btn btn-danger fw-bold">Send</button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WatchTogether;
