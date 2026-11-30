import { Link } from "react-router-dom"

const NotFound = () => (
  <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-950 px-4">
    <div className="text-center">
      <p className="text-6xl font-bold text-indigo-600 mb-2">404</p>
      <h1 className="text-lg font-semibold text-gray-900 dark:text-white mb-1">Page not found</h1>
      <p className="text-sm text-gray-400 mb-5">This page doesn't exist or was moved.</p>
      <Link to="/home" className="px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700">
        Back to home
      </Link>
    </div>
  </div>
)

export default NotFound