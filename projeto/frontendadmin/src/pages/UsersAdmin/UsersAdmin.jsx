/* eslint-disable no-unused-vars */
import { useState, useEffect } from "react";
import Menu from "../../layouts/Menu/Menu";
import { fetchDados, postDados } from "../../../../frontend/src/utils/service/http";
import { formatDate } from "../../utils/func/formatters";

function UsersAdmin() {
  const [users, setUsers] = useState([]);
  const [counts, setCounts] = useState({ total: 0, ativos: 0, inativos: 0, bloqueados: 0 });

  const [showModal, setShowModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [loadingAction, setLoadingAction] = useState(false);

  const handleBlockUnblock = (user) => {
    setSelectedUser(user);
    setShowModal(true);
  };

  const confirmAction = async () => {
    if (!selectedUser) return;
    try {
      setLoadingAction(true);

      const nextStatus = selectedUser.status === 2 ? 1 : 2;

 
      const resp = await postDados("/user/set-status",  { user_id: selectedUser.id, status: nextStatus });

      if (!resp?.success) {
        throw new Error(resp?.error || "Falha ao atualizar status.");
      }

      setUsers((prev) =>
        prev.map((u) => (u.id === selectedUser.id ? { ...u, status: nextStatus } : u))
      );

      if (resp.counts) setCounts(resp.counts);

      setShowModal(false);
      setSelectedUser(null);
    } catch (e) {
      console.error(e);
      alert("Não foi possível atualizar o status. Tente novamente.");
    } finally {
      setLoadingAction(false);
    }
  };

  useEffect(() => {
    const getLatestUsers = async () => {
      try {
        const response = await fetchDados("/user/get/all");
        setUsers(response.users || []);
        setCounts(response.counts || { total: 0, ativos: 0, inativos: 0, bloqueados: 0 });
      } catch (error) {
        console.error("Erro ao buscar dados do usuário:", error?.response?.data?.message);
      }
    };
    getLatestUsers();
  }, []);

  return (
    <section className="flex items-start gap-10 flex-col lg:flex-row min-h-screen bg-gray-50">
      <Menu />
      <div className="flex flex-col gap-8 w-full p-6 max-w-[1535px] mt-[3rem] lg:mt-0 lg:ml-[20rem]">
        <div className="flex flex-col gap-2">
          <h1 className="text-3xl md:text-4xl font-bold text-gray-800">Gerenciamento de Usuários</h1>
          <p className="text-gray-600">Visualize e gerencie todos os usuários cadastrados na plataforma.</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <h2 className="text-lg font-semibold text-gray-700">Total</h2>
            <p className="text-3xl font-bold text-blue-600 mt-2">{users.length}</p>
            <span className="text-sm text-gray-500">Usuários cadastrados</span>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <h2 className="text-lg font-semibold text-gray-700">Ativos</h2>
            <p className="text-3xl font-bold text-green-600 mt-2">{counts?.ativos ?? 0}</p>
            <span className="text-sm text-gray-500">Usuários ativos</span>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <h2 className="text-lg font-semibold text-gray-700">Inativos</h2>
            <p className="text-3xl font-bold text-yellow-600 mt-2">{counts?.inativos ?? 0}</p>
            <span className="text-sm text-gray-500">Usuários inativos</span>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <h2 className="text-lg font-semibold text-gray-700">Bloqueados</h2>
            <p className="text-3xl font-bold text-red-600 mt-2">{counts?.bloqueados ?? 0}</p>
            <span className="text-sm text-gray-500">Usuários bloqueados</span>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-semibold text-gray-700">Todos os Usuários</h2>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left text-gray-600">
              <thead className="bg-gray-100 text-gray-700 text-sm uppercase">
                <tr>
                  <th className="px-4 py-3">Nome</th>
                  <th className="px-4 py-3">Email</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Data de Cadastro</th>
                  <th className="px-4 py-3 text-right">Ações</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user.id} className="border-t border-gray-200 hover:bg-gray-50">
                    <td className="px-4 py-3 font-medium">{user.name}</td>
                    <td className="px-4 py-3">{user.email}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`px-2 py-1 rounded-full text-xs ${
                          user.status === 1
                            ? "bg-green-100 text-green-800"
                            : user.status === 0
                            ? "bg-yellow-100 text-yellow-800"
                            : "bg-red-100 text-red-800"
                        }`}
                      >
                        {user.status === 1 ? "Ativo" : user.status === 0 ? "Inativo" : "Bloqueado"}
                      </span>
                    </td>
                    <td className="px-4 py-3">{formatDate(user?.created_at)}</td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() => handleBlockUnblock(user)}
                        className={`${
                          user.status === 2
                            ? "text-green-600 hover:text-green-800"
                            : "text-red-600 hover:text-red-800"
                        } cursor-pointer`}
                      >
                        {user.status === 2 ? "Desbloquear" : "Bloquear"}
                      </button>
                    </td>
                  </tr>
                ))}
                {users.length === 0 && (
                  <tr>
                    <td className="px-4 py-6 text-center text-gray-500" colSpan={5}>
                      Nenhum usuário encontrado.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-[#00000048] bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg max-w-md w-full">
            <h3 className="text-lg font-semibold mb-4">
              {selectedUser?.status === 2 ? "Desbloquear Usuário" : "Bloquear Usuário"}
            </h3>
            <p className="mb-6">
              Tem certeza que deseja {selectedUser?.status === 2 ? "desbloquear" : "bloquear"} o usuário{" "}
              <b>{selectedUser?.name}</b>?
            </p>

            <div className="flex justify-end gap-3">
              <button
                onClick={() => setShowModal(false)}
                disabled={loadingAction}
                className="px-4 py-2 border border-gray-300 rounded-md cursor-pointer"
              >
                Cancelar
              </button>
              <button
                onClick={confirmAction}
                disabled={loadingAction}
                className={`px-4 py-2 rounded-md text-white cursor-pointer ${
                  selectedUser?.status === 2 ? "bg-green-600 hover:bg-green-700" : "bg-red-600 hover:bg-red-700"
                }`}
              >
                {loadingAction ? "Processando..." : selectedUser?.status === 2 ? "Desbloquear" : "Bloquear"}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

export default UsersAdmin;
