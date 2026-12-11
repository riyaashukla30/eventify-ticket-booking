import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '../AuthContext.jsx';

const linkClass = ({ isActive }) =>
  `rounded-lg px-3 py-1.5 text-sm font-bold ${isActive ? 'bg-white/15 text-white' : 'text-slate-400 hover:text-white'}`;

export default function Navbar() {
  const { user, logout } = useAuth();

  return (
    <header className="sticky top-0 z-10 border-b border-white/10 bg-ink/80 backdrop-blur">
      <nav className="mx-auto flex max-w-6xl flex-wrap items-center gap-2 px-4 py-3">
        <Link to="/" className="font-display mr-auto text-2xl font-extrabold">
          🎟️ <span className="bg-gradient-to-r from-fuchsia-400 to-orange-300 bg-clip-text text-transparent">Eventify</span>
        </Link>
        {user && (
          <>
            <NavLink to="/" end className={linkClass}>Events</NavLink>
            <NavLink to="/bookings" className={linkClass}>My Bookings</NavLink>
            {user.role === 'admin' && <NavLink to="/admin" className={linkClass}>Admin</NavLink>}
            <span className="hidden text-sm text-slate-500 sm:inline">Hi, {user.name}</span>
            <button type="button" className="btn btn-ghost py-1.5" onClick={logout}>Log out</button>
          </>
        )}
      </nav>
    </header>
  );
}
