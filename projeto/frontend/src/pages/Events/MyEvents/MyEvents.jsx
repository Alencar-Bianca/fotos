/* eslint-disable no-unused-vars */
import { useEffect, useState } from "react";
import Search from "../../../components/Inputs/Search/Search";
import Select from "../../../components/Inputs/Select/Select";

import { FiChevronRight, FiChevronLeft } from "react-icons/fi";
import { IoLocationOutline } from "react-icons/io5";
import { CiCalendar } from "react-icons/ci";
import MenuEvents from "../MenuEvents/MenuEvents";
import { fetchDados, postDados } from "../../../utils/service/http";
import { useNavigate } from "react-router-dom";

function MyEvents() {
  const [selectCity, setSelectCity] = useState("");
  const [selectDate, setSelectDate] = useState("");
  const [selectCategory, setSelectCategory] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [cities, setCities] = useState([]);
  const [filteredEvents, setFilteredEvents] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [events, setEvents] = useState([]);
  const eventsPerPage = 4;
  const id = localStorage.getItem("userId");
  const baseURL = import.meta.env.VITE_BASE_URL;
  const [isLoading, setIsLoading] = useState(true);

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
      const res = await fetchDados(`/event/photographer/my-events/${id}`);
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
      result = result.filter((event) => {
        return (
          event.event.city_id &&
          event.event.city_id.toString() === selectCity.toString()
        );
      });
    }

    if (selectDate) {
      result = result.filter((event) => {
        return event.event.date && event.event.date.includes(selectDate);
      });
    }

    if (selectCategory) {
      result = result.filter((event) => {
        return (
          event.event.album &&
          event.event.album.category_id &&
          event.event.album.category_id.toString() === selectCategory.toString()
        );
      });
    }

    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      result = result.filter((event) => {
        return (
          event.event.title && event.event.title.toLowerCase().includes(term)
        );
      });
    }

    setFilteredEvents(result);
    setCurrentPage(1);
  }, [selectCity, selectDate, selectCategory, searchTerm, events]);

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      fetchEventsByFilters();
    }, 500);
    return () => clearTimeout(delayDebounceFn);
  }, [searchTerm, selectCity, selectDate]);

  const categories = Array.from(
    new Map(
      events
        .filter(
          (event) =>
            event.event.album &&
            event.event.album.category_id &&
            event.event.album.category
        )
        .map((event) => [
          event.event.album.category_id,
          event.event.album.category,
        ])
    )
  ).map(([id, name]) => ({
    value: id,
    label: name,
  }));

  const indexOfLastEvent = currentPage * eventsPerPage;
  const indexOfFirstEvent = indexOfLastEvent - eventsPerPage;
  const currentEvents = filteredEvents.slice(
    indexOfFirstEvent,
    indexOfLastEvent
  );
  const totalPages = Math.ceil(filteredEvents.length / eventsPerPage);
  console.log("Filtered Events:", currentEvents);

  return (
    <main className="container mx-auto px-6 mt-[138px]">
      <MenuEvents />

      <div className="flex items-center justify-between">
        <h1 className="text-[#2E3137] text-2xl md:text-[32px] font-semibold mb-4 md:mb-8">
          Meus eventos
        </h1>
        <a
          href="/meus-eventos/informacoes"
          className="bg-[#2686EA] text-white px-4 py-2.5 rounded-sm transition duration-300 hover:bg-[#0C60B8] cursor-pointer"
        >
          Criar novo evento
        </a>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4 md:gap-[30px] my-12">
        <Search
          value={searchTerm}
          onChange={(value) => setSearchTerm(value)}
          placeholder="Buscar por..."
        />

        <Select
          options={[{ value: "", label: "Todas as categorias" }, ...categories]}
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

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-[30px]">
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
          <div className="col-span-full text-center text-gray-500 text-lg py-10">
            Nenhum evento encontrado.
          </div>
        ) : (
          currentEvents.map((event) => (
            <div
              key={event.id}
              className="rounded-xl w-full border border-[#F1F1F4]"
            >
              <div>
                <img
                  src={`${baseURL}/docs/images/events/cover/${event.event.cover}`}
                  alt="Imagem de evento"
                  className="h-[180px] object-cover w-full rounded-t-xl"
                />
              </div>
              <div className="flex flex-col justify-between px-4 pt-4 pb-6 min-h-[280px]">
                <div className="flex flex-col flex-grow">
                  <p
                    className={`py-1.5 px-4 rounded-sm w-max font-semibold text-sm ${
                      event.event.status === "open"
                        ? "text-[#15803D] bg-[#DCFCE7]"
                        : event.event.status === "full"
                        ? "text-[#BF1C1CF1] bg-[#FEE2E2]"
                        : "text-gray-500 bg-gray-100"
                    }`}
                  >
                    {event.event.status === "open"
                      ? "Vagas abertas"
                      : event.event.status === "full"
                      ? "Vagas esgotadas"
                      : "Indisponível"}
                  </p>

                  <p className="text-[#2E3137] py-4 text-xl font-semibold">
                    {event.event.title}
                  </p>
                  <div className="flex items-center gap-1.5 mb-3">
                    <IoLocationOutline className="text-[#808288]" />
                    <p className="text-[#808288] text-sm">
                      {event.event.city} - {event.event.state}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <CiCalendar className="text-[#808288]" />
                    <p className="text-[#808288] text-sm">
                      {new Date(event.event.date).toLocaleDateString("pt-BR")} -{" "}
                      {event.event.initial_time} às {event.event.final_time}
                    </p>
                  </div>
                  <div className="flex-grow" />
                </div>

              {event.event.photographer_id == photographerId ? (
                <button
                  onClick={() => navigate(`/meus-eventos/informacoes/${event.event.id}`)}
                  className="border rounded-md w-full py-2.5 font-semibold uppercase cursor-pointer text-white bg-[#2686EA] hover:bg-[#0C60B8] transition duration-300"
                >
                  Editar evento
                </button>
                ) : (
                  <button
                    className={`border rounded-md w-full py-2.5 font-semibold uppercase cursor-pointer transition duration-300 ${
                      event.event.status === "open"
                        ? "text-[#2686EA] border-[#2686EA] hover:bg-[#2685ea3b]"
                        : "text-gray-400 border-gray-300 cursor-not-allowed bg-gray-100"
                    }`}
                    onClick={() => event.event.status === "open" && sendInvite(event.event.id)}
                    disabled={event.event.status !== "open"}
                  >
                    {event.event.status === "open"
                      ? "Participar"
                      : event.event.status === "full"
                      ? "Vagas esgotadas"
                      : "Indisponível"}
                  </button>
                )}

              </div>
            </div>
          ))
        )}
      </div>

      {filteredEvents.length > 0 && (
        <div className="my-12 flex items-center justify-between">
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

export default MyEvents;
