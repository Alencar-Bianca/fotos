/* eslint-disable no-unused-vars */
import { useEffect, useState } from "react";
import AlbumCoverPhotographer from "../../../components/AlbumCoverPhotographer/AlbumCoverPhotographer";
import Search from "../../../components/Inputs/Search/Search";
import Select from "../../../components/Inputs/Select/Select";
import MenuNavigation from "../../../components/MenuNavigation/MenuNavigation";

import { FiChevronRight, FiChevronLeft } from "react-icons/fi";
import { IoLocationOutline } from "react-icons/io5";
import { CiCalendar } from "react-icons/ci";
import { useParams } from "react-router-dom";
import { fetchDados, postDados } from "../../../utils/service/http";
import { useNavigate } from "react-router-dom";

function ProfileEvents() {
  const [selectCity, setSelectCity] = useState("");
  const [selectDate, setSelectDate] = useState("");
  const [selectCategory, setSelectCategory] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [cities, setCities] = useState([]);
  const [filteredEvents, setFilteredEvents] = useState([]);
  const [events, setEvents] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const eventsPerPage = 4;
  const [isLoading, setIsLoading] = useState(true);

  const { id } = useParams();
  const baseURL = import.meta.env.VITE_BASE_URL;

  const photographerId = localStorage.getItem("photographerId");
  const navigate = useNavigate();

  const sendInvite = async (eventId) => {
    try {
      await postDados("/event/event-send-request", {
        event_id: eventId,
      });
      alert("Solicitação enviada com sucesso!");
    } catch (error) {
      
      alert(error.response.data.error || "Erro ao enviar a solicitação");
    }
  };

  const fetchEventsByFilters = async () => {
    try {
      setIsLoading(true);
      const res = await fetchDados(`/event/events-photographer/${id}`);
      const eventos = res.events || [];
      setEvents(eventos);
      setFilteredEvents(eventos);
      setCurrentPage(1);
    } catch (error) {
      console.error("Erro ao buscar eventos:", error);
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
          value: city.id,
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
    let result = [...events];

    if (selectCity) {
      const selectedCity = cities.find((c) => c.value === selectCity);
      if (selectedCity) {
        const [cityName] = selectedCity.label.split(" - ");
        result = result.filter((event) => event.city === cityName);
      }
    }

    if (selectDate) {
      result = result.filter((event) => {
        const [ano, mes] = event.date.split("-");
        return `${mes}/${ano}` === selectDate;
      });
    }

    if (selectCategory) {
      result = result.filter((event) => event.category === selectCategory);
    }

    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      result = result.filter((event) =>
        event.title.toLowerCase().includes(term)
      );
    }

    setFilteredEvents(result);
    setCurrentPage(1);
  }, [selectCity, selectDate, selectCategory, searchTerm, cities, events]);

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      fetchEventsByFilters();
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
          onChange={setSearchTerm}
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
            { value: "01/2025", label: "Jan 2025" },
            { value: "02/2025", label: "Fev 2025" },
            { value: "03/2025", label: "Mar 2025" },
            { value: "04/2025", label: "Abr 2025" },
            { value: "05/2025", label: "Mai 2025" },
            { value: "06/2025", label: "Jun 2025" },
          ]}
          value={selectDate}
          placeholder="Data"
          onChange={setSelectDate}
        />
      </div>

      <div className="py-2 px-6 flex justify-end">
        <a
          href="/meus-eventos/informacoes"
          className="bg-[#2686EA] text-white px-4 py-2.5 rounded-sm transition duration-300 hover:bg-[#0C60B8] cursor-pointer"
        >
          Criar novo evento
        </a>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-[30px] px-6">
        {isLoading ? (
          Array.from({ length: eventsPerPage }).map((_, index) => (
            <div
              key={index}
              className="border border-[#ECECED] rounded-xl w-full animate-pulse mb-6"
            >
              <div className="h-[180px] bg-gray-300 rounded-t-xl" />
              <div className="p-4 space-y-3">
                <div className="w-1/2 h-4 bg-gray-300 rounded" />
                <div className="w-3/4 h-6 bg-gray-300 rounded" />
                <div className="w-full h-4 bg-gray-300 rounded" />
                <div className="w-2/3 h-4 bg-gray-300 rounded" />
                <div className="w-full h-10 bg-gray-300 rounded mt-4" />
              </div>
            </div>
          ))
        ) : currentEvents.length === 0 ? (
          <div className="col-span-full text-center text-gray-500 text-lg pt-10 pb-32">
            Nenhum evento encontrado.
          </div>
        ) : (
          currentEvents.map((event) => (
            <div
              className="rounded-xl w-full border border-[#F1F1F4]"
              key={event.id}
            >
              <img
                src={`${baseURL}/docs/images/events/cover/${event.cover}`}
                alt="Imagem de evento"
                className="h-[180px] object-cover w-full rounded-t-xl"
              />
              <div className="flex flex-col justify-between px-4 pt-4 pb-6 min-h-[280px]">
                <div className="flex flex-col flex-grow">
                  <p
                    className={`py-1.5 px-4 rounded-sm w-max font-semibold text-sm ${
                      event.status === "open"
                        ? "text-[#15803D] bg-[#DCFCE7]"
                        : event.status === "full"
                        ? "text-[#BF1C1CF1] bg-[#FEE2E2]"
                        : "text-gray-500 bg-gray-100"
                    }`}
                  >
                    {event.status === "open"
                      ? "Vagas abertas"
                      : event.status === "full"
                      ? "Vagas esgotadas"
                      : "Indisponível"}
                  </p>

                  <p className="text-[#2E3137] py-4 text-xl font-semibold">
                    {event.title}
                  </p>

                  <div className="flex items-center gap-1.5 mb-3">
                    <IoLocationOutline className="text-[#808288]" />
                    <p className="text-[#808288] text-sm">{`${event.city} - ${event.state}`}</p>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <CiCalendar className="text-[#808288]" />
                    <p className="text-[#808288] text-sm">
                      {new Date(event.date).toLocaleDateString("pt-BR")} -{" "}
                      {event.initial_time} às {event.final_time}
                    </p>
                  </div>

                  <div className="flex-grow" />
                </div>

            {event.photographer_id == photographerId ? (
              <button
                onClick={() => navigate(`/meus-eventos/informacoes/${event.id}`)}
                className="border rounded-md w-full py-2.5 font-semibold uppercase cursor-pointer text-white bg-[#2686EA] hover:bg-[#0C60B8] transition duration-300"
              >
                Editar evento
              </button>
              ) : (
                <button
                  className={`border rounded-md w-full py-2.5 font-semibold uppercase cursor-pointer transition duration-300 ${
                    event.status === "open"
                      ? "text-[#2686EA] border-[#2686EA] hover:bg-[#2685ea3b]"
                      : "text-gray-400 border-gray-300 cursor-not-allowed bg-gray-100"
                  }`}
                  onClick={() => event.status === "open" && sendInvite(event.event.id)}
                  disabled={event.status !== "open"}
                >
                  {event.status === "open"
                    ? "Participar"
                    : event.status === "full"
                    ? "Vagas esgotadas"
                    : "Indisponível"}
                </button>
              )}

              </div>
            </div>
          ))
        )}
      </div>

      {filteredEvents.length > 0 && !isLoading && (
        <div className="my-12 flex items-center justify-between px-6">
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

export default ProfileEvents;
