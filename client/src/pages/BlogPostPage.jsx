import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import MDEditor from '@uiw/react-md-editor';
import CommentSection from '../components/CommentSection';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';

export default function BlogPostPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const isNew = id === 'new';
  const isEdit = useParams()['*']?.includes('edit');

  const [post, setPost] = useState(null);
  const [editMode, setEditMode] = useState(isNew);
  const [form, setForm] = useState({ title: '', content: '', tags: '', coverImage: '' });
  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isNew) return;
    api.get(`/blog/${id}`)
      .then((res) => {
        setPost(res.data);
        setForm({
          title: res.data.title,
          content: res.data.content,
          tags: res.data.tags?.join(', ') || '',
          coverImage: res.data.coverImage || '',
        });
      })
      .catch(() => setError('Post not found'))
      .finally(() => setLoading(false));
  }, [id, isNew]);

  const handleSave = async () => {
    if (!form.title.trim() || !form.content.trim()) {
      return setError('Title and content are required');
    }
    setSaving(true);
    setError('');
    try {
      const payload = {
        title: form.title,
        content: form.content,
        tags: form.tags.split(',').map((t) => t.trim()).filter(Boolean),
        coverImage: form.coverImage,
      };
      if (isNew) {
        const res = await api.post('/blog', payload);
        navigate(`/blog/${res.data._id}`);
      } else {
        const res = await api.put(`/blog/${id}`, payload);
        setPost(res.data);
        setEditMode(false);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Delete this post?')) return;
    try {
      await api.delete(`/blog/${id}`);
      navigate('/blog');
    } catch (err) {
      alert('Delete failed');
    }
  };

  if (loading) return <div className="page-container"><div className="spinner" /></div>;
  if (error && !isNew) return <div className="page-container"><div className="alert alert-error">{error}</div></div>;

  const isAuthor = user && post?.author?._id === user._id;

  if (editMode || isNew) {
    return (
      <div className="page-container">
        <div className="page-header">
          <h1>{isNew ? 'New Blog Post' : 'Edit Post'}</h1>
        </div>
        {error && <div className="alert alert-error">{error}</div>}
        <div className="blog-editor">
          <div className="form-group">
            <label>Title</label>
            <input
              className="blog-title-input"
              type="text"
              placeholder="Post title..."
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>Cover Image URL (optional)</label>
            <input
              type="url"
              placeholder="https://..."
              value={form.coverImage}
              onChange={(e) => setForm({ ...form, coverImage: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>Tags (comma-separated)</label>
            <input
              type="text"
              placeholder="react, javascript, tutorial"
              value={form.tags}
              onChange={(e) => setForm({ ...form, tags: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>Content</label>
            <div data-color-mode="dark">
              <MDEditor
                value={form.content}
                onChange={(val) => setForm({ ...form, content: val || '' })}
                height={320}
              />
            </div>
          </div>
          <div className="editor-actions">
            <button className="btn btn-ghost" onClick={() => isNew ? navigate('/blog') : setEditMode(false)}>
              Cancel
            </button>
            <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
              {saving ? 'Saving...' : 'Publish Post'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container">
      <div className="blog-post-page">
        {post.coverImage && (
          <div className="blog-post-cover">
            <img src={post.coverImage} alt={post.title} />
          </div>
        )}

        <div className="blog-post-header">
          <h1 className="blog-post-title">{post.title}</h1>
          <div className="blog-post-meta">
            <Link to={`/profile/${post.author?._id}`} className="blog-author">
              <div className="avatar-sm">
                {post.author?.avatar
                  ? <img src={post.author.avatar} alt={post.author.name} />
                  : <span>{post.author?.name?.[0]?.toUpperCase()}</span>
                }
              </div>
              {post.author?.name}
            </Link>
            <span>{new Date(post.createdAt).toLocaleDateString('en-US', { dateStyle: 'long' })}</span>
          </div>
          {post.tags?.length > 0 && (
            <div className="tag-list">
              {post.tags.map((tag) => <span key={tag} className="tag">#{tag}</span>)}
            </div>
          )}
          {isAuthor && (
            <div className="blog-post-actions">
              <button className="btn btn-ghost btn-sm" onClick={() => setEditMode(true)}>Edit</button>
              <button className="btn btn-danger btn-sm" onClick={handleDelete}>Delete</button>
            </div>
          )}
        </div>

        <div className="blog-post-content" data-color-mode="dark">
          <MDEditor.Markdown source={post.content} />
        </div>

        <CommentSection postRef={post._id} postModel="BlogPost" />
      </div>
    </div>
  );
}
