import { useEffect, useMemo, useState, useContext } from "react"
import { Link, useNavigate } from "react-router-dom"
import { db } from "../services/firebase"
import { collection, getDocs, deleteDoc, doc, updateDoc } from "firebase/firestore"
import { AuthContext } from "../contexts/AuthContext"

export default function Dashboard() {
  const { user } = useContext(AuthContext)
  const navigate = useNavigate()
  const [professores, setProfessores] = useState([])
  const [alunos, setAlunos] = useState([])
  const [reposicoes, setReposicoes] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    carregar()
  }, [])

  const carregar = async () => {
    setLoading(true)
    try {
      const p = await getDocs(collection(db, "professores"))
      setProfessores(p.docs.map((d) => ({ id: d.id, ...d.data() })))

      const a = await getDocs(collection(db, "alunos"))
      setAlunos(a.docs.map((d) => ({ id: d.id, ...d.data() })))

      const r = await getDocs(collection(db, "reposicoes"))
      setReposicoes(r.docs.map((d) => ({ id: d.id, ...d.data() })))
    } catch (err) {
      console.error(err)
      setError("Erro ao carregar dados. Tente novamente.")
    } finally {
      setLoading(false)
    }
  }

  const professorMap = useMemo(
    () => Object.fromEntries(professores.map((p) => [p.id, p.nome])),
    [professores]
  )

  const alunoMap = useMemo(
    () => Object.fromEntries(alunos.map((a) => [a.id, a.nome])),
    [alunos]
  )

  const [filterProfessorId, setFilterProfessorId] = useState("")
  const [filterDateStart, setFilterDateStart] = useState("")
  const [filterDateEnd, setFilterDateEnd] = useState("")

  const filteredReposicoes = useMemo(() => {
    return reposicoes.filter((r) => {
      const matchesProfessor = !filterProfessorId || r.professorId === filterProfessorId
      const matchesStart = !filterDateStart || r.data >= filterDateStart
      const matchesEnd = !filterDateEnd || r.data <= filterDateEnd
      return matchesProfessor && matchesStart && matchesEnd
    })
  }, [reposicoes, filterProfessorId, filterDateStart, filterDateEnd])

  const alterarPresenca = async (id, novaPresenca) => {
    try {
      setLoading(true)
      await updateDoc(doc(db, "reposicoes", id), {
        presenca: novaPresenca
      })
      await carregar()
    } catch (err) {
      console.error(err)
      setError("Erro ao alterar presença. Tente novamente.")
    } finally {
      setLoading(false)
    }
  }

  const excluirReposicao = async (id) => {
    const confirmar = window.confirm("Deseja realmente excluir esta reposição?")
    if (!confirmar) return

    try {
      setLoading(true)
      await deleteDoc(doc(db, "reposicoes", id))
      await carregar()
      setError("")
    } catch (err) {
      console.error(err)
      setError("Erro ao excluir reposição. Tente novamente.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-6">
        <header className="overflow-hidden rounded-[2rem] bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 px-6 py-8 text-white shadow-2xl shadow-purple-500/20 sm:px-10">
          <div className="grid gap-8 lg:grid-cols-[1.7fr_1fr] lg:items-center">
            <div className="space-y-5">
                <div className="rounded-[1.75rem] border border-white/20 bg-white/10 p-6 shadow-lg shadow-purple-900/10 backdrop-blur-sm">
                <p className="text-sm uppercase tracking-[0.35em] text-cyan-300 font-semibold">Painel de controle</p>
                <h1 className="mt-4 text-4xl font-semibold tracking-tight sm:text-5xl">Controle de reposições</h1>
                <p className="mt-4 max-w-2xl text-base leading-7 text-slate-200">
                  Organize horários, acompanhe presença e evite ultrapassar o limite de 4 alunos por reposição.
                </p>
              </div>
              <div className="grid gap-8 sm:grid-cols-2 xl:grid-cols-3">
                <div className="group rounded-2xl border-4 border-cyan-300 bg-gradient-to-br from-cyan-50 via-white to-cyan-100 p-10 shadow-2xl shadow-cyan-500/30 transition-all hover:-translate-y-2 hover:shadow-cyan-500/50 hover:scale-105">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm uppercase tracking-[0.35em] text-cyan-600 font-bold mb-3">👨‍🏫 Professores</p>
                      <p className="text-6xl font-black text-cyan-900">{professores.length}</p>
                    </div>
                    <div className="text-7xl group-hover:animate-pulse ml-6">📚</div>
                  </div>
                </div>
                <div className="group rounded-2xl border-4 border-emerald-300 bg-gradient-to-br from-emerald-50 via-white to-emerald-100 p-10 shadow-2xl shadow-emerald-500/30 transition-all hover:-translate-y-2 hover:shadow-emerald-500/50 hover:scale-105">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm uppercase tracking-[0.35em] text-emerald-600 font-bold mb-3">👨‍🎓 Alunos</p>
                      <p className="text-6xl font-black text-emerald-900">{alunos.length}</p>
                    </div>
                    <div className="text-7xl group-hover:animate-pulse ml-6">🎓</div>
                  </div>
                </div>
                <div className="group rounded-2xl border-4 border-violet-300 bg-gradient-to-br from-violet-50 via-white to-violet-100 p-10 shadow-2xl shadow-violet-500/30 transition-all hover:-translate-y-2 hover:shadow-violet-500/50 hover:scale-105">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm uppercase tracking-[0.35em] text-violet-600 font-bold mb-3">📝 Reposições</p>
                      <p className="text-6xl font-black text-violet-900">{reposicoes.length}</p>
                    </div>
                    <div className="text-7xl group-hover:animate-pulse ml-6">📊</div>
                  </div>
                </div>
              </div>
            </div>

            <div className="rounded-[2rem] border border-indigo-300/30 bg-gradient-to-br from-indigo-950/90 via-purple-950/90 to-pink-950/90 p-6 shadow-xl shadow-purple-500/20 backdrop-blur-sm">
              <p className="text-sm uppercase tracking-[0.25em] text-cyan-300 font-semibold">Acesso rápido</p>
              <div className="mt-8 grid gap-8">
                <Link
                  to="/criar-reposicao"
                  className="group inline-flex items-center justify-center gap-6 rounded-2xl bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 px-10 py-6 text-xl font-black text-white shadow-2xl shadow-emerald-500/40 transition-all hover:from-emerald-600 hover:via-teal-600 hover:to-cyan-600 hover:shadow-emerald-500/60 hover:scale-105 hover:-translate-y-1 border-4 border-emerald-400"
                >
                  <span className="text-3xl group-hover:animate-bounce">➕</span>
                  <span className="tracking-wider">CRIAR REPOSIÇÃO</span>
                  <span className="text-3xl group-hover:animate-bounce">📝</span>
                </Link>
                <Link
                  to="/professores"
                  className="group inline-flex items-center justify-center gap-6 rounded-2xl bg-gradient-to-r from-indigo-500 via-blue-500 to-cyan-500 px-10 py-6 text-xl font-black text-white shadow-2xl shadow-indigo-500/40 transition-all hover:from-indigo-600 hover:via-blue-600 hover:to-cyan-600 hover:shadow-indigo-500/60 hover:scale-105 hover:-translate-y-1 border-4 border-indigo-400"
                >
                  <span className="text-3xl group-hover:animate-bounce">👨‍🏫</span>
                  <span className="tracking-wider">CADASTRAR PROFESSOR</span>
                  <span className="text-3xl group-hover:animate-bounce">📚</span>
                </Link>
                <Link
                  to="/alunos"
                  className="group inline-flex items-center justify-center gap-6 rounded-2xl bg-gradient-to-r from-violet-500 via-purple-500 to-pink-500 px-10 py-6 text-xl font-black text-white shadow-2xl shadow-violet-500/40 transition-all hover:from-violet-600 hover:via-purple-600 hover:to-pink-600 hover:shadow-violet-500/60 hover:scale-105 hover:-translate-y-1 border-4 border-violet-400"
                >
                  <span className="text-3xl group-hover:animate-bounce">👨‍🎓</span>
                  <span className="tracking-wider">CADASTRAR ALUNO</span>
                  <span className="text-3xl group-hover:animate-bounce">🎓</span>
                </Link>
              </div>
              <div className="mt-6 rounded-[1.75rem] border border-white/20 bg-gradient-to-r from-slate-900/80 via-slate-800/80 to-slate-900/80 p-5 text-sm text-slate-300">
                <p className="font-semibold text-slate-100"></p>
                <p className="mt-2 text-sm leading-6 text-slate-400">Use este dashboard para gerenciar reposições com agilidade e clareza.</p>
              </div>
            </div>
          </div>
        </header>

        {error && (
          <div className="rounded-[1.75rem] border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700 shadow-sm">
            {error}
          </div>
        )}

        <section className="overflow-hidden rounded-[2rem] border border-indigo-200 bg-white shadow-sm shadow-indigo-900/5">
          <div className="flex flex-col gap-4 border-b border-indigo-200 px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-lg font-semibold text-slate-900">Reposições recentes</h2>
              <p className="text-sm text-slate-500">Visualize os detalhes das últimas reposições salvas.</p>
            </div>
            <span className="rounded-full bg-gradient-to-r from-indigo-100 to-purple-100 px-4 py-2 text-sm text-indigo-700 font-semibold border border-indigo-200">
              {filteredReposicoes.length} registros filtrados</span>
          </div>

          <div className="border-b border-indigo-200 bg-gradient-to-r from-indigo-50 via-purple-50 to-pink-50 px-8 py-8">
            <div className="grid gap-8 lg:grid-cols-4">
              <label className="block text-sm text-slate-600 font-semibold">
                Professor
                <select
                  className="mt-3 w-full rounded-3xl border-2 border-indigo-300 bg-white px-4 py-3 text-slate-900 outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-200 hover:border-cyan-300 [&>option]:bg-white [&>option]:text-slate-900 [&>option]:py-2 [&>option]:px-3 [&>option:not(:first-child)]:border-t [&>option:not(:first-child)]:border-indigo-100"
                  value={filterProfessorId}
                  onChange={(e) => setFilterProfessorId(e.target.value)}
                >
                  <option value="" className="text-slate-500">Todos os professores</option>
                  {professores.map((p) => (
                    <option key={p.id} value={p.id} className="hover:bg-cyan-50">
                      {p.nome}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block text-sm text-slate-600 font-semibold">
                Data inicial
                <input
                  type="date"
                  className="mt-3 w-full rounded-3xl border-2 border-indigo-300 bg-white px-4 py-3 text-slate-900 outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-200 hover:border-cyan-300"
                  value={filterDateStart}
                  onChange={(e) => setFilterDateStart(e.target.value)}
                />
              </label>

              <label className="block text-sm text-slate-600 font-semibold">
                Data final
                <input
                  type="date"
                  className="mt-3 w-full rounded-3xl border-2 border-indigo-300 bg-white px-4 py-3 text-slate-900 outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-200 hover:border-cyan-300"
                  value={filterDateEnd}
                  onChange={(e) => setFilterDateEnd(e.target.value)}
                />
              </label>

              <div className="flex items-end">
                <button
                  type="button"
                  onClick={() => {
                    setFilterProfessorId("")
                    setFilterDateStart("")
                    setFilterDateEnd("")
                  }}
                  className="w-full rounded-3xl bg-gradient-to-r from-slate-700 via-slate-600 to-slate-700 px-4 py-3 text-sm font-semibold text-white transition hover:from-slate-800 hover:via-slate-700 hover:to-slate-800 border-2 border-slate-500"
                >
                  Limpar filtros
                </button>
              </div>
            </div>
          </div>

          <div className="overflow-x-auto px-6 pb-6">
            <div className="overflow-hidden rounded-xl border-4 border-indigo-300 bg-white shadow-2xl">
              <table className="min-w-full table-fixed text-left text-sm border-collapse">
                <thead className="bg-gradient-to-r from-indigo-100 via-purple-100 to-pink-100 text-slate-900">
                  <tr className="border-b-4 border-indigo-400">
                    <th className="w-2/12 px-12 py-10 font-black text-slate-800 border-r-4 border-indigo-300 text-center bg-gradient-to-b from-indigo-50 to-purple-50">👨‍🏫<br/>Professor</th>
                    <th className="w-2/12 px-12 py-10 font-black text-slate-800 border-r-4 border-indigo-300 text-center bg-gradient-to-b from-indigo-50 to-purple-50">👨‍🎓<br/>Aluno</th>
                    <th className="w-2/12 px-12 py-10 font-black text-slate-800 border-r-4 border-indigo-300 text-center bg-gradient-to-b from-indigo-50 to-purple-50">📅<br/>Data</th>
                    <th className="w-1/12 px-12 py-10 font-black text-slate-800 border-r-4 border-indigo-300 text-center bg-gradient-to-b from-indigo-50 to-purple-50">⏰<br/>Horário</th>
                    <th className="w-3/12 px-12 py-10 font-black text-slate-800 border-r-4 border-indigo-300 text-center bg-gradient-to-b from-indigo-50 to-purple-50">📚<br/>Livro</th>
                    <th className="w-1/12 px-12 py-10 font-black text-slate-800 border-r-4 border-indigo-300 text-center bg-gradient-to-b from-indigo-50 to-purple-50">💻<br/>Modo</th>
                    <th className="w-1/12 px-12 py-10 font-black text-slate-800 border-r-4 border-indigo-300 text-center bg-gradient-to-b from-indigo-50 to-purple-50">📝<br/>Presença</th>
                    <th className="w-1/12 px-12 py-10 font-black text-slate-800 text-center bg-gradient-to-b from-indigo-50 to-purple-50">⚙️<br/>Ações</th>
                  </tr>
                </thead>
                <tbody>
                {filteredReposicoes.length === 0 ? (
                  <tr>
                    <td className="px-12 py-20 text-center text-slate-600 font-bold text-xl border-4 border-dashed border-indigo-200 bg-gradient-to-r from-indigo-50 to-purple-50" colSpan={8}>
                      📊 Nenhuma reposição encontrada nos filtros aplicados
                    </td>
                  </tr>
                ) : (
                  filteredReposicoes.map((r, index) => (
                    <tr key={r.id} className={`${index % 2 === 0 ? 'bg-white' : 'bg-gradient-to-r from-indigo-25 to-purple-25'} hover:bg-gradient-to-r hover:from-cyan-50 hover:to-blue-50 transition-all duration-300 border-b-2 border-indigo-200 shadow-sm`}>
                      <td className="px-12 py-10 text-slate-900 font-bold border-r-2 border-indigo-200 text-center bg-gradient-to-r from-white to-indigo-25">{professorMap[r.professorId] || r.professorId}</td>
                      <td className="px-12 py-10 text-slate-900 font-bold border-r-2 border-indigo-200 text-center bg-gradient-to-r from-white to-indigo-25">{alunoMap[r.alunoId] || r.alunoId}</td>
                      <td className="px-12 py-10 text-slate-800 border-r-2 border-indigo-200 text-center font-mono font-semibold bg-gradient-to-r from-indigo-25 to-purple-25">{r.data}</td>
                      <td className="px-12 py-10 text-slate-800 border-r-2 border-indigo-200 text-center font-mono font-semibold bg-gradient-to-r from-indigo-25 to-purple-25">{r.horario}</td>
                      <td className="px-12 py-10 text-slate-800 border-r-2 border-indigo-200 text-center truncate max-w-xs font-medium bg-gradient-to-r from-white to-indigo-25" title={r.livro || "—"}>{r.livro || "—"}</td>
                      <td className="px-12 py-10 border-r-2 border-indigo-200 text-center bg-gradient-to-r from-indigo-25 to-purple-25">
                        <span className={`inline-flex items-center justify-center px-5 py-3 text-sm font-black rounded-xl shadow-lg border-4 ${r.modo === "online" ? "bg-gradient-to-br from-cyan-200 via-cyan-100 to-cyan-200 text-cyan-900 border-cyan-400" : "bg-gradient-to-br from-emerald-200 via-emerald-100 to-emerald-200 text-emerald-900 border-emerald-400"}`}>
                          {r.modo === "online" ? "🖥️ Online" : "🏫 Presencial"}
                        </span>
                      </td>
                      <td className="px-12 py-10 border-r-2 border-indigo-200 text-center bg-gradient-to-r from-white to-indigo-25">
                        <div className="flex flex-col items-center gap-2">
                          <span className={`inline-flex items-center justify-center px-5 py-3 text-sm font-black rounded-xl shadow-lg border-4 ${r.presenca ? "bg-gradient-to-br from-emerald-200 via-emerald-100 to-emerald-200 text-emerald-900 border-emerald-400" : "bg-gradient-to-br from-rose-200 via-rose-100 to-rose-200 text-rose-900 border-rose-400"}`}>
                            {r.presenca ? "✅ Presente" : "❌ Ausente"}
                          </span>
                          <button
                            type="button"
                            className="inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-bold text-white bg-gradient-to-r from-indigo-500 to-purple-500 border-2 border-indigo-400 rounded-lg shadow-md transition-all hover:from-indigo-600 hover:to-purple-600 hover:shadow-lg hover:scale-105"
                            onClick={() => alterarPresenca(r.id, !r.presenca)}
                          >
                            🔄 Alterar
                          </button>
                        </div>
                      </td>
                      <td className="px-12 py-10 text-center bg-gradient-to-r from-indigo-25 to-purple-25">
                        <button
                          type="button"
                          className="inline-flex items-center justify-center gap-3 px-6 py-3 text-sm font-black text-white bg-gradient-to-br from-red-500 via-pink-500 to-red-600 border-4 border-red-400 rounded-xl shadow-xl transition-all hover:from-red-600 hover:via-pink-600 hover:to-red-700 hover:shadow-2xl hover:scale-110 transform"
                          onClick={() => excluirReposicao(r.id)}
                        >
                          🗑️ EXCLUIR
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </section>
      </div>
    </div>
  )
}
