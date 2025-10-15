/* eslint-disable no-unused-vars */
import { useEffect, useState } from "react";
import Menu from "../../layouts/Menu/Menu";
import { fetchDados } from "../../../../frontend/src/utils/service/http";
import { formatarMoedaBR, formatDate } from "../../utils/func/formatters";

function DashboardAdmin() {
  const [latestUsers, setLatestUsers] = useState([]);
  const [latestSales, setLatestSales] = useState([]);
  const [totalUsers, setTotalUsers] = useState(0);
  const [totalOrders, setTotalOrders] = useState(0);

  useEffect(() => {
    const getLatestSales = async () => {
      try {
        const response = await fetchDados("/orders/get/all-orders-approved");
          console.log('response', response);
          
        
        setLatestSales(response.orders);
        setTotalOrders(response.orders.length);
      } catch (error) {
        console.error(
          "Erro ao buscar dados do usuário:",
          error.response?.data?.message
        );
      }
    };

    getLatestSales();
  }, []);
  
  useEffect(() => {
    const getLatestUsers = async () => {
      try {
        const response = await fetchDados("/user/get/all");
        setLatestUsers(response.users);
        setTotalUsers(response.users.length);
      } catch (error) {
        console.error(
          "Erro ao buscar dados do usuário:",
          error.response?.data?.message
        );
      }
    };

    getLatestUsers();
  }, []);

  return (
    <section className="flex items-start gap-10 flex-col lg:flex-row min-h-screen bg-gray-50">
      <Menu />
      <div className="flex flex-col gap-8 w-full p-6 max-w-[1535px] mt-[3rem] lg:mt-0 lg:ml-[20rem]">
        <div className="flex flex-col gap-2">
          <h1 className="text-3xl md:text-4xl font-bold text-gray-800">
            Dashboard
          </h1>
          <p className="text-gray-600">
            Acompanhe os principais dados da sua plataforma em tempo real.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <h2 className="text-lg font-semibold text-gray-700">Vendas</h2>
            <p className="text-3xl font-bold text-blue-600 mt-2">{totalOrders}</p>
            <span className="text-sm text-gray-500">Total de vendas</span>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <h2 className="text-lg font-semibold text-gray-700">Usuários</h2>
            <p className="text-3xl font-bold text-blue-600 mt-2">{totalUsers}</p>
            <span className="text-sm text-gray-500">Usuários cadastrados</span>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <h2 className="text-lg font-semibold text-gray-700">Imagens</h2>
            <p className="text-3xl font-bold text-blue-600 mt-2">342</p>
            <span className="text-sm text-gray-500">Imagens publicadas</span>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h2 className="text-lg font-semibold text-gray-700 mb-4">
            Últimas Vendas
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left text-gray-600">
              <thead className="bg-gray-100 text-gray-700 text-sm uppercase">
                <tr>
                  <th scope="col" className="px-4 py-3">
                    Tipo
                  </th>
                  <th scope="col" className="px-4 py-3">
                    Usuário
                  </th>
                  <th scope="col" className="px-4 py-3">
                    Valor
                  </th>
                  <th scope="col" className="px-4 py-3">
                    Data
                  </th>
                </tr>
              </thead>
              <tbody>
                {Array.isArray(latestSales) && latestSales.length > 0 ? (
                    latestSales.map((sale) => (
                      <tr key={sale.id} className="border-b border-gray-200 hover:bg-gray-50">
                        <td className="px-4 py-3">
                          {sale?.payment_method === "pix" ? (
                            <span className="px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-700">
                              PIX
                            </span>
                          ) : sale?.payment_method === "credit_card" ? (
                            <span className="px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-700">
                              Cartão
                            </span>
                          ) : (
                            <span className="px-2 py-1 text-xs font-semibold rounded-full bg-gray-100 text-gray-600">
                              Outro
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3">{sale?.name} {sale?.surname}</td>
                        <td className="px-4 py-3">{formatarMoedaBR(sale?.total_amount)}</td>
                        <td className="px-4 py-3">{formatDate(sale?.created_at)}</td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="4" className="text-center py-4 text-gray-500">
                        Nenhuma venda encontrada.
                      </td>
                    </tr>
                  )}

              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h2 className="text-lg font-semibold text-gray-700 mb-4">
            Últimos Usuários Cadastrados
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left text-gray-600">
              <thead className="bg-gray-100 text-gray-700 text-sm uppercase">
                <tr>
                  <th scope="col" className="px-4 py-3">
                    Nome
                  </th>
                  <th scope="col" className="px-4 py-3">
                    Email
                  </th>
                  <th scope="col" className="px-4 py-3">
                    Data
                  </th>
                </tr>
              </thead>
              <tbody>
                {Array.isArray(latestUsers) && latestUsers.length > 0 ? (
                    latestUsers.map((user) => (
                      <tr key={user.id} className="border-t border-gray-200 hover:bg-gray-50">
                        <td className="px-4 py-3">{user?.name}</td>
                        <td className="px-4 py-3">{user?.email}</td>
                        <td className="px-4 py-3">{formatDate(user?.created_at)}</td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="3" className="text-center py-4 text-gray-500">
                        Nenhum usuário encontrado.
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

export default DashboardAdmin;
