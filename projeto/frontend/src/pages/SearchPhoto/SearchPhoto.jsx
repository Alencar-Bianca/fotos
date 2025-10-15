/* eslint-disable no-unused-vars */
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import Select from "../../components/Inputs/Select/Select";
import Search from "../../components/Inputs/Search/Search";
import { FiChevronRight, FiChevronLeft } from "react-icons/fi";
import { IoLocationOutline } from "react-icons/io5";
import { CiCalendar } from "react-icons/ci";
import { fetchDados } from "../../utils/service/http";

function SearchPhoto() {
  const [selectCity, setSelectCity] = useState("");
  const [selectDate, setSelectDate] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [cities, setCities] = useState([]);
  const [filteredEvents, setFilteredEvents] = useState([]);
  const [albums, setAlbums] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const eventsPerPage = 12;
  const [isLoading, setIsLoading] = useState(true);

  const baseURL = import.meta.env.VITE_BASE_URL;

  const fetchCities = async () => {
    try {
      const response = await fetch(
        "https://servicodados.ibge.gov.br/api/v1/localidades/municipios?orderBy=nome"
      );
      const data = await response.json();
      const formattedCities = data.map((city) => ({
        value: city.nome,
        label: `${city.nome} - ${city.microrregiao.mesorregiao.UF.sigla}`,
      }));
      formattedCities.unshift({ value: "", label: "Todas as cidades" });
      setCities(formattedCities);
    } catch (error) {
      console.error("Erro ao buscar cidades:", error);
      setCities([{ value: "", label: "Todas as cidades" }]);
    }
  };

  useEffect(() => {
    fetchCities();
  }, []);

  const fetchAlbumsByFilters = async () => {
    try {
      setIsLoading(true);

      const params = new URLSearchParams();
      if (searchTerm) params.append("q", searchTerm);
      if (selectCity) params.append("city", selectCity);
      if (selectDate) params.append("date", selectDate);

      const res = await fetchDados(`/album/search-album?${params.toString()}`);
      setAlbums(res);
      setFilteredEvents(res);
      setCurrentPage(1);
    } catch (error) {
      console.error("Erro ao buscar álbuns com filtros:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      fetchAlbumsByFilters();
    }, 500);

    return () => clearTimeout(delayDebounceFn);
  }, [searchTerm, selectCity, selectDate]);

  const indexOfLastEvent = currentPage * eventsPerPage;
  const indexOfFirstEvent = indexOfLastEvent - eventsPerPage;
  const currentEvents = filteredEvents.slice(
    indexOfFirstEvent,
    indexOfLastEvent
  );
  const totalPages = Math.ceil(filteredEvents.length / eventsPerPage);
  console.log('currentEvents', currentEvents);
  
  return (
    <main className="container mx-auto px-6 mt-[120px] md:mt-[170px] mb-[78px]">
      <h1 className="text-[#2E3137] text-2xl md:text-[32px] font-semibold mb-4 md:mb-8">
        Buscar fotos
      </h1>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3 xl:grid-cols-[690px_1fr_1fr] md:gap-[30px] mb-10 md:mb-20">
        <Search
          value={searchTerm}
          onChange={(value) => setSearchTerm(value)}
          placeholder="Buscar por título ou fotógrafo..."
        />

        <Select
          options={
            cities.length > 0
              ? cities
              : [{ value: "", label: "Carregando cidades..." }]
          }
          value={selectCity}
          placeholder="Cidade"
          onChange={setSelectCity}
          isLoading={cities.length === 0}
        />

        <Select
          options={[
            { value: "", label: "Todas as datas" },
            { value: "03/2024", label: "Março 2024" },
            { value: "04/2024", label: "Abril 2024" },
            { value: "05/2024", label: "Maio 2024" },
            { value: "06/2024", label: "Junho 2024" },
          ]}
          value={selectDate}
          placeholder="Data"
          onChange={setSelectDate}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-[30px]">
        {isLoading ? (
          Array.from({ length: eventsPerPage }).map((_, index) => (
            <div
              key={index}
              className="h-[330px] w-full bg-gray-300 animate-pulse rounded-xl"
            />
          ))
        ) : currentEvents.length === 0 ? (
          <div className="col-span-full text-center text-gray-500 text-lg py-10">
            Nenhum álbum encontrado.
          </div>
        ) : (
          currentEvents.map((album) => (
            <Link
              key={album.id}
              to={`/album/${album.id}`}
              state={{
                photographer: album.photographer?.name || "",
                title: album.title,
                location: album.location,
                date: album.date,
                image: album.image,
              }}
              className="rounded-xl h-[330px] w-full bg-cover bg-center relative transition-all duration-700"
              style={{
                backgroundImage: `url(${baseURL}/docs/images/albums/cover/${album.cover})`,
              }}
            >
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent rounded-xl">
                <div className="pt-3.5 pb-6 px-6 h-full">
                  <div className="flex flex-col justify-between h-full">
                    <p className="bg-[#00000066] rounded-sm py-1.5 px-2 w-max text-white text-sm font-semibold">
                      {album.photographer?.user?.name ||
                        "Fotógrafo desconhecido"}
                    </p>
                    <div>
                      <p className="text-2xl text-white font-semibold break-words">
                        {album.title}
                      </p>
                      <div className="pt-6">
                        <div className="flex items-center gap-1.5 mb-3">
                          <IoLocationOutline className="text-white" />
                          <p className="text-white text-sm">
                            {album.city} - {album.uf}
                          </p>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <CiCalendar className="text-white" />
                          <p className="text-white text-sm">
                            {new Date(album.date_local).toLocaleDateString(
                              "pt-BR"
                            )}{" "}
                            - {album.initial_time} às {album.final_time}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </Link>
          ))
        )}
      </div>

      {filteredEvents.length > 0 && (
        <div className="mt-8 md:mt-16 flex items-center justify-between">
          <p className="text-sm text-[#69696b]">
            Exibindo página {currentPage} de {totalPages} •{" "}
            {filteredEvents.length} eventos ao todo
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
      )}
    </main>
  );
}

export default SearchPhoto;
