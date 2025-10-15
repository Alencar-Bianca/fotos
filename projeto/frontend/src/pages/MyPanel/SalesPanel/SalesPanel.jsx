/* eslint-disable no-unused-vars */
import { MdOutlineAttachMoney, MdOutlineCameraAlt } from "react-icons/md";
import { FiShoppingCart, FiChevronRight, FiChevronLeft } from "react-icons/fi";
import { FaRegEye, FaEyeSlash } from "react-icons/fa";
import { useEffect, useState } from "react";
import HeaderPainelPhotographer from "../../../layouts/HeaderPainelPhotographer/HeaderPainelPhotographer";
import { fetchDados } from "../../../utils/service/http";
import { formatarMoedaBR } from "../../../utils/func/formatters";
import { useNavigate } from "react-router-dom";

function SalesPanel() {
  const [currentPage, setCurrentPage] = useState(1);
  const [showBalance, setShowBalance] = useState(true);
  const [salesData, setSalesData] = useState([]);
  const [cartCount, setCartCount] = useState([]);
  const [balance, setBalance] = useState([]);
  const [monthlyEarnings, setMonthlyEarnings] = useState(0);
  const [stats, setStats] = useState(null);
  const [filterType, setFilterType] = useState("all");

  const salesPerPage = 6;
  const navigate = useNavigate();


  const filteredSales = salesData.filter((sale) => {
    if (filterType === "all") return true;
    return sale.type === filterType;
  });

  const indexOfLastSale = currentPage * salesPerPage;
  const indexOfFirstSale = indexOfLastSale - salesPerPage;
  const currentSales = filteredSales.slice(indexOfFirstSale, indexOfLastSale);
  const totalPages = Math.ceil(filteredSales.length / salesPerPage);

  const getTypeBadge = (type) => {
    switch (type) {
      case "sale":
        return (
          <span className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded-full">
            Venda
          </span>
        );
      case "commission":
        return (
          <span className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded-full">
            Comissão
          </span>
        );
      default:
        return null;
    }
  };

  useEffect(() => {
    const fetchSales = async () => {
      try {
        const response = await fetchDados("sales/photographer");
        if (response.success) {
          setSalesData(response.sales);
          setCartCount(response.totalCarts);
          setBalance(response.balance);
          setMonthlyEarnings(response.monthlyEarnings ?? 0);
          setStats(response.stats);
        }
      } catch (error) {
        console.error("Erro ao buscar vendas do fotógrafo:", error);
      }
    };

    fetchSales();
  }, []);

  useEffect(() => {
    setCurrentPage(1);
  }, [filterType]);

  return (
    <>
      <HeaderPainelPhotographer />
      <main className="mt-[138px] mb-8 container mx-auto px-6">
        <div>
          <p className="text-xl md:text-2xl text-[#2E3137] font-medium mb-4 md:mb-8">
            Home
          </p>

          <div className="w-full lg:max-w-[1100px] grid md:grid-cols-2 lg:grid-cols-4 gap-3 md:gap-[20px] mb-8">
            <div className="bg-[#DFF6E3] border border-[#56A35C66] rounded-md p-4 flex items-center gap-4">
              <div className="bg-[#b1ecbb] rounded-xl w-max p-3">
                <MdOutlineAttachMoney className="text-[#225525d9] text-2xl border-2 rounded-full border-[#3E9544]" />
              </div>
              <div>
                <p className="text-[#225525d9] text-2xl font-semibold">
                  {formatarMoedaBR(balance?.total_acumulado)}
                </p>
                <p className="text-[#6c6d6e] text-sm">Total de ganhos</p>
              </div>
            </div>

            <div className="bg-[#F6F0DF] border border-[#A37A5666] rounded-md p-4 flex items-center gap-4">
              <div className="bg-[#EEDECE] rounded-xl w-max p-3">
                <FiShoppingCart className="text-[#95583E] text-2xl" />
              </div>
              <div>
                <p className="text-[#95583ED9] text-2xl font-semibold">
                  {cartCount}
                </p>
                <p className="text-[#6c6d6e] text-sm">Carrinhos ativos</p>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-14 grid grid-cols-1 lg:grid-cols-[1fr_20.625rem] gap-14">
          <div>
            <div className="flex flex-col md:flex-row md:items-center gap-4 justify-between mb-[44px]">
              <p className="text-xl md:text-2xl text-[#2E3137] font-medium">
                Últimas vendas
              </p>

              <div className="flex gap-2">
                <button
                  onClick={() => setFilterType("all")}
                  className={`px-4 py-2 rounded-md text-sm transition ${
                    filterType === "all"
                      ? "bg-[#53A761] text-white"
                      : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                  }`}
                >
                  Todas
                </button>
                <button
                  onClick={() => setFilterType("sale")}
                  className={`px-4 py-2 rounded-md text-sm transition ${
                    filterType === "sale"
                      ? "bg-[#53A761] text-white"
                      : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                  }`}
                >
                  Vendas
                </button>
                <button
                  onClick={() => setFilterType("commission")}
                  className={`px-4 py-2 rounded-md text-sm transition ${
                    filterType === "commission"
                      ? "bg-[#53A761] text-white"
                      : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                  }`}
                >
                  Comissões
                </button>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[700px]">
                <thead className="border-b border-b-[#ECECED]">
                  <tr className="grid grid-cols-[2.5fr_2fr_1fr_1fr_1fr] gap-4">
                    <th className="text-start text-[#2E3137] font-medium pb-4">
                      Nome
                    </th>
                    <th className="text-start text-[#2E3137] font-medium pb-4">
                      Produtos
                    </th>
                    <th className="text-start text-[#2E3137] font-medium pb-4">
                      Tipo
                    </th>
                    <th className="text-start text-[#2E3137] font-medium pb-4">
                      Data
                    </th>
                    <th className="text-end text-[#2E3137] font-medium pb-4">
                      Total
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {currentSales.map((sale) => (
                    <tr
                      key={sale.id}
                      className="grid grid-cols-[2.5fr_2fr_1fr_1fr_1fr] gap-4"
                    >
                      <td className="pt-4 text-[#676A71]">{sale.name}</td>
                      <td className="pt-4 text-[#676A71]">{sale.products}</td>
                      <td className="pt-4">{getTypeBadge(sale.type)}</td>
                      <td className="pt-4 text-[#676A71]">{sale.date}</td>
                      <td className="pt-4 text-[#676A71] text-end">
                        {sale.total}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mt-8 flex items-center justify-between">
              <p className="text-sm text-[#69696b]">
                Exibindo página {currentPage} de {totalPages} •{" "}
                {filteredSales.length} vendas
                {filterType !== "all" &&
                  ` (${
                    filterType === "direct_sale"
                      ? "vendas diretas"
                      : "comissões"
                  })`}
              </p>
              <div className="flex gap-1.5">
                <button
                  onClick={() =>
                    setCurrentPage((prev) => Math.max(prev - 1, 1))
                  }
                  disabled={currentPage === 1}
                  className="cursor-pointer p-3 rounded-md bg-[#ECECED] transition duration-300 hover:bg-[#FFD60A] disabled:opacity-50"
                >
                  <FiChevronLeft />
                </button>
                <button
                  onClick={() =>
                    setCurrentPage((prev) => Math.min(prev + 1, totalPages))
                  }
                  disabled={currentPage === totalPages}
                  className="cursor-pointer p-3 rounded-md bg-[#ECECED] transition duration-300 hover:bg-[#FFD60A] disabled:opacity-50"
                >
                  <FiChevronRight />
                </button>
              </div>
            </div>
          </div>

          <div className="p-6 border border-[#F1F1F4] rounded-md shadow-md">
            <div className="flex items-center justify-between gap-4 border-b border-b-[#ECECED] pb-6">
              <div className="flex items-center gap-4">
                <div className="bg-[#CEEED4] rounded-xl w-max p-3">
                  <MdOutlineAttachMoney className="text-[#3E9544] text-2xl border-2 rounded-full border-[#3E9544]" />
                </div>
                <div>
                  <p className="text-[#2E3137] text-2xl font-semibold">
                    {showBalance
                      ? formatarMoedaBR(balance?.valor_liberado)
                      : "••••••"}
                  </p>
                  <p className="text-[#6c6d6e] text-sm">
                    Disponível para saque
                  </p>
                </div>
              </div>
              <button
                className="p-2 cursor-pointer"
                onClick={() => setShowBalance(!showBalance)}
              >
                {showBalance ? (
                  <FaRegEye className="text-2xl" />
                ) : (
                  <FaEyeSlash className="text-2xl" />
                )}
              </button>
            </div>

            <div className="mt-6 border-b border-b-[#ECECED] pb-6">
              <div className="mb-6">
                <p className="text-xl text-[#3D92D8] font-semibold">
                  {formatarMoedaBR(monthlyEarnings)}
                </p>
                <p className="text-sm text-[#676A71]">Ganhos do mês</p>
              </div>
              <div>
                <p className="text-xl text-[#95583E] font-semibold">
                  {formatarMoedaBR(balance?.valor_retenido)}
                </p>
                <p className="text-sm text-[#676A71]">A receber</p>
              </div>
            </div>

            <div className="mt-6">
              <p className="text-[#676A71] text-sm">
                * Os valores ainda a receber referem-se a pedidos com pagamento
                pendente ou em processamento.
              </p>
               <button
                  onClick={() => navigate("/efetuar-saque")}
                  className="block text-center mt-6 rounded-md py-3 px-5 text-base font-medium transition duration-300 w-full text-white bg-green-600 hover:bg-green-700 cursor-pointer"
                >
                  Efetuar saque
                </button>
            </div>
          </div>
        </div>
      </main>
    </>
  );
}

export default SalesPanel;
