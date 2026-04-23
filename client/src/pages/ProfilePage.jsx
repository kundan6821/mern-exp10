import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import BlogCard from '../components/BlogCard';
import PostCard from '../components/PostCard';
import api from '../api/axios';

export default function ProfilePage() {
  const { id } = useParams();
  const { user, updateUser } = useAuth();
  const [profile, setProfile] = useState(null);
  const [blogPosts, setBlogPosts] = useState([]);
  const [socialPosts, setSocialPosts] = useState([]);
  const [tab, setTab] = useState('blog');
  const [loading, setLoading] = useState(true);
  const [editMode, setEditMode] = useState(false);
  const [form, setForm] = useState({ name: '', bio: '', avatar: '' });
  const [saving, setSaving] = useState(false);
  const [following, setFollowing] = useState(false);
  const [followCount, setFollowCount] = useState(0);

  const isOwnProfile = user && user._id === id;

  useEffect(() => {
    setLoading(true);
    api.get(`/users/${id}`)
      .then((res) => {
        setProfile(res.data.user);
        setBlogPosts(res.data.blogPosts);
        setSocialPosts(res.data.socialPosts);
        setForm({ name: res.data.user.name, bio: res.data.user.bio || '', avatar: res.data.user.avatar || '' });
        setFollowing(res.data.user.followers?.includes(user?._id));
        setFollowCount(res.data.user.followers?.length || 0);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [id]);

  const handleSaveProfile = async () => {
    setSaving(true);
    try {
      const res = await api.put('/users/me', form);
      setProfile((prev) => ({ ...prev, ...res.data }));
      updateUser(res.data);
      setEditMode(false);
    } catch (err) {
      alert(err.response?.data?.message || 'Update failed');
    } finally {
      setSaving(false);
    }
  };

  const handleFollow = async () => {
    try {
      const res = await api.post(`/users/${id}/follow`);
      setFollowing(res.data.following);
      setFollowCount(res.data.followersCount);
    } catch (err) {
      alert(err.response?.data?.message || 'Follow failed');
    }
  };

  const handleBlogDelete = async (postId) => {
    if (!window.confirm('Delete this post?')) return;
    try {
      await api.delete(`/blog/${postId}`);
      setBlogPosts((prev) => prev.filter((p) => p._id !== postId));
    } catch {}
  };

  const handleSocialDelete = async (postId) => {
    if (!window.confirm('Delete this post?')) return;
    try {
      await api.delete(`/social/${postId}`);
      setSocialPosts((prev) => prev.filter((p) => p._id !== postId));
    } catch {}
  };

  if (loading) return <div className="page-container"><div className="spinner" /></div>;
  if (!profile) return <div className="page-container"><div className="alert alert-error">User not found</div></div>;

  return (
    <div className="page-container">
      <div className="profile-hero">
        <div className="profile-avatar-wrap">
          {profile.avatar
            ? <img src={profile.avatar} alt={profile.name} className="profile-avatar" />
            : <div className="profile-avatar-placeholder">{profile.name?.[0]?.toUpperCase()}</div>
          }
        </div>
        <div className="profile-info">
          {editMode ? (
            <div className="profile-edit-form">
              <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Name" />
              <input value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} placeholder="Bio" />
              <input value={form.avatar} onChange={(e) => setForm({ ...form, avatar: e.target.value })} placeholder="Avatar URL" />
              <div className="profile-edit-actions">
                <button className="btn btn-ghost btn-sm" onClick={() => setEditMode(false)}>Cancel</button>
                <button className="btn btn-primary btn-sm" onClick={handleSaveProfile} disabled={saving}>
                  {saving ? 'Saving...' : 'Save'}
                </button>
              </div>
            </div>
          ) : (
            <>
              <h1 className="profile-name">{profile.name}</h1>
              {profile.bio && <p className="profile-bio">{profile.bio}</p>}
              <div className="profile-stats">
                <span><strong>{blogPosts.length}</strong> posts</span>
                <span><strong>{followCount}</strong> followers</span>
                <span><strong>{profile.following?.length || 0}</strong> following</span>
              </div>
              <div className="profile-actions">
                {isOwnProfile ? (
                  <button className="btn btn-primary btn-sm" onClick={() => setEditMode(true)}>Edit Profile</button>
                ) : user ? (
                  <button
                    className={`btn btn-sm ${following ? 'btn-ghost' : 'btn-primary'}`}
                    onClick={handleFollow}
                  >
                    {following ? 'Unfollow' : 'Follow'}
                  </button>
                ) : null}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Tab Nav */}
      <div className="profile-tabs">
        <button className={`tab-btn ${tab === 'blog' ? 'active' : ''}`} onClick={() => setTab('blog')}>
          📝 Blog Posts ({blogPosts.length})
        </button>
        <button className={`tab-btn ${tab === 'social' ? 'active' : ''}`} onClick={() => setTab('social')}>
          🌐 Social Posts ({socialPosts.length})
        </button>
      </div>

      {/* Tab Content */}
      {tab === 'blog' && (
        blogPosts.length === 0
          ? <div className="empty-state"><p>No blog posts yet.</p></div>
          : <div className="grid-3">
              {blogPosts.map((p) => (
                <BlogCard key={p._id} post={{ ...p, author: profile }} onDelete={handleBlogDelete} />
              ))}
            </div>
      )}

      {tab === 'social' && (
        socialPosts.length === 0
          ? <div className="empty-state"><p>No social posts yet.</p></div>
          : <div className="feed-list">
              {socialPosts.map((p) => (
                <PostCard key={p._id} post={{ ...p, author: profile }} onDelete={handleSocialDelete} />
              ))}
            </div>
      )}
    </div>
  );
}
