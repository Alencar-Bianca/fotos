/* eslint-disable no-unused-vars */
import { useState, useEffect, useCallback } from "react";
import Search from "../../components/Inputs/Search/Search";
import perfil from "../../assets/fotoRecent1.png";
import capa from "../../assets/fotoRecent1.png";
import { Link } from "react-router-dom";
import { FiChevronLeft, FiChevronRight } from "react-icons/fi";
import { fetchDados } from "../../utils/service/http";

function PhotographerPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [photographers, setPhotographers] = useState([]);
  const [error, setError] = useState(null);
  const baseURL = import.meta.env.VITE_BASE_URL;
  const postsPerPage = 12;

 
  function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
      const later = () => {
        clearTimeout(timeout);
        func(...args);
      };
      clearTimeout(timeout);
      timeout = setTimeout(later, wait);
    };
  }

  const fetchPhotographers = useCallback(async (search = "") => {
    try {
      setIsLoading(true);
      setError(null);
      
      const rota = search 
        ? `photographer/all?search=${encodeURIComponent(search)}`
        : 'photographer/all';
      
      const response = await fetchDados(rota);
      
      if (response.success) {
        setPhotographers(response.photographers || []);
      } else {
        setError(response.message || "Erro ao carregar fotógrafos");
      }
    } catch (err) {
      setError("Erro ao conectar com o servidor");
      console.error("Erro ao buscar fotógrafos:", err);
      setPhotographers([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Função de busca com debounce
  const debouncedSearch = useCallback(
    debounce((term) => {
      setCurrentPage(1);
      fetchPhotographers(term);
    }, 500),
    [fetchPhotographers]
  );

 
  useEffect(() => {
    fetchPhotographers();
  }, [fetchPhotographers]);

 
  useEffect(() => {
    if (searchTerm !== "") {
      debouncedSearch(searchTerm);
    } else {
      setCurrentPage(1);
      fetchPhotographers();
    }
  }, [searchTerm, debouncedSearch, fetchPhotographers]);

  const filteredPhotographers = photographers.filter((p) =>
    p.user?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.city?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.state?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalPages = Math.ceil(filteredPhotographers.length / postsPerPage);
  const currentPhotographers = filteredPhotographers.slice(
    (currentPage - 1) * postsPerPage,
    currentPage * postsPerPage
  );

  return (
    <main className="container mx-auto px-6 mt-[120px] md:mt-[170px] mb-20">
      <h1 className="text-[#2E3137] text-2xl md:text-[32px] font-semibold mb-6">
        Fotógrafos
      </h1>

      <div className="mb-10 md:mb-20 w-full max-w-xl">
        <Search
          value={searchTerm}
          onChange={(value) => setSearchTerm(value)}
          placeholder="Buscar por nome do fotógrafo..."
        />
      </div>

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-6">
          <p>{error}</p>
          <button 
            onClick={() => fetchPhotographers(searchTerm)}
            className="mt-2 text-sm underline hover:no-underline"
          >
            Tentar novamente
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-7">
        {isLoading
          ? Array.from({ length: 12 }).map((_, i) => (
              <div
                key={i}
                className="border border-[#ECECED] rounded-lg w-full animate-pulse overflow-hidden"
              >
                <div className="h-32 bg-gray-300 w-full" />
                <div className="flex items-center justify-between px-3 py-4">
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 bg-gray-300 rounded-full" />
                    <div className="flex flex-col gap-2">
                      <div className="w-32 h-4 bg-gray-300 rounded" />
                      <div className="w-20 h-3 bg-gray-300 rounded" />
                    </div>
                  </div>
                  <div className="w-10 h-4 bg-gray-300 rounded" />
                </div>
              </div>
            ))
          : currentPhotographers.length === 0 ? (
              <div className="col-span-full text-center text-gray-500 text-lg py-10">
                {searchTerm 
                  ? `Nenhum fotógrafo encontrado para "${searchTerm}"`
                  : "Nenhum fotógrafo encontrado."
                }
              </div>
            ) : (
              currentPhotographers.map((photographer) => (
                <Link
                  to={`/albuns/${photographer.id}`}
                  key={photographer.id}
                  className="border border-[#ECECED] rounded-lg w-full transition duration-300 group overflow-hidden hover:shadow-lg"
                >
                  <div className="relative">
                    <img
                      src={`${baseURL}/docs/images/cover/${photographer.cover}`}
                      alt={`Imagem de capa de ${photographer.user?.name}`}
                      className="h-32 object-cover rounded-t-lg w-full"
                      onError={(e) => {
                        e.target.src = capa;
                      }}
                    />
                    <div className="absolute bottom-2 right-2 bg-[#00000099] text-[#FFD60A] text-sm px-3 py-1.5 rounded-md opacity-0 group-hover:opacity-100 transition duration-300">
                      Saiba mais
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="px-3 py-4 flex items-center gap-4">
                      <img
                        src={`${baseURL}/docs/images/user/perfil/${photographer.user.perfile_picture}`}
                        alt={`Foto de perfil de ${photographer.user?.name}`}
                        className="rounded-full w-14 h-14 object-cover border-2 border-[#C4C5C8]"
                        onError={(e) => {
                          e.target.src = perfil;
                        }}
                      />
                      <div>
                        <p className="text-[#2E3137] text-lg font-medium">
                          {photographer.user?.name || "Nome não disponível"}
                        </p>
                        <p className="text-[#A8A9AE] text-sm">
                          {photographer.city && photographer.state 
                            ? `${photographer.city}, ${photographer.state}`
                            : "Localização não disponível"
                          }
                        </p>
                      </div>
                    </div>
                  </div>
                </Link>
              ))
            )}
      </div>

      {!isLoading && filteredPhotographers.length > postsPerPage && (
        <div className="mt-10 flex items-center justify-between">
          <p className="text-sm text-[#69696b]">
            Página {currentPage} de {totalPages} •{" "}
            {filteredPhotographers.length} fotógrafo{filteredPhotographers.length !== 1 ? 's' : ''} no total
          </p>
          <div className="flex gap-1.5">
            <button
              onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
              disabled={currentPage === 1}
              className="cursor-pointer p-3 rounded-md bg-[#ECECED] transition duration-300 hover:bg-[#FFD60A] disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <FiChevronLeft />
            </button>
            <button
              onClick={() =>
                setCurrentPage((prev) => Math.min(prev + 1, totalPages))
              }
              disabled={currentPage === totalPages}
              className="cursor-pointer p-3 rounded-md bg-[#ECECED] transition duration-300 hover:bg-[#FFD60A] disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <FiChevronRight />
            </button>
          </div>
        </div>
      )}
    </main>
  );
}

export default PhotographerPage;