import { Navigate, Outlet } from "react-router-dom"
import { useContext } from "react"
import { AuthContext } from "../contexts/AuthContext"

export default function ProtectedRoute() {
  const { user, loadingAuth } = useContext(AuthContext)

  if (loadingAuth) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-blue-950/70 px-4 text-center text-slate-200">
        <div className="max-w-md rounded-3xl border border-blue-700 bg-blue-900/90 p-10 shadow-2xl shadow-blue-950/40">
          <div className="mb-4 h-4 w-40 animate-pulse rounded-full bg-blue-700" />
          <p className="text-sm text-blue-400">Verificando acesso...</p>
        </div>
      </div>
    )
  }

  return user ? <Outlet /> : <Navigate to="/" replace />
}
