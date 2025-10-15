/* eslint-disable no-empty */
/* eslint-disable no-unused-vars */
import { useEffect, useState } from "react";
import Menu from "../../layouts/Menu/Menu";
import { fetchDados, postDados } from "../../../../frontend/src/utils/service/http";

function SaquesAdmin() {
  const [saques, setSaques] = useState([]);
  const [carteira, setCarteira] = useState({ balance: 0 });

  useEffect(() => {
  const getAll = async () => {
    try {
      const res = await fetchDados("/photographer/get/all/withdrawal");
      setSaques(res.withdrawals || []);
    } catch (e) {
      console.error("Erro ao buscar saques:", e);
    }
  };

  const getBalance = async () => {
    try {
      const bal = await fetchDados("/photographer/payment/balance"); 
      if (bal?.success) {
        setCarteira({ balance: Number(bal.balance) || 0 });
      }
    } catch (e) {
      console.error("Erro ao buscar saldo Asaas:", e);
    }
  };

  getAll();
  getBalance();
}, []);


  const brl = (n) =>
    (Number(n) || 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

  const labelStatus = (s) =>
    s === "approved" ? "Aprovado" : s === "rejected" ? "Recusado" : "Pendente";

  const clsStatus = (s) =>
    s === "approved"
      ? "bg-green-100 text-green-800"
      : s === "pending"
      ? "bg-yellow-100 text-yellow-800"
      : "bg-red-100 text-red-800";

  const totalValor = saques.reduce((acc, s) => acc + (Number(s.amount) || 0), 0);

  const handleAceitar = async (id) => {
    try {
      const res = await postDados(`/photographer/withdrawal/${id}/approve`, {}, true);
      setSaques(prev => prev.map(s => s.id === id ? { ...s, status: "approved" } : s));
   
      try {
        const bal = await fetchDados("/photographer/payment/balance");
        if (bal?.success) setCarteira({ balance: Number(bal.balance) || 0 });
      } catch {}
    } catch (e) {
      console.error("Erro ao aprovar/transferir saque:", e);
    }
  };


  const handleRecusar = async (id) => {
    try {
      await postDados(`/photographer/withdrawal/${id}/reject`, {}, true);
      setSaques((prev) => prev.map((s) => (s.id === id ? { ...s, status: "rejected" } : s)));
    } catch (e) {
      console.error("Erro ao recusar saque:", e);
    }
  };

  return (
    <section className="flex items-start gap-10 flex-col lg:flex-row min-h-screen bg-gray-50">
      <Menu />
      <div className="flex flex-col gap-8 w-full p-6 max-w-[1535px] mt-[3rem] lg:mt-0 lg:ml-[20rem]">
        <div className="flex flex-col gap-2">
          <h1 className="text-3xl md:text-4xl font-bold text-gray-800">
            Gerenciamento de Saques
          </h1>
          <p className="text-gray-600">
            Gerencie todas as solicitações de saque dos fotógrafos.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <h2 className="text-lg font-semibold text-gray-700">Total</h2>
            <p className="text-3xl font-bold text-blue-600 mt-2">{saques.length}</p>
            <span className="text-sm text-gray-500">Solicitações</span>
          </div>

           <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <h2 className="text-lg font-semibold text-gray-700">Valor em carteira</h2>
            <p className="text-3xl font-bold text-emerald-600 mt-2">
              {brl(carteira.balance)}
            </p>
            <span className="text-sm text-gray-500">Disponível na Asaas</span>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <h2 className="text-lg font-semibold text-gray-700">Valor Total</h2>
            <p className="text-3xl font-bold text-green-600 mt-2">{brl(totalValor)}</p>
            <span className="text-sm text-gray-500">Em solicitações</span>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <h2 className="text-lg font-semibold text-gray-700">Pendentes</h2>
            <p className="text-3xl font-bold text-yellow-600 mt-2">
              {saques.filter((s) => s.status === "pending").length}
            </p>
            <span className="text-sm text-gray-500">Aguardando aprovação</span>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <h2 className="text-lg font-semibold text-gray-700">Aprovados</h2>
            <p className="text-3xl font-bold text-purple-600 mt-2">
              {saques.filter((s) => s.status === "approved").length}
            </p>
            <span className="text-sm text-gray-500">Saques realizados</span>
          </div>

        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-semibold text-gray-700">Todas as Solicitações</h2>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left text-gray-600">
              <thead className="bg-gray-100 text-gray-700 text-sm uppercase">
                <tr>
                  <th className="px-4 py-3">Fotógrafo</th>
                  <th className="px-4 py-3">Valor</th>
                  <th className="px-4 py-3">Data</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Ações</th>
                </tr>
              </thead>
              <tbody>
                {saques.map((s) => (
                  <tr key={s.id} className="border-t border-gray-200 hover:bg-gray-50">
                    <td className="px-4 py-3 font-medium">
                      {s.photographer?.user?.name || s.name || "-"}
                    </td>
                    <td className="px-4 py-3">{brl(s.amount)}</td>
                    <td className="px-4 py-3">
                      {s.created_at
                        ? new Date(s.created_at).toLocaleDateString("pt-BR")
                        : "-"}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 rounded-full text-xs ${clsStatus(s.status)}`}>
                        {labelStatus(s.status)}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      {s.status === "pending" ? (
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleAceitar(s.id)}
                            className="px-3 py-1 bg-green-600 text-white rounded-md text-sm hover:bg-green-700 transition cursor-pointer"
                          >
                            Aceitar
                          </button>
                          <button
                            onClick={() => handleRecusar(s.id)}
                            className="px-3 py-1 bg-red-600 text-white rounded-md text-sm hover:bg-red-700 transition cursor-pointer"
                          >
                            Recusar
                          </button>
                        </div>
                      ) : (
                        <span className="text-gray-400">Processado</span>
                      )}
                    </td>
                  </tr>
                ))}
                {saques.length === 0 && (
                  <tr>
                    <td colSpan="5" className="text-center py-6 text-gray-500">
                      Nenhuma solicitação encontrada
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </section>
  );
}

export default SaquesAdmin;
