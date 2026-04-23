import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';

export default function CommentSection({ postRef, postModel }) {
  const { user } = useAuth();
  const [comments, setComments] = useState([]);
  const [body, setBody] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    api.get(`/comments?postRef=${postRef}&postModel=${postModel}`)
      .then((res) => setComments(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [postRef, postModel]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!body.trim()) return;
    setSubmitting(true);
    try {
      const res = await api.post('/comments', { body, postRef, postModel });
      setComments((prev) => [...prev, res.data]);
      setBody('');
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to post comment');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/comments/${id}`);
      setComments((prev) => prev.filter((c) => c._id !== id));
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete comment');
    }
  };

  if (loading) return <div className="comment-loading">Loading comments...</div>;

  return (
    <div className="comment-section">
      <h3 className="comment-title">💬 Comments ({comments.length})</h3>

      {user && (
        <form onSubmit={handleSubmit} className="comment-form">
          <textarea
            className="comment-input"
            placeholder="Write a comment..."
            value={body}
            onChange={(e) => setBody(e.target.value)}
            rows={3}
          />
          <button type="submit" className="btn btn-primary btn-sm" disabled={submitting}>
            {submitting ? 'Posting...' : 'Post Comment'}
          </button>
        </form>
      )}

      {!user && (
        <p className="comment-login-prompt">
          <Link to="/login">Login</Link> to leave a comment.
        </p>
      )}

      <div className="comment-list">
        {comments.length === 0
          ? <p className="no-comments">Be the first to comment!</p>
          : comments.map((c) => (
              <div key={c._id} className="comment-item">
                <div className="comment-header">
                  <Link to={`/profile/${c.author?._id}`} className="comment-author">
                    <div className="avatar-xs">
                      {c.author?.avatar
                        ? <img src={c.author.avatar} alt={c.author.name} />
                        : <span>{c.author?.name?.[0]?.toUpperCase()}</span>
                      }
                    </div>
                    {c.author?.name}
                  </Link>
                  <span className="comment-date">
                    {new Date(c.createdAt).toLocaleDateString()}
                  </span>
                  {user && user._id === c.author?._id && (
                    <button
                      className="icon-btn delete-btn comment-delete"
                      onClick={() => handleDelete(c._id)}
                      title="Delete comment"
                    >🗑️</button>
                  )}
                </div>
                <p className="comment-body">{c.body}</p>
              </div>
            ))
        }
      </div>
    </div>
  );
}
