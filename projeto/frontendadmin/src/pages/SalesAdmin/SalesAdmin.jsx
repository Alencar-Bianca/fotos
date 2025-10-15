/* eslint-disable no-unused-vars */
import { useEffect, useState } from "react";
import Menu from "../../layouts/Menu/Menu";
import { fetchDados } from "../../../../frontend/src/utils/service/http";

function SalesAdmin() {
  const [sales, setSales] = useState([]);

  useEffect(() => {
    const getLatestSales = async () => {
      try {
        const response = await fetchDados("/orders/get/all-orders");
        
        const mappedOrders = response.orders.map(order => ({
          id: order.id,
          client: `${order.name} ${order.surname}`,
          product: order.order_items?.map(i => i.product_name).join(", ") ?? "—",
          amount: `R$ ${Number(order.total_amount).toLocaleString("pt-BR", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          })}`,
          transactionId: order.transaction_id ?? "—",
          date: new Date(order.created_at).toLocaleDateString("pt-BR"),
          status: order.status === "paid" ? "Concluído" : 
                  order.status === "pending" ? "Processando" : "Cancelado",
          payment: order.payment_method === "credit_card" ? "Cartão de Crédito" : "Pix"
        }));

        setSales(mappedOrders);
      } catch (error) {
        console.error("Erro ao buscar dados:", error.response?.data?.message);
      }
    };

    getLatestSales();
  }, []);


  return (
    <section className="flex items-start gap-10 flex-col lg:flex-row min-h-screen bg-gray-50">
      <Menu />
      <div className="flex flex-col gap-8 w-full p-6 max-w-[1535px] mt-[3rem] lg:mt-0 lg:ml-[20rem]">
        <div className="flex flex-col gap-2">
          <h1 className="text-3xl md:text-4xl font-bold text-gray-800">
            Gerenciamento de Vendas
          </h1>
          <p className="text-gray-600">
            Visualize todas as vendas realizadas na plataforma.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <h2 className="text-lg font-semibold text-gray-700">Total</h2>
            <p className="text-3xl font-bold text-blue-600 mt-2">
              {sales.length}
            </p>
            <span className="text-sm text-gray-500">Vendas realizadas</span>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <h2 className="text-lg font-semibold text-gray-700">Faturamento</h2>
            <p className="text-3xl font-bold text-green-600 mt-2">
              R${" "}
            {sales
              .filter(sale => sale.status !== "Cancelado") 
              .reduce((acc, sale) => acc +
                  parseFloat(
                    sale.amount
                      .replace("R$ ", "")
                      .replace(".", "")
                      .replace(",", ".")
                  ),
                0
              )
              .toLocaleString("pt-BR", {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}

            </p>
            <span className="text-sm text-gray-500">Total em vendas</span>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <h2 className="text-lg font-semibold text-gray-700">Concluídas</h2>
            <p className="text-3xl font-bold text-purple-600 mt-2">
              {
                sales.filter(
                  (sale) =>
                    sale.status === "Concluído" || sale.status === "Entregue"
                ).length
              }
            </p>
            <span className="text-sm text-gray-500">Vendas finalizadas</span>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <h2 className="text-lg font-semibold text-gray-700">Canceladas</h2>
            <p className="text-3xl font-bold text-red-600 mt-2">
              {sales.filter((sale) => sale.status === "Cancelado").length}
            </p>
            <span className="text-sm text-gray-500">Vendas canceladas</span>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-semibold text-gray-700">
              Todas as Vendas
            </h2>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left text-gray-600">
              <thead className="bg-gray-100 text-gray-700 text-sm uppercase">
                <tr>
                  <th scope="col" className="px-4 py-3">
                    Cliente
                  </th>
                  <th scope="col" className="px-4 py-3">
                    ID da Transação
                  </th>
                  <th scope="col" className="px-4 py-3">
                    Valor
                  </th>
                  <th scope="col" className="px-4 py-3">
                    Data
                  </th>
                  <th scope="col" className="px-4 py-3">
                    Status
                  </th>
                  <th scope="col" className="px-4 py-3">
                    Pagamento
                  </th>
                </tr>
              </thead>
              <tbody>
                {sales.map((sale) => (
                  <tr key={sale.id} className="border-t border-gray-200 hover:bg-gray-50">
                    <td className="px-4 py-3 font-medium">{sale.client}</td>
                    <td className="px-4 py-3">{sale.transactionId}</td>
                    <td className="px-4 py-3">{sale.amount}</td>
                    <td className="px-4 py-3">{sale.date}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`px-2 py-1 rounded-full text-xs ${
                          sale.status === "Concluído" ||
                          sale.status === "Entregue"
                            ? "bg-green-100 text-green-800"
                            : sale.status === "Processando" ||
                              sale.status === "Enviado"
                            ? "bg-yellow-100 text-yellow-800"
                            : "bg-red-100 text-red-800"
                        }`}
                      >
                        {sale.status}
                      </span>
                    </td>
                    <td className="px-4 py-3">{sale.payment}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
}

export default SalesAdmin;
