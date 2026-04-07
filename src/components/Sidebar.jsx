import { useContext } from "react"
import { useNavigate } from "react-router-dom"
import { AuthContext } from "../contexts/AuthContext"

export default function Sidebar() {
  const { logout } = useContext(AuthContext)
  const navigate = useNavigate()

  const handleLogout = async () => {
    await logout()
    navigate('/login')
  }

  return (
    <aside className="w-64 bg-blue-950 p-6 border-r border-blue-800">
      <h2 className="text-xl font-bold mb-10 text-white">
        ⚡ Sistema
      </h2>

      <nav className="flex flex-col gap-3">
        <a href="/dashboard" className="flex items-center gap-3 hover:text-blue-400 transition">
          📊 Dashboard
        </a>
        <a href="/criar-reposicao" className="flex items-center gap-3 hover:text-blue-400 transition">
          ➕ Criar Reposição
        </a>
        <a href="/professores" className="flex items-center gap-3 hover:text-blue-400 transition">
          👨‍🏫 Professores
        </a>
        <a href="/alunos" className="flex items-center gap-3 hover:text-blue-400 transition">
          👨‍🎓 Alunos
        </a>
        <button
          onClick={handleLogout}
          className="mt-6 flex items-center gap-3 text-left hover:text-red-400 text-red-300 transition"
        >
          🚪 Sair
        </button>
      </nav>
    </aside>
  )
}