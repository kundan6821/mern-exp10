import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';

const API_BASE = import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:5000';

export default function PostCard({ post, onDelete, onLikeUpdate }) {
  const { user } = useAuth();
  const [likes, setLikes] = useState(post.likes?.length || 0);
  const [liked, setLiked] = useState(post.likes?.includes(user?._id));
  const [liking, setLiking] = useState(false);

  const isAuthor = user && user._id === post.author?._id;

  const handleLike = async () => {
    if (!user || liking) return;
    setLiking(true);
    try {
      const res = await api.post(`/social/${post._id}/like`);
      setLikes(res.data.likes);
      setLiked(res.data.liked);
      onLikeUpdate?.(post._id, res.data.likes);
    } catch (err) {
      console.error(err);
    } finally {
      setLiking(false);
    }
  };

  const formattedDate = new Date(post.createdAt).toLocaleDateString('en-US', {
    year: 'numeric', month: 'short', day: 'numeric',
  });

  const imageUrl = post.imageUrl?.startsWith('http')
    ? post.imageUrl
    : `${API_BASE}${post.imageUrl}`;

  return (
    <article className="post-card">
      <div className="post-card-header">
        <Link to={`/profile/${post.author?._id}`} className="post-author">
          <div className="avatar-sm">
            {post.author?.avatar
              ? <img src={post.author.avatar} alt={post.author.name} />
              : <span>{post.author?.name?.[0]?.toUpperCase()}</span>
            }
          </div>
          <div>
            <strong>{post.author?.name}</strong>
            <small>{formattedDate}</small>
          </div>
        </Link>
        {isAuthor && (
          <button onClick={() => onDelete(post._id)} className="icon-btn delete-btn" title="Delete">🗑️</button>
        )}
      </div>

      {post.caption && <p className="post-caption">{post.caption}</p>}

      {post.imageUrl && (
        <div className="post-image">
          <img src={imageUrl} alt="post" />
        </div>
      )}

      <div className="post-card-footer">
        <button
          className={`like-btn ${liked ? 'liked' : ''}`}
          onClick={handleLike}
          disabled={!user}
        >
          {liked ? '❤️' : '🤍'} {likes}
        </button>
        <Link to={`/feed/${post._id}`} className="btn btn-ghost btn-sm">💬 Comments</Link>
      </div>
    </article>
  );
}
