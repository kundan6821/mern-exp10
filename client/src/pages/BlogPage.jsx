import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import BlogCard from '../components/BlogCard';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';

export default function BlogPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/blog')
      .then((res) => setPosts(res.data))
      .catch(() => setError('Failed to load blog posts'))
      .finally(() => setLoading(false));
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this post?')) return;
    try {
      await api.delete(`/blog/${id}`);
      setPosts((prev) => prev.filter((p) => p._id !== id));
    } catch (err) {
      alert(err.response?.data?.message || 'Delete failed');
    }
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1>📝 Blog</h1>
          <p className="page-subtitle">Experiment 3.3.2 — Blog Platform with Comments</p>
        </div>
        {user && (
          <Link to="/blog/new" className="btn btn-primary" id="new-post-btn">
            + New Post
          </Link>
        )}
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <div className="grid-3">
          {[1,2,3].map((i) => <div key={i} className="skeleton blog-card-skeleton" />)}
        </div>
      ) : posts.length === 0 ? (
        <div className="empty-state">
          <p>📭 No blog posts yet.</p>
          {user && <Link to="/blog/new" className="btn btn-primary">Write the first post!</Link>}
        </div>
      ) : (
        <div className="grid-3">
          {posts.map((post) => (
            <BlogCard key={post._id} post={post} onDelete={handleDelete} />
          ))}
        </div>
      )}
    </div>
  );
}
