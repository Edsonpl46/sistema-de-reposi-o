import { useEffect, useState } from "react"
import { db } from "../services/firebase"
import { addDoc, collection, getDocs, deleteDoc, doc } from "firebase/firestore"

export default function Alunos() {
  const [nome, setNome] = useState("")
  const [alunos, setAlunos] = useState([])
  const [loading, setLoading] = useState(false)

  const fetchAlunos = async () => {
    setLoading(true)
    const querySnapshot = await getDocs(collection(db, "alunos"))
    setAlunos(
      querySnapshot.docs.map((docItem) => ({ id: docItem.id, ...docItem.data() }))
    )
    setLoading(false)
  }

  useEffect(() => {
    fetchAlunos()
  }, [])

  const salvar = async () => {
    const nomeTrim = nome.trim()
    if (!nomeTrim) {
      alert("Informe o nome do aluno")
      return
    }

    await addDoc(collection(db, "alunos"), { nome: nomeTrim })
    setNome("")
    await fetchAlunos()
    alert("Aluno cadastrado com sucesso")
  }

  const excluir = async (id) => {
    const confirmed = window.confirm("Deseja realmente excluir este aluno?")
    if (!confirmed) return

    await deleteDoc(doc(db, "alunos", id))
    await fetchAlunos()
  }

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Alunos</h1>

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center mb-6">
        <input
          className="border border-gray-300 rounded px-3 py-2 w-full sm:w-80"
          value={nome}
          onChange={(e) => setNome(e.target.value)}
          placeholder="Nome"
        />
        <button
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
          onClick={salvar}
        >
          Cadastrar
        </button>
      </div>

      {loading ? (
        <p>Carregando alunos...</p>
      ) : alunos.length === 0 ? (
        <p>Nenhum aluno cadastrado.</p>
      ) : (
        <div className="overflow-x-auto rounded border border-gray-200 shadow-sm">
          <table className="min-w-full divide-y divide-gray-200 text-sm text-left">
            <thead className="bg-gray-50 text-gray-700">
              <tr>
                <th className="px-4 py-3 font-semibold">Nome</th>
                <th className="px-4 py-3 font-semibold">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 bg-white">
              {alunos.map((aluno) => (
                <tr key={aluno.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3">{aluno.nome}</td>
                  <td className="px-4 py-3">
                    <button
                      className="text-red-600 hover:text-red-800"
                      onClick={() => excluir(aluno.id)}
                    >
                      Excluir
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}