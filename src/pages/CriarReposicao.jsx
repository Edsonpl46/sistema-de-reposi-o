import { useEffect, useState, useContext } from "react"
import { useNavigate } from "react-router-dom"
import { db } from "../services/firebase"
import { collection, addDoc, getDocs, query, where } from "firebase/firestore"
import { AuthContext } from "../contexts/AuthContext"

export default function CriarReposicao() {
  const { user } = useContext(AuthContext)
  const navigate = useNavigate()

  // Estados do formulário
  const [professores, setProfessores] = useState([])
  const [alunos, setAlunos] = useState([])
  const [form, setForm] = useState({ modo: "online", presenca: false })
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")

  // Carregar dados iniciais
  useEffect(() => {
    if (!user) return
    carregar()
  }, [user])

  const carregar = async () => {
    setLoading(true)
    try {
      const p = await getDocs(collection(db, "professores"))
      setProfessores(p.docs.map((d) => ({ id: d.id, ...d.data() })))

      const a = await getDocs(collection(db, "alunos"))
      setAlunos(a.docs.map((d) => ({ id: d.id, ...d.data() })))
    } catch (err) {
      console.error(err)
      setError("Erro ao carregar dados. Tente novamente.")
    } finally {
      setLoading(false)
    }
  }

  // Validar campos do formulário
  const validarCampos = () => {
    const novosErros = {}
    if (!form.professorId) novosErros.professorId = "Selecione um professor."
    if (!form.alunoId) novosErros.alunoId = "Selecione um aluno."
    if (!form.data) novosErros.data = "Selecione uma data."
    if (!form.horario) novosErros.horario = "Selecione um horário."
    setErrors(novosErros)
    return Object.keys(novosErros).length === 0
  }

  // Limpar erro de um campo
  const limparErro = (campo) => {
    if (errors[campo]) {
      setErrors(prev => ({ ...prev, [campo]: undefined }))
    }
  }

  // Validar se não ultrapassa o limite de 4 alunos por horário
  const validar = async () => {
    try {
      const q = query(
        collection(db, "reposicoes"),
        where("professorId", "==", form.professorId),
        where("data", "==", form.data),
        where("horario", "==", form.horario)
      )
      const querySnapshot = await getDocs(q)
      return querySnapshot.size < 4
    } catch (err) {
      console.error("Erro ao validar limite:", err)
      return false
    }
  }

  // Salvar a reposição
  const salvar = async () => {
    if (!validarCampos()) return

    setSaving(true)
    setError("")

    try {
      const ok = await validar()
      if (!ok) {
        setError("Máximo de 4 alunos atingido para este horário.")
        setSaving(false)
        return
      }

      await addDoc(collection(db, "reposicoes"), form)
      setForm({ modo: "online", presenca: false })
      setErrors({})
      alert("Reposição criada com sucesso!")
      navigate("/dashboard")
    } catch (err) {
      console.error(err)
      setError("Erro ao salvar a reposição. Tente novamente.")
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="min-h-screen bg-blue-50 px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-4xl space-y-6">
        {/* Header da página */}
        <div className="rounded-[2rem] border border-blue-200 bg-white p-6 shadow-sm shadow-blue-900/5">
          <div className="flex items-center justify-between gap-4 pb-4 border-b border-blue-200">
            <div>
              <h1 className="text-2xl font-semibold text-blue-900">Criar nova reposição</h1>
              <p className="text-sm text-blue-600">Preencha o formulário e salve a reposição.</p>
            </div>
            <button
              onClick={() => navigate("/dashboard")}
              className="rounded-3xl bg-blue-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-700"
            >
              Voltar ao Dashboard
            </button>
          </div>

          {/* Mensagem de erro */}
          {error && (
            <div className="rounded-[1.75rem] border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700 shadow-sm">
              {error}
            </div>
          )}

          {/* Estado de carregamento */}
          {loading ? (
            <div className="grid gap-4 py-10">
              <div className="h-14 w-full animate-pulse rounded-3xl bg-blue-100"></div>
              <div className="h-14 w-full animate-pulse rounded-3xl bg-blue-100"></div>
              <div className="h-14 w-full animate-pulse rounded-3xl bg-blue-100"></div>
              <div className="h-14 w-full animate-pulse rounded-3xl bg-blue-100"></div>
            </div>
          ) : (
            <div className="grid gap-4 py-6">
              {/* Seleção de Professor e Aluno */}
              <label className="block text-sm font-medium text-slate-700">
                Professor
                <select
                  className="mt-2 w-full rounded-3xl border border-blue-200 bg-white px-4 py-3 text-slate-900 outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-200 hover:border-blue-300 [&>option]:bg-white [&>option]:text-slate-900 [&>option]:py-2 [&>option]:px-3 [&>option:not(:first-child)]:border-t [&>option:not(:first-child)]:border-slate-100"
                  value={form.professorId || ""}
                  onChange={(e) => {
                    setForm({ ...form, professorId: e.target.value })
                    limparErro('professorId')
                  }}
                >
                  <option value="" className="text-slate-500">Selecione um professor</option>
                  {professores.map((p) => (
                    <option key={p.id} value={p.id} className="hover:bg-blue-50">
                      {p.nome}
                    </option>
                  ))}
                </select>
                {errors.professorId && <p className="mt-1 text-sm text-rose-600">{errors.professorId}</p>}
              </label>

              <label className="block text-sm font-medium text-slate-700">
                Aluno
                <select
                  className="mt-2 w-full rounded-3xl border border-blue-200 bg-white px-4 py-3 text-slate-900 outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-200 hover:border-blue-300 [&>option]:bg-white [&>option]:text-slate-900 [&>option]:py-2 [&>option]:px-3 [&>option:not(:first-child)]:border-t [&>option:not(:first-child)]:border-slate-100"
                  value={form.alunoId || ""}
                  onChange={(e) => {
                    setForm({ ...form, alunoId: e.target.value })
                    limparErro('alunoId')
                  }}
                >
                  <option value="" className="text-slate-500">Selecione um aluno</option>
                  {alunos.map((a) => (
                    <option key={a.id} value={a.id} className="hover:bg-blue-50">
                      {a.nome}
                    </option>
                  ))}
                </select>
                {errors.alunoId && <p className="mt-1 text-sm text-rose-600">{errors.alunoId}</p>}
              </label>

              {/* Agendamento: Data e Horário */}
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block text-sm font-medium text-slate-700">
                  Data
                  <input
                    className="mt-2 w-full rounded-3xl border border-blue-200 bg-white px-4 py-3 outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-200 hover:border-blue-300"
                    type="date"
                    min={new Date().toISOString().split('T')[0]}
                    value={form.data || ""}
                    onChange={(e) => {
                      setForm({ ...form, data: e.target.value })
                      limparErro('data')
                    }}
                  />
                  {errors.data && <p className="mt-1 text-sm text-rose-600">{errors.data}</p>}
                </label>

                <label className="block text-sm font-medium text-slate-700">
                  Horário
                  <input
                    className="mt-2 w-full rounded-3xl border border-blue-200 bg-white px-4 py-3 outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-200 hover:border-blue-300"
                    type="time"
                    value={form.horario || ""}
                    onChange={(e) => {
                      setForm({ ...form, horario: e.target.value })
                      limparErro('horario')
                    }}
                  />
                  {errors.horario && <p className="mt-1 text-sm text-rose-600">{errors.horario}</p>}
                </label>
              </div>

              {/* Detalhes adicionais */}
              <label className="block text-sm font-medium text-slate-700">
                Livro
                <input
                  className="mt-2 w-full rounded-3xl border border-blue-200 bg-white px-4 py-3 outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-200 hover:border-blue-300"
                  placeholder="Digite o nome do livro"
                  value={form.livro || ""}
                  onChange={(e) => setForm({ ...form, livro: e.target.value })}
                />
              </label>

              {/* Modo e Presença */}
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block text-sm font-medium text-slate-700">
                  Modo
                  <select
                    className="mt-2 w-full rounded-3xl border border-blue-200 bg-white px-4 py-3 text-slate-900 outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-200 hover:border-blue-300 [&>option]:bg-white [&>option]:text-slate-900 [&>option]:py-2 [&>option]:px-3 [&>option:not(:first-child)]:border-t [&>option:not(:first-child)]:border-slate-100"
                    value={form.modo}
                    onChange={(e) => setForm({ ...form, modo: e.target.value })}
                  >
                    <option value="online" className="hover:bg-blue-50">🖥️ Online</option>
                    <option value="presencial" className="hover:bg-blue-50">🏫 Presencial</option>
                  </select>
                </label>

                <label className="flex items-center gap-3 rounded-3xl border border-blue-200 bg-white px-4 py-3 text-sm text-slate-700 hover:border-blue-300 transition">
                  <input
                    type="checkbox"
                    checked={form.presenca}
                    onChange={(e) => setForm({ ...form, presenca: e.target.checked })}
                    className="h-5 w-5 rounded border-blue-300 bg-white text-blue-600 outline-none transition focus:ring-2 focus:ring-blue-300"
                  />
                  Presença registrada
                </label>
              </div>

              {/* Botão de salvar e reset */}
              <div className="grid gap-4 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={salvar}
                  disabled={saving}
                  className="inline-flex w-full items-center justify-center rounded-3xl bg-blue-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving ? "Salvando..." : "Salvar reposição"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setForm({ modo: "online", presenca: false })
                    setErrors({})
                    setError("")
                  }}
                  className="inline-flex w-full items-center justify-center rounded-3xl bg-blue-200 px-5 py-3 text-sm font-semibold text-blue-900 transition hover:bg-blue-300"
                >
                  Limpar formulário
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}