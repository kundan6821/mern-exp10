import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function BlogCard({ post, onDelete }) {
  const { user } = useAuth();
  const isAuthor = user && user._id === post.author?._id;

  const excerpt = post.content
    ? post.content.replace(/<[^>]*>/g, '').slice(0, 160) + '...'
    : '';

  const formattedDate = new Date(post.createdAt).toLocaleDateString('en-US', {
    year: 'numeric', month: 'short', day: 'numeric',
  });

  return (
    <article className="blog-card">
      {post.coverImage && (
        <div className="blog-card-cover">
          <img src={post.coverImage} alt={post.title} />
        </div>
      )}
      <div className="blog-card-body">
        <div className="blog-card-meta">
          <Link to={`/profile/${post.author?._id}`} className="blog-author">
            <div className="avatar-sm">
              {post.author?.avatar
                ? <img src={post.author.avatar} alt={post.author.name} />
                : <span>{post.author?.name?.[0]?.toUpperCase()}</span>
              }
            </div>
            {post.author?.name}
          </Link>
          <span className="blog-date">{formattedDate}</span>
        </div>

        <Link to={`/blog/${post._id}`} className="blog-card-title">{post.title}</Link>
        <p className="blog-card-excerpt">{excerpt}</p>

        {post.tags?.length > 0 && (
          <div className="tag-list">
            {post.tags.map((tag) => <span key={tag} className="tag">#{tag}</span>)}
          </div>
        )}

        <div className="blog-card-footer">
          <Link to={`/blog/${post._id}`} className="btn btn-ghost btn-sm">Read more →</Link>
          {isAuthor && (
            <div className="blog-card-actions">
              <Link to={`/blog/${post._id}/edit`} className="btn btn-ghost btn-sm">Edit</Link>
              <button onClick={() => onDelete(post._id)} className="btn btn-danger btn-sm">Delete</button>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
