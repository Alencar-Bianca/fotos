import { useEffect, useState } from "react";
import AlbumCoverPhotographer from "../../../components/AlbumCoverPhotographer/AlbumCoverPhotographer";
import Search from "../../../components/Inputs/Search/Search";
import Select from "../../../components/Inputs/Select/Select";
import MenuNavigation from "../../../components/MenuNavigation/MenuNavigation";
import { FiChevronRight, FiChevronLeft } from "react-icons/fi";
import { IoLocationOutline } from "react-icons/io5";
import { CiCalendar } from "react-icons/ci";
import { fetchDados } from "../../../utils/service/http";
import { useNavigate, useParams } from "react-router-dom";

function ProfileAlbum() {
  const [selectCity, setSelectCity] = useState("");
  const [selectDate, setSelectDate] = useState("");
  const [selectCategory, setSelectCategory] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [cities, setCities] = useState([]);
  const [filteredEvents, setFilteredEvents] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const eventsPerPage = 4;
  const [albums, setAlbums] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();

  const { id } = useParams();
  const baseURL = import.meta.env.VITE_BASE_URL;

  const fetchAlbumsByFilters = async () => {
    try {
      setIsLoading(true);
      const res = await fetchDados(
        `/album/public/get-albums/photographer/${id}`
      );

      setAlbums(res);
      setFilteredEvents(res);
      setCurrentPage(1);
    } catch (error) {
      console.error("Erro ao buscar álbuns:", error);

      if (error.success) {
        alert("Esse álbum não está disponível.");
        navigate("/buscar-foto");
        return;
      }
    } finally {
      setIsLoading(false);
    }
  };
  useEffect(() => {
    const fetchCities = async () => {
      try {
        const response = await fetch(
          "https://servicodados.ibge.gov.br/api/v1/localidades/municipios?orderBy=nome"
        );
        const data = await response.json();
        const formattedCities = data.map((city) => ({
          value: city.nome,
          label: `${city.nome} - ${
            city?.microrregiao?.mesorregiao?.UF?.sigla || "?"
          }`,
        }));
        formattedCities.unshift({ value: "", label: "Todas as cidades" });
        setCities(formattedCities);
      } catch (error) {
        console.error("Erro ao buscar cidades:", error);
        setCities([{ value: "", label: "Todas as cidades" }]);
      }
    };

    fetchCities();
  }, []);

  useEffect(() => {
    let result = [...albums];

    if (selectCity) {
      result = result.filter((album) =>
        album.city.toLowerCase().includes(selectCity.toLowerCase())
      );
    }

    if (selectDate) {
      result = result.filter((album) => album.date_local?.includes(selectDate));
    }

    if (selectCategory) {
      result = result.filter((album) => album.category === selectCategory);
    }

    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      result = result.filter(
        (album) =>
          album.title.toLowerCase().includes(term) ||
          album.photographer?.user?.name.toLowerCase().includes(term)
      );
    }

    setFilteredEvents(result);
    setCurrentPage(1);
  }, [selectCity, selectDate, selectCategory, searchTerm, albums]);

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

  return (
    <main className="container mx-auto">
      <AlbumCoverPhotographer userId={id} />
      <MenuNavigation />

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4 md:gap-[30px] px-6 mt-12 mb-6">
        <Search
          value={searchTerm}
          onChange={(value) => setSearchTerm(value)}
          placeholder="Buscar por..."
        />

        <Select
          options={[
            { value: 1, label: "Futebol" },
            { value: 2, label: "Futsal" },
            { value: 3, label: "Society (7×7)" },
            { value: 4, label: "Vôlei (Quadra)" },
            { value: 5, label: "Vôlei de Praia" },
            { value: 6, label: "Basquete" },
            { value: 7, label: "Basquete 3×3" },
            { value: 8, label: "Handebol" },
            { value: 9, label: "Rugby" },

            // Raquete
            { value: 10, label: "Beach Tennis" },
            { value: 11, label: "Futevôlei" },
            { value: 12, label: "Pádel" },
            { value: 13, label: "Tênis" },
            { value: 14, label: "Tênis de Mesa" },
            { value: 15, label: "Badminton" },
            { value: 16, label: "Golfe" },

            // Corrida / bike
            { value: 20, label: "Corrida de Rua" },
            { value: 21, label: "Trail Run" },
            { value: 22, label: "Meia/Maratona" },
            { value: 23, label: "Ciclismo de Estrada" },
            { value: 24, label: "Mountain Bike" },
            { value: 25, label: "BMX" },
            { value: 26, label: "Downhill MTB" },

            // Aquáticos
            { value: 30, label: "Natação (Piscina)" },
            { value: 31, label: "Águas Abertas" },
            { value: 32, label: "Triathlon / Duathlon" },
            { value: 33, label: "Surf" },
            { value: 34, label: "Bodyboard" },
            { value: 35, label: "Longboard" },
            { value: 36, label: "Kitesurf" },
            { value: 37, label: "Windsurf" },
            { value: 38, label: "SUP / Canoa Havaiana" },

            // Lutas
            { value: 40, label: "Artes Marciais (geral)" },
            { value: 41, label: "Jiu-jítsu" },
            { value: 42, label: "Judô" },
            { value: 43, label: "Muay Thai" },
            { value: 44, label: "Boxe" },
            { value: 45, label: "Karatê" },
            { value: 46, label: "Taekwondo" },

            // Fitness & especiais
            { value: 50, label: "CrossFit" },
            { value: 51, label: "Treinos" },
            { value: 52, label: "Ginástica Artística" },
            { value: 53, label: "Ginástica Rítmica" },
            { value: 54, label: "Hipismo" },
            { value: 55, label: "Altinha" },

            // Moto & auto
            { value: 60, label: "Motociclismo" },
            { value: 61, label: "Motocross" },
            { value: 62, label: "Enduro" },
            { value: 63, label: "Rally" },
            { value: 64, label: "Track Day" },
            { value: 65, label: "Drift" },
            { value: 66, label: "Grau (Motos)" },
            { value: 67, label: "Automobilismo" },

            // Eventos & cultura
            { value: 70, label: "Eventos (Geral)" },
            { value: 71, label: "Festas" },
            { value: 72, label: "Festas Infantis" },
            { value: 73, label: "Casamentos" },
            { value: 74, label: "Pré/Pós Wedding" },
            { value: 75, label: "Formaturas" },
            { value: 76, label: "Debutante (15 anos)" },
            { value: 77, label: "Corporativo" },
            { value: 78, label: "Shows & Festivais" },
            { value: 79, label: "Teatro e Musicais" },
            { value: 80, label: "Feiras & Congressos" },

            // Ensaios
            { value: 90, label: "Retrato / Headshot" },
            { value: 91, label: "Ensaio Feminino" },
            { value: 92, label: "Ensaio Masculino" },
            { value: 93, label: "Família" },
            { value: 94, label: "Gestante" },
            { value: 95, label: "Newborn" },
            { value: 96, label: "Infantil" },
            { value: 97, label: "Casal" },
            { value: 98, label: "Editorial / Moda" },
          ]}
          value={selectCategory}
          placeholder="Categoria"
          onChange={setSelectCategory}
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

      <div className="py-2 px-6 flex justify-end">
        <a
          href="/criar-album/informacoes"
          className="bg-[#2686EA] text-white px-4 py-2.5 rounded-sm transition duration-300 hover:bg-[#0C60B8] cursor-pointer"
        >
          Criar novo álbum
        </a>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-[30px] px-6">
        {isLoading ? (
          Array.from({ length: eventsPerPage }).map((_, index) => (
            <div
              key={index}
              className="h-[330px] w-full bg-gray-300 animate-pulse rounded-xl mb-6"
            />
          ))
        ) : currentEvents.length === 0 ? (
          <div className="col-span-full text-center text-gray-500 text-lg pt-10 pb-32">
            Nenhum álbum encontrado.
          </div>
        ) : (
          currentEvents.map((album) => (
            <a
              key={album.id}
              href={`/album/${album.id}`}
              className="rounded-xl h-[330px] w-full bg-cover bg-center relative transition-all duration-700"
              style={{
                backgroundImage: `url(${baseURL}/docs/images/albums/cover/${album.cover})`,
              }}
            >
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent rounded-xl">
                <div className="pt-3.5 pb-6 px-6 h-full">
                  <div className="flex flex-col justify-between h-full">
                    <p className="bg-[#fff] rounded-sm py-1.5 px-2 w-max text-[#2E3137] text-sm font-semibold">
                      {album.photographer?.user?.name}
                    </p>

                    <div>
                      <p className="text-2xl text-white font-semibold break-words">
                        {album.title}
                      </p>

                      <div className="pt-6">
                        <div className="flex items-center gap-1.5 mb-3">
                          <IoLocationOutline className="text-white" />
                          <p className="text-white text-sm">{album.city}</p>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <CiCalendar className="text-white" />
                          <p className="text-white text-sm">
                            {new Date(album.date_local).toLocaleDateString(
                              "pt-BR"
                            )}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </a>
          ))
        )}
      </div>

      {filteredEvents.length > 0 && !isLoading && (
        <div className="my-12 flex items-center justify-between px-6">
          <p className="text-sm text-[#69696b]">
            Exibindo página {currentPage} de {totalPages} •{" "}
            {filteredEvents.length} álbuns ao todo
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

export default ProfileAlbum;
