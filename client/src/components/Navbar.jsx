import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <Link to="/" className="navbar-brand">
        <span className="brand-icon">⚡</span>
        <span className="brand-text">MERNify</span>
      </Link>

      <div className="navbar-links">
        <NavLink to="/todos" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
          ✅ Todos
        </NavLink>
        <NavLink to="/blog" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
          📝 Blog
        </NavLink>
        <NavLink to="/feed" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
          🌐 Feed
        </NavLink>
      </div>

      <div className="navbar-auth">
        {user ? (
          <>
            <NavLink to={`/profile/${user._id}`} className="nav-avatar-link">
              {user.avatar
                ? <img src={user.avatar} alt={user.name} className="nav-avatar" />
                : <div className="nav-avatar-placeholder">{user.name?.[0]?.toUpperCase()}</div>
              }
              <span className="nav-username">{user.name}</span>
            </NavLink>
            <button onClick={handleLogout} className="btn btn-ghost btn-sm">Logout</button>
          </>
        ) : (
          <>
            <Link to="/login" className="btn btn-ghost btn-sm">Login</Link>
            <Link to="/register" className="btn btn-primary btn-sm">Sign Up</Link>
          </>
        )}
      </div>
    </nav>
  );
}
