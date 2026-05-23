import React, { useState, useEffect } from 'react';
import axios from 'axios';
import useAuthStore from '../store/authStore';
import { Upload, Plus, Film, Video } from 'lucide-react';

const Admin = () => {
  const { token, user } = useAuthStore();
  const [formData, setFormData] = useState({
    title: '', description: '', genre: '', thumbnailURL: '', videoURL: '', ageRating: 'All', mood: 'Happy', type: 'Movie'
  });
  const [status, setStatus] = useState('');

  const [episodeData, setEpisodeData] = useState({
    seriesId: '', title: '', videoURL: '', duration: ''
  });
  const [episodeStatus, setEpisodeStatus] = useState('');
  const [seriesList, setSeriesList] = useState([]);

  useEffect(() => {
    if (user && user.role === 'admin') {
      fetchSeries();
    }
  }, [user]);

  const fetchSeries = async () => {
    try {
      const { data } = await axios.get('http://localhost:5000/api/cartoons?type=Series');
      setSeriesList(data);
    } catch(err) {
      console.error(err);
    }
  };

  if (!user || user.role !== 'admin') {
    return (
      <div className="min-vh-100 bg-black text-white d-flex align-items-center justify-content-center">
        <h1 className="display-5 text-danger">Access Denied: Admins Only</h1>
      </div>
    );
  }

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });
  const handleEpisodeChange = (e) => setEpisodeData({ ...episodeData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = { ...formData };
      if (payload.type === 'Series') {
        delete payload.videoURL; // Don't send empty videoURL for series
      }
      
      await axios.post('http://localhost:5000/api/cartoons', payload, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setStatus(`${formData.type === 'Movie' ? 'Movie' : 'Series'} uploaded successfully!`);
      setFormData({ title: '', description: '', genre: '', thumbnailURL: '', videoURL: '', ageRating: 'All', mood: 'Happy', type: 'Movie' });
      if (formData.type === 'Series') fetchSeries();
    } catch (err) {
      setStatus(`Error: ${err.response?.data?.error || err.response?.data?.message || err.message}`);
    }
  };

  const handleEpisodeSubmit = async (e) => {
    e.preventDefault();
    if (!episodeData.seriesId) return setEpisodeStatus('Error: Please select a Series');
    try {
      await axios.post(`http://localhost:5000/api/cartoons/${episodeData.seriesId}/episodes`, episodeData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setEpisodeStatus('Episode added successfully!');
      setEpisodeData({ seriesId: episodeData.seriesId, title: '', videoURL: '', duration: '' });
    } catch (err) {
      setEpisodeStatus(`Error: ${err.response?.data?.error || err.response?.data?.message || err.message}`);
    }
  };

  return (
    <div className="min-vh-100 bg-dark text-white pt-5 px-3 px-md-5 pb-5">
      <div className="container pt-5">
        <div className="d-flex align-items-center gap-3 mb-5">
          <Film size={40} className="text-danger" />
          <h1 className="display-5 fw-bold mb-0">Admin Dashboard</h1>
        </div>
        
        {/* Main Upload Form */}
        <div className="bg-black p-4 p-md-5 rounded shadow mx-auto mb-5" style={{ maxWidth: '800px' }}>
          <h2 className="fs-3 fw-bold mb-4 d-flex align-items-center">
            <Upload className="me-2" /> Upload New Movie or Series
          </h2>
          {status && <div className={`alert p-3 mb-4 ${status.includes('Error') ? 'alert-danger' : 'alert-success'}`}>{status}</div>}
          
          <form onSubmit={handleSubmit} className="d-flex flex-column gap-3">
            <div className="row g-3">
              <div className="col-12 col-md-6">
                <label className="form-label text-white-50 small mb-1">Title</label>
                <input name="title" value={formData.title} onChange={handleChange} placeholder="e.g. Big Buck Bunny" className="form-control bg-dark text-white border-secondary p-3" required />
              </div>
              <div className="col-12 col-md-6">
                <label className="form-label text-white-50 small mb-1">Type</label>
                <select name="type" value={formData.type} onChange={handleChange} className="form-select bg-dark text-white border-secondary p-3">
                  <option value="Movie">Movie (Single Video)</option>
                  <option value="Series">Series (Multiple Episodes)</option>
                </select>
              </div>
            </div>
            
            <div className="row g-3">
              <div className="col-12 col-md-6">
                <label className="form-label text-white-50 small mb-1">Genre</label>
                <input name="genre" value={formData.genre} onChange={handleChange} placeholder="e.g. 3D Animation, Fantasy, Comedy" className="form-control bg-dark text-white border-secondary p-3" required />
              </div>
              <div className="col-12 col-md-6">
                <label className="form-label text-white-50 small mb-1">Cover Image (Thumbnail URL)</label>
                <input name="thumbnailURL" value={formData.thumbnailURL} onChange={handleChange} placeholder="e.g. https://images.unsplash.com/photo-..." className="form-control bg-dark text-white border-secondary p-3" required />
              </div>
            </div>

            <div>
              <label className="form-label text-white-50 small mb-1">Synopsis / Description</label>
              <textarea name="description" value={formData.description} onChange={handleChange} placeholder="e.g. A large and lovable rabbit deals with three bullying rodents..." rows="3" className="form-control bg-dark text-white border-secondary p-3" required />
            </div>
            
            <div>
              <label className="form-label text-white-50 small mb-1">
                Video Source (Direct MP4 URL) 
                {formData.type === 'Series' && ' - Optional for Series (add episodes below instead)'}
              </label>
              <input name="videoURL" value={formData.videoURL} onChange={handleChange} placeholder="e.g. http://commondatastorage.googleapis.com/..." className="form-control bg-dark text-white border-secondary p-3" required={formData.type === 'Movie'} />
            </div>
            
            <div className="row g-3">
              <div className="col-12 col-md-6">
                <label className="form-label text-white-50 small mb-1">Age Rating</label>
                <select name="ageRating" value={formData.ageRating} onChange={handleChange} className="form-select bg-dark text-white border-secondary p-3">
                  <option value="All">All Ages</option>
                  <option value="13+">13+</option>
                  <option value="18+">18+ (Adult Animation)</option>
                </select>
              </div>
              <div className="col-12 col-md-6">
                <label className="form-label text-white-50 small mb-1">General Mood Tracker</label>
                <select name="mood" value={formData.mood} onChange={handleChange} className="form-select bg-dark text-white border-secondary p-3">
                  <option value="Happy">Happy</option>
                  <option value="Action">Action</option>
                  <option value="Comedy">Comedy</option>
                  <option value="Emotional">Emotional</option>
                </select>
              </div>
            </div>
            
            <button type="submit" className="btn btn-danger text-white fw-bold p-3 mt-4 d-flex align-items-center justify-content-center">
              <Plus className="me-2" /> Add {formData.type} to Catalog
            </button>
          </form>
        </div>

        {/* Add Episode Form */}
        <div className="bg-black p-4 p-md-5 rounded shadow mx-auto" style={{ maxWidth: '800px' }}>
          <h2 className="fs-3 fw-bold mb-4 d-flex align-items-center text-primary">
            <Video className="me-2" /> Add Episode to Existing Series
          </h2>
          {episodeStatus && <div className={`alert p-3 mb-4 ${episodeStatus.includes('Error') ? 'alert-danger' : 'alert-success'}`}>{episodeStatus}</div>}
          
          {seriesList.length === 0 ? (
            <div className="text-secondary mb-3">No series available. Please create a Series first.</div>
          ) : (
            <form onSubmit={handleEpisodeSubmit} className="d-flex flex-column gap-3">
              <div>
                <label className="form-label text-white-50 small mb-1">Select Series</label>
                <select name="seriesId" value={episodeData.seriesId} onChange={handleEpisodeChange} className="form-select bg-dark text-white border-secondary p-3" required>
                  <option value="">-- Choose a Series --</option>
                  {seriesList.map(series => (
                    <option key={series._id} value={series._id}>{series.title}</option>
                  ))}
                </select>
              </div>

              <div className="row g-3">
                <div className="col-12 col-md-8">
                  <label className="form-label text-white-50 small mb-1">Episode Title</label>
                  <input name="title" value={episodeData.title} onChange={handleEpisodeChange} placeholder="e.g. S1:E1 The Beginning" className="form-control bg-dark text-white border-secondary p-3" required />
                </div>
                <div className="col-12 col-md-4">
                  <label className="form-label text-white-50 small mb-1">Duration (mins)</label>
                  <input type="number" name="duration" value={episodeData.duration} onChange={handleEpisodeChange} placeholder="e.g. 24" className="form-control bg-dark text-white border-secondary p-3" />
                </div>
              </div>

              <div>
                <label className="form-label text-white-50 small mb-1">Episode Video Source URL</label>
                <input name="videoURL" value={episodeData.videoURL} onChange={handleEpisodeChange} placeholder="e.g. http://...mp4" className="form-control bg-dark text-white border-secondary p-3" required />
              </div>
              
              <button type="submit" className="btn btn-primary text-white fw-bold p-3 mt-4 d-flex align-items-center justify-content-center">
                <Plus className="me-2" /> Publish Episode
              </button>
            </form>
          )}
        </div>

      </div>
    </div>
  );
};

export default Admin;
