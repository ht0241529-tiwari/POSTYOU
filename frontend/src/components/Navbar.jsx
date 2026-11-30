// export default Navbar
import { Link, useNavigate, useLocation } from "react-router-dom"
import { useState, useRef, useEffect } from "react"
import { useAuth } from "../hooks/useAuth.js"
import { useSocket } from "../hooks/useSocket.js"
import { useTheme } from "../hooks/useTheme.js"
import Avatar from "./ui/Avatar.jsx"

const Navbar = () => {
  const { user, logout } = useAuth()
  const { unreadCount, clearUnreadCount } = useSocket()
  const { theme, toggleTheme } = useTheme()
  const navigate = useNavigate()
  const location = useLocation()
  const [menuOpen, setMenuOpen] = useState(false)
  const menuRef = useRef(null)

  useEffect(() => {
    if (!menuOpen) return

    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false)
      }
    }

    const handleEscape = (e) => {
      if (e.key === "Escape") {
        setMenuOpen(false)
      }
    }

    document.addEventListener("mousedown", handleClickOutside)
    document.addEventListener("keydown", handleEscape)

    return () => {
      document.removeEventListener("mousedown", handleClickOutside)
      document.removeEventListener("keydown", handleEscape)
    }
  }, [menuOpen])

  const handleLogout = async () => {
    try {
      await logout()
      navigate("/login")
    } catch (err) {
      console.log("[Navbar] logout error:", err)
      navigate("/login")
    }
  }

  const isActive = (path) => location.pathname === path

  return (
    <nav className="sticky top-0 z-50 border-b border-white/10 bg-gray-950/95 backdrop-blur-md">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-5 lg:px-6">
        <Link
          to="/home"
          className="shrink-0 text-2xl font-bold tracking-tight text-white"
        >
          Post<span className="text-indigo-500">You</span>
        </Link>

        <div className="hidden md:flex items-center gap-2 rounded-2xl border border-white/10 bg-gray-900/70 p-1.5">
          {[
            { to: "/home", label: "Home" },
            { to: "/feed", label: "Following" },
          ].map(({ to, label }) => (
            <Link
  key={to}
  to={to}
  className={`rounded-xl px-5 py-2.5 text-base font-medium transition-all ${
    isActive(to)
      ? "bg-white/10 text-white shadow-sm ring-1 ring-white/10"
      : "text-slate-400 hover:bg-white/5 hover:text-white"
  }`}
>
  {label}
</Link>
          ))}
        </div>

        <div className="flex items-center gap-2.5 sm:gap-3.5">
          <Link
            to="/search"
           className={`rounded-xl p-2.5 text-slate-400 transition-colors ${
  isActive("/search")
    ? "bg-white/10 text-white ring-1 ring-white/10"
    : "text-slate-400 hover:bg-white/5 hover:text-white"
}`}
            aria-label="Search"
          >
            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.8}
                d="M21 21l-4.35-4.35M17 11A6 6 0 1 1 5 11a6 6 0 0 1 12 0z"
              />
            </svg>
          </Link>

          <Link
            to="/notifications"
            onClick={clearUnreadCount}
            className={`relative rounded-xl p-2.5 text-slate-400 transition-colors ${
  isActive("/notifications")
    ? "bg-white/10 text-white ring-1 ring-white/10"
    : "text-slate-400 hover:bg-white/5 hover:text-white"
}`}
            aria-label="Notifications"
          >
            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.8}
                d="M15 17h5l-1.405-1.405A2.032 2.032 0 0 1 18 14.158V11a6 6 0 0 0-9.33-4.993M9 17v1a3 3 0 0 0 6 0v-1M9 17H4l1.405-1.405A2.032 2.032 0 0 0 6 14.158V11a6 6 0 0 1 6-6"
              />
            </svg>

            {unreadCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-5 min-w-[1.25rem] items-center justify-center rounded-full bg-red-500 px-1 text-[11px] font-semibold text-white shadow-md">
                {unreadCount > 9 ? "9+" : unreadCount}
              </span>
            )}
          </Link>

          <button
  onClick={toggleTheme}
  className="p-2 rounded-lg bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
>
  
            {theme === "dark" ? (
              <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.36 6.36l-.7-.7M6.34 6.34l-.7-.7m12.02 0l-.7.7M6.34 17.66l-.7.7M16 12a4 4 0 11-8 0 4 4 0 018 0z"
                />
              </svg>
            ) : (
              <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"
                />
              </svg>
            )}
          </button>

          <Link
            to="/create-post"
            className="hidden md:inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-base font-semibold text-white shadow-lg shadow-indigo-950/30 transition-all hover:bg-indigo-500 hover:shadow-indigo-900/40 active:scale-[0.98]"
          >
            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 4v16m8-8H4"
              />
            </svg>
            Write
          </Link>

          <div className="relative" ref={menuRef}>
            <button
              onClick={() => setMenuOpen((prev) => !prev)}
              className="rounded-full ring-offset-2 ring-offset-gray-950 transition focus:outline-none focus:ring-2 focus:ring-indigo-500"
              aria-haspopup="menu"
              aria-expanded={menuOpen}
              aria-label="Open user menu"
            >
              <Avatar src={user?.avatar} name={user?.fullName} size="md" />
            </button>

            {menuOpen && (
              <div className="absolute right-0 mt-3 w-56 overflow-hidden rounded-2xl border border-white/10 bg-gray-900 shadow-2xl shadow-black/30">
                <div className="border-b border-white/10 px-4 py-3">
                  <p className="truncate text-sm font-semibold text-white">
                    {user?.fullName || "User"}
                  </p>
                  <p className="truncate text-xs text-gray-400">
                    @{user?.username || "username"}
                  </p>
                </div>

                <div className="py-2">
                  <Link
                    to={`/profile/${user?.username}`}
                    onClick={() => setMenuOpen(false)}
                    className="block px-4 py-2.5 text-sm text-gray-300 transition hover:bg-white/5 hover:text-white"
                  >
                    Profile
                  </Link>

                  <Link
                    to="/private-room"
                    onClick={() => setMenuOpen(false)}
                    className="block px-4 py-2.5 text-sm text-gray-300 transition hover:bg-white/5 hover:text-white"
                  >
                    Private room
                  </Link>

                  <Link
                    to="/upload-video"
                    onClick={() => setMenuOpen(false)}
                    className="block px-4 py-2.5 text-sm text-gray-300 transition hover:bg-white/5 hover:text-white"
                  >
                    Upload video
                  </Link>

                  <div className="my-2 border-t border-white/10" />

                  <button
                    onClick={handleLogout}
                    className="block w-full px-4 py-2.5 text-left text-sm font-medium text-red-400 transition hover:bg-red-500/10 hover:text-red-300"
                  >
                    Logout
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  )
}

export default Navbar