import { Link } from "react-router-dom"

export default function NotFound() {
  return (
    <div className="grid min-h-screen place-items-center bg-slate-950 px-4 text-center text-slate-100">
      <div className="max-w-md rounded-[2rem] border border-slate-700 bg-slate-900/90 p-10 shadow-2xl shadow-slate-950/40">
        <p className="text-sm uppercase tracking-[0.35em] text-sky-400">404</p>
        <h1 className="mt-4 text-4xl font-semibold">Página não encontrada</h1>
        <p className="mt-4 text-slate-400">A rota que você tentou acessar não existe ou não está disponível.</p>
        <Link
          to="/dashboard"
          className="mt-8 inline-flex rounded-full bg-sky-500 px-6 py-3 text-sm font-semibold text-slate-950 transition hover:bg-sky-400"
        >
          Voltar ao painel
        </Link>
      </div>
    </div>
  )
}
