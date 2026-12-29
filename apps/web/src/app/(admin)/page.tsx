export default function AdminDashboard() {
  return (
    <div>
      <h1 className="text-3xl font-bold mb-6">Dashboard</h1>
      <p>Bem-vindo ao backoffice administrativo do anui-fit</p>

      {/* Placeholder grid for metrics/cards */}
      <div className="grid grid-cols-4 gap-4 mt-8">
        <div className="bg-white p-4 rounded shadow">
          <p className="text-gray-600">Usuários Ativos</p>
          <p className="text-3xl font-bold">0</p>
        </div>
        <div className="bg-white p-4 rounded shadow">
          <p className="text-gray-600">Assinaturas</p>
          <p className="text-3xl font-bold">0</p>
        </div>
        <div className="bg-white p-4 rounded shadow">
          <p className="text-gray-600">Gerações de IA</p>
          <p className="text-3xl font-bold">0</p>
        </div>
        <div className="bg-white p-4 rounded shadow">
          <p className="text-gray-600">Moderações Pendentes</p>
          <p className="text-3xl font-bold">0</p>
        </div>
      </div>
    </div>
  )
}
