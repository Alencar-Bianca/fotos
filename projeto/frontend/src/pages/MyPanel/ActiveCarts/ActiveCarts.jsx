import HeaderPainelPhotographer from "../../../layouts/HeaderPainelPhotographer/HeaderPainelPhotographer";
import { FiChevronRight, FiChevronLeft } from "react-icons/fi";
import { useEffect, useState } from "react";
import { fetchDados } from "../../../utils/service/http";

function ActiveCarts() {
  const [currentPage, setCurrentPage] = useState(1);
  const [activeCarts, setActiveCarts] = useState([]);
  const cartsPerPage = 6;

  const id = localStorage.getItem('photographerId');

    useEffect(() => {

      const getCarts = async () => { 
        const response = await fetchDados(`/cart/photograph/${id}`)

        console.log('res', response);
        setActiveCarts(response)
        
      }

      getCarts();
    },[id])

  const indexOfLastCart = currentPage * cartsPerPage;
  const indexOfFirstCart = indexOfLastCart - cartsPerPage;
  const currentCarts = activeCarts.slice(indexOfFirstCart, indexOfLastCart);
  const totalPages = Math.ceil(activeCarts.length / cartsPerPage);

  return (
    <>
      <HeaderPainelPhotographer />
      <main className="container mx-auto px-6 mt-[138px] mb-16">
        <div className="mb-8">
          <p className="text-xl md:text-2xl text-[#2E3137] font-medium">
            Carrinhos Ativos
          </p>
        </div>

        <div className="shadow-md border border-[#F1F1F4] rounded-md">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-[#FAFAFA]">
                <tr className="grid grid-cols-[1fr_1fr_1fr_2fr_2fr_1fr]">
                  <th className="px-6 py-5 text-[#2E3137] font-normal text-start border border-[#F1F1F4]">
                    Data
                  </th>
                  <th className="px-6 py-5 text-[#2E3137] font-normal text-start border border-[#F1F1F4]">
                    Nome
                  </th>
                  <th className="px-6 py-5 text-[#2E3137] font-normal text-start border border-[#F1F1F4]">
                    Telefone
                  </th>
                  <th className="px-6 py-5 text-[#2E3137] font-normal text-start border border-[#F1F1F4]">
                    Email
                  </th>
                  <th className="px-6 py-5 text-[#2E3137] font-normal text-start border border-[#F1F1F4]">
                    Produtos
                  </th>
                  <th className="px-6 py-5 text-[#2E3137] font-normal text-start border border-[#F1F1F4]">
                    Link
                  </th>
                </tr>
              </thead>

              <tbody>
                {currentCarts.map((cart) => (
                  <tr
                    key={cart.id}
                    className="grid grid-cols-[1fr_1fr_1fr_2fr_2fr_1fr] hover:bg-gray-50"
                  >
                    <td className="px-6 py-4 text-[#676A71] border border-[#F1F1F4] text-sm">
                      {cart.date}
                    </td>
                    <td className="px-6 py-4 text-[#676A71] border border-[#F1F1F4] text-sm">
                      {cart.user?.name ?? 'Anônimo'}
                    </td>
                    <td className="px-6 py-4 text-[#676A71] border border-[#F1F1F4] text-sm">
                      {cart.user?.cellphone ?? '---'}
                    </td>
                    <td className="px-6 py-4 text-[#676A71] border border-[#F1F1F4] text-sm">
                      {cart.user?.email ?? '---'}
                    </td>
                   <td className="px-6 py-4 text-[#676A71] border border-[#F1F1F4] text-sm">
                      {cart.photo_count > 0 && `${cart.photo_count} ${cart.photo_count === 1 ? 'foto' : 'fotos'}`}
                      {cart.photo_count > 0 && cart.album_count > 0 && ', '}
                      {cart.album_count > 0 && `${cart.album_count} ${cart.album_count === 1 ? 'álbum' : 'álbuns'}`}
                    </td>

                    <td className="px-6 py-4 text-[#676A71] border border-[#F1F1F4] text-sm">
                      <a 
                        href={cart.link} 
                        className="text-[#2686EA] hover:underline"
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Ver produto
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-4 mb-4 px-6 flex items-center justify-between">
            <p className="text-sm text-[#69696b]">
              Exibindo página {currentPage} de {totalPages} •{" "}
              {activeCarts.length} carrinhos ativos
            </p>
            <div className="flex gap-1.5">
              <button
                onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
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
      </main>
    </>
  );
}

export default ActiveCarts;