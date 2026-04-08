import { useState } from "react"
import { signInWithEmailAndPassword } from "firebase/auth"
import { auth } from "../services/firebase"
import { useNavigate } from "react-router-dom"

export default function Login() {
  const [email, setEmail] = useState("")
  const [senha, setSenha] = useState("")
  const [erro, setErro] = useState("")
  const nav = useNavigate()

  const login = async () => {
    setErro("")

    try {
      await signInWithEmailAndPassword(auth, email, senha)
      nav("/dashboard")
    } catch (error) {
      const code = error.code || ""
      if (
        code === "auth/user-not-found" ||
        code === "auth/wrong-password" ||
        code === "auth/invalid-email"
      ) {
        setErro("Email ou senha incorretos")
      } else {
        setErro("Não foi possível fazer login. Tente novamente mais tarde.")
      }
    }
  }

  return (
    <div className="fixed inset-0 w-full h-full bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-600 flex items-center justify-center overflow-hidden">
      {/* Elementos decorativos de fundo */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-72 h-72 bg-white/10 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-indigo-400/10 rounded-full blur-3xl opacity-60 animate-pulse"></div>
      </div>

      {/* Card Principal - Centralizado */}
      <div className="relative z-10 w-full max-w-sm px-4 flex items-center justify-center">
        <div className="w-full rounded-3xl bg-white shadow-2xl shadow-purple-900/50 overflow-hidden backdrop-blur-lg transform transition-all duration-500 hover:shadow-purple-900/70 hover:scale-105">
          {/* Header Decorativo */}
          <div className="relative bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-600 px-8 py-16 text-white text-center overflow-hidden">
            {/* Fundo decorativo */}
            <div className="absolute inset-0 opacity-10">
              <div className="absolute top-0 left-0 w-40 h-40 bg-white rounded-full -translate-x-1/2 -translate-y-1/2"></div>
              <div className="absolute bottom-0 right-0 w-40 h-40 bg-white rounded-full translate-x-1/2 translate-y-1/2"></div>
            </div>

            {/* Conteúdo */}
            <div className="relative">
              <div className="text-5xl mb-4 animate-bounce">🎓</div>
              <h1 className="text-4xl font-black tracking-tight mb-2">Reposição</h1>
              <p className="text-sm text-indigo-100 font-medium">Sistema de Gerenciamento de Reposições</p>
            </div>
          </div>

          {/* Conteúdo Principal */}
          <div className="px-8 py-12 space-y-8">
            {/* Email */}
            <div className="space-y-3">
              <label className="block text-sm font-bold text-slate-700 uppercase tracking-wide">📧 Email</label>
              <input
                className="w-full px-5 py-4 border-2 border-slate-300 rounded-xl bg-slate-50 text-slate-900 placeholder-slate-400 outline-none transition-all duration-200 focus:border-indigo-500 focus:bg-white focus:shadow-lg focus:shadow-indigo-200 hover:border-slate-400"
                placeholder="seu@email.com"
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && login()}
              />
            </div>

            {/* Senha */}
            <div className="space-y-3">
              <label className="block text-sm font-bold text-slate-700 uppercase tracking-wide">🔒 Senha</label>
              <input
                className="w-full px-5 py-4 border-2 border-slate-300 rounded-xl bg-slate-50 text-slate-900 placeholder-slate-400 outline-none transition-all duration-200 focus:border-indigo-500 focus:bg-white focus:shadow-lg focus:shadow-indigo-200 hover:border-slate-400"
                type="password"
                placeholder="••••••••"
                value={senha}
                onChange={e => setSenha(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && login()}
              />
            </div>

            {/* Erro */}
            {erro && (
              <div className="rounded-xl bg-gradient-to-r from-red-50 to-pink-50 border-2 border-red-300 p-4 text-sm text-red-700 font-semibold shadow-lg shadow-red-100 animate-shake">
                <div className="flex items-center gap-3">
                  <span className="text-2xl">⚠️</span>
                  <span>{erro}</span>
                </div>
              </div>
            )}

            {/* Botão */}
            <button
              className="w-full bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 hover:from-indigo-700 hover:via-purple-700 hover:to-pink-700 text-white font-black py-4 px-4 rounded-xl transition-all duration-300 shadow-xl hover:shadow-2xl hover:shadow-purple-600/50 transform hover:-translate-y-1 active:scale-95 uppercase tracking-wider text-lg"
              onClick={login}
            >
              🔐 Entrar no Sistema
            </button>

            {/* Links auxiliares */}
            <div className="flex justify-center gap-6 pt-4 border-t border-slate-200">
              <button className="text-xs text-slate-500 hover:text-indigo-600 transition-colors font-medium">Esqueceu a senha?</button>
              <span className="text-slate-300">•</span>
              <button className="text-xs text-slate-500 hover:text-indigo-600 transition-colors font-medium">Suporte</button>
            </div>
          </div>

          {/* Footer */}
          <div className="bg-gradient-to-r from-slate-50 to-blue-50 px-8 py-4 border-t border-slate-200 text-center">
            <p className="text-xs text-slate-600 font-medium">✨ Segurança garantida</p>
          </div>
        </div>
      </div>

      {/* Informação adicional */}
      <div className="fixed bottom-6 right-6 pointer-events-none">
        <p className="text-xs text-white/70 font-medium">© 2026 Reposições</p>
      </div>
    </div>
  )
}