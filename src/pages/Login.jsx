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
    <div className="flex h-screen items-center justify-center">
      <div className="bg-white p-6 rounded shadow w-full max-w-sm">
        <input
          className="block w-full mb-4 p-2 border rounded"
          placeholder="Email"
          value={email}
          onChange={e => setEmail(e.target.value)}
        />
        <input
          className="block w-full mb-4 p-2 border rounded"
          type="password"
          placeholder="Senha"
          value={senha}
          onChange={e => setSenha(e.target.value)}
        />
        {erro && (
          <div className="mb-4 text-red-600 text-sm">{erro}</div>
        )}
        <button
          className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700"
          onClick={login}
        >
          Entrar
        </button>
      </div>
    </div>
  )
}