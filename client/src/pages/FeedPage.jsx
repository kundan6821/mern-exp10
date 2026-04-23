import { useState, useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import PostCard from '../components/PostCard';
import CommentSection from '../components/CommentSection';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';

export default function FeedPage() {
  const { id } = useParams(); // If id is present, show single post
  const { user } = useAuth();
  const [posts, setPosts] = useState([]);
  const [singlePost, setSinglePost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [caption, setCaption] = useState('');
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState('');
  const [posting, setPosting] = useState(false);
  const [error, setError] = useState('');
  const fileRef = useRef();

  useEffect(() => {
    if (id) {
      api.get(`/social/${id}`)
        .then((res) => setSinglePost(res.data))
        .catch(() => setError('Post not found'))
        .finally(() => setLoading(false));
    } else {
      api.get('/social/feed')
        .then((res) => setPosts(res.data))
        .catch(() => setError('Failed to load feed'))
        .finally(() => setLoading(false));
    }
  }, [id]);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setImage(file);
    setPreview(URL.createObjectURL(file));
  };

  const handlePost = async (e) => {
    e.preventDefault();
    if (!caption.trim() && !image) return setError('Caption or image required');
    setPosting(true);
    setError('');
    try {
      const formData = new FormData();
      if (caption) formData.append('caption', caption);
      if (image) formData.append('image', image);
      const res = await api.post('/social', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setPosts((prev) => [res.data, ...prev]);
      setCaption('');
      setImage(null);
      setPreview('');
      if (fileRef.current) fileRef.current.value = '';
    } catch (err) {
      setError(err.response?.data?.message || 'Post failed');
    } finally {
      setPosting(false);
    }
  };

  const handleDelete = async (postId) => {
    if (!window.confirm('Delete this post?')) return;
    try {
      await api.delete(`/social/${postId}`);
      setPosts((prev) => prev.filter((p) => p._id !== postId));
    } catch (err) {
      alert('Delete failed');
    }
  };

  // Single post view
  if (id) {
    if (loading) return <div className="page-container"><div className="spinner" /></div>;
    if (!singlePost) return <div className="page-container"><div className="alert alert-error">Post not found</div></div>;
    return (
      <div className="page-container">
        <Link to="/feed" className="back-link">← Back to Feed</Link>
        <div className="single-post-view">
          <PostCard post={singlePost} onDelete={handleDelete} />
          <CommentSection postRef={singlePost._id} postModel="SocialPost" />
        </div>
      </div>
    );
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>🌐 Social Feed</h1>
        <p className="page-subtitle">Experiment 3.3.3 — Social Media App</p>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="feed-layout">
        {/* Create Post */}
        {user && (
          <div className="create-post-card">
            <h3>Create Post</h3>
            <form onSubmit={handlePost} className="create-post-form">
              <textarea
                className="post-caption-input"
                placeholder="What's on your mind?"
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                rows={3}
              />
              {preview && (
                <div className="image-preview">
                  <img src={preview} alt="preview" />
                  <button type="button" className="remove-image-btn" onClick={() => { setImage(null); setPreview(''); }}>✕</button>
                </div>
              )}
              <div className="create-post-footer">
                <label className="image-upload-label" htmlFor="post-image">
                  📷 Photo
                  <input
                    id="post-image"
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    ref={fileRef}
                    hidden
                  />
                </label>
                <button type="submit" className="btn btn-primary btn-sm" disabled={posting}>
                  {posting ? 'Posting...' : 'Post'}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Feed */}
        <div className="feed-list">
          {loading ? (
            [1,2,3].map((i) => <div key={i} className="skeleton post-skeleton" />)
          ) : posts.length === 0 ? (
            <div className="empty-state">
              <p>🌍 The feed is empty. Be the first to post!</p>
            </div>
          ) : (
            posts.map((post) => (
              <PostCard key={post._id} post={post} onDelete={handleDelete} />
            ))
          )}
        </div>
      </div>
    </div>
  );
}
