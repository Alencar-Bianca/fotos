/* eslint-disable no-unused-vars */
import { useEffect, useState } from "react";
import Menu from "../../layouts/Menu/Menu";
import { fetchDados, postDados } from "../../../../frontend/src/utils/service/http";

function PostagensAdmin() {
  const [postagens, setPostagens] = useState([]);

  useEffect(() => {
    const getAllPosts = async () => {
      try {
        const response = await fetchDados("/activities/get/all");
        console.log("response", response);
        setPostagens(response.recentActivities || []);
      } catch (error) {
        console.error("Erro ao buscar postagens:", error);
      }
    };
    getAllPosts();
  }, []);


  const traduzStatus = (approved) => {
    switch (approved) {
      case 1:
        return "Aprovado";
      case 2:
        return "Recusado";
      default:
        return "Pendente";
    }
  };


  const handleAprovar = async (id) => {
    try {
      await postDados(`/activities/${id}/approve`, {} , true); 
      setPostagens((prev) =>
        prev.map((p) => (p.id === id ? { ...p, approved: 1 } : p))
      );
    } catch (err) {
      console.error("Erro ao aprovar:", err);
    }
  };

  const handleRecusar = async (id) => {
    try {
      await postDados(`/activities/${id}/reject`, {}, true);
      setPostagens((prev) =>
        prev.map((p) => (p.id === id ? { ...p, approved: 2 } : p))
      );
    } catch (err) {
      console.error("Erro ao recusar:", err);
    }
  };


  return (
    <section className="flex items-start gap-10 flex-col lg:flex-row min-h-screen bg-gray-50">
      <Menu />
      <div className="flex flex-col gap-8 w-full p-6 max-w-[1535px] mt-[3rem] lg:mt-0 lg:ml-[20rem]">
        <div className="flex flex-col gap-2">
          <h1 className="text-3xl md:text-4xl font-bold text-gray-800">
            Gerenciamento de Postagens
          </h1>
          <p className="text-gray-600">
            Aprove ou recuse as postagens enviadas pelos fotógrafos.
          </p>
        </div>

        {/* cards resumo */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <h2 className="text-lg font-semibold text-gray-700">Total</h2>
            <p className="text-3xl font-bold text-blue-600 mt-2">
              {postagens.length}
            </p>
            <span className="text-sm text-gray-500">Postagens</span>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <h2 className="text-lg font-semibold text-gray-700">Pendentes</h2>
            <p className="text-3xl font-bold text-yellow-600 mt-2">
              {postagens.filter((p) => p.approved === 0).length}
            </p>
            <span className="text-sm text-gray-500">Aguardando aprovação</span>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <h2 className="text-lg font-semibold text-gray-700">Aprovadas</h2>
            <p className="text-3xl font-bold text-green-600 mt-2">
              {postagens.filter((p) => p.approved === 1).length}
            </p>
            <span className="text-sm text-gray-500">Postagens ativas</span>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <h2 className="text-lg font-semibold text-gray-700">Recusadas</h2>
            <p className="text-3xl font-bold text-red-600 mt-2">
              {postagens.filter((p) => p.approved === 2).length}
            </p>
            <span className="text-sm text-gray-500">Postagens recusadas</span>
          </div>
        </div>

        {/* tabela */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-semibold text-gray-700">
              Todas as Postagens
            </h2>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left text-gray-600">
              <thead className="bg-gray-100 text-gray-700 text-sm uppercase">
                <tr>
                  <th className="px-4 py-3">Descrição</th>
                  <th className="px-4 py-3">Fotógrafo</th>
                  <th className="px-4 py-3">Data</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Ações</th>
                </tr>
              </thead>
              <tbody>
                {postagens.map((p) => (
                  <tr key={p.id} className="border-t border-gray-200 hover:bg-gray-50">
                    <td className="px-4 py-3 font-medium">{p.description}</td>
                    <td className="px-4 py-3">
                      {p.photographer?.user?.name || "-"}
                    </td>
                    <td className="px-4 py-3">
                      {new Date(p.created_at).toLocaleDateString("pt-BR")}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`px-2 py-1 rounded-full text-xs ${
                          p.approved === 1
                            ? "bg-green-100 text-green-800"
                            : p.approved === 0
                            ? "bg-yellow-100 text-yellow-800"
                            : "bg-red-100 text-red-800"
                        }`}
                      >
                        {traduzStatus(p.approved)}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      {p.approved === 0 ? (
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleAprovar(p.id)}
                            className="px-3 py-1 bg-green-600 text-white rounded-md text-sm hover:bg-green-700 transition"
                          >
                            Aprovar
                          </button>
                          <button
                            onClick={() => handleRecusar(p.id)}
                            className="px-3 py-1 bg-red-600 text-white rounded-md text-sm hover:bg-red-700 transition"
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
                {postagens.length === 0 && (
                  <tr>
                    <td colSpan="5" className="text-center py-6 text-gray-500">
                      Nenhuma postagem encontrada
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

export default PostagensAdmin;
