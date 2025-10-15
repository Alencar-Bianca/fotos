/* eslint-disable no-unused-vars */
import { useEffect, useState } from "react";
import { FiChevronRight, FiChevronLeft } from "react-icons/fi";

import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useNavigate, useParams } from "react-router-dom";
import EditMenuNavigationEvents from "../EditMenuNavigationEvents/EditMenuNavigationEvents";
import useEventAccessGuard from "../../../../utils/useEventAccessGuard";
import { fetchDados, postDados } from "../../../../utils/service/http";

function EditPendente() {
  const [requests, setRequests] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const requestsPerPage = 5;
  const { id } = useParams(); 
  const navigate = useNavigate();
  const photographerId = localStorage.getItem("photographerId");
  const { isOwner, isGuest, loading } = useEventAccessGuard(id);

  const indexOfLastRequest = currentPage * requestsPerPage;
  const indexOfFirstRequest = indexOfLastRequest - requestsPerPage;
  const currentRequests = requests.slice(indexOfFirstRequest, indexOfLastRequest);
  const totalPages = Math.ceil(requests.length / requestsPerPage);

  const handleAccept = async (requestId) => {
    try {
      const resp = await postDados(`/event/photographer/requests/accept/${requestId}`)
      if(resp.success) {
          toast.success("Convidado aceito com sucesso!");
      }
      setRequests(requests.filter((r) => r.id !== requestId));
      if (currentPage > 1 && currentRequests.length === 1) {
        setCurrentPage(currentPage - 1);
      }
    } catch (error) {
      toast.error(error.response.data.message);
      
    }
  };

  const handleReject = async (requestId) => {
    try {
      const resp =  await postDados(`/event/photographer/requests/reject/${requestId}`)
      if(resp.success) {
          toast.success("Convidado recusado com sucesso!");
      }
      setRequests(requests.filter((r) => r.id !== requestId));
      if (currentPage > 1 && currentRequests.length === 1) {
        setCurrentPage(currentPage - 1);
      }
    } catch (error) {
      toast.error(error.response.data.message);
    }
  };

  const handleFinalizeEvent = async () => {
    if (!id) return;

    try {
    toast.success("Evento finalizado com sucesso!");

    setTimeout(() => {
      navigate(`/eventos/${photographerId}`);
    }, 2000); 

    } catch (error) {
      toast.error("Erro ao finalizar evento.");
      console.error("Erro ao finalizar evento:", error);
    }
  };

  useEffect(() => {
    const getRequests = async () => {
      try {
        const response = await fetchDados(`/event/photographer/requests/pending/${photographerId}/${id}`);
        setRequests(response.requests || []);  
        console.log("Solicitações pendentes:", response.requests);
        
      } catch (error) {
        console.error("Erro ao buscar solicitações pendentes:", error);
      }
    };
    getRequests();
  }, [id]);

  if (loading) return null;

  if (!isOwner) {
    return (
      <main className="container mx-auto px-6 mt-[138px] mb-16">
         <div className="mb-8">
          <p className="text-xl md:text-2xl text-[#2E3137] font-medium">
            Detalhes do evento
          </p>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_3fr] gap-[30px]">
          <EditMenuNavigationEvents />
          <p className="text-center mt-10 text-red-600">
            Você não tem permissão para acessar esta página.
          </p>
        </div>
      </main>
    
    );
  }

  return (
    <main className="mt-[138px] mb-8 container mx-auto px-6">
      <p className="text-xl md:text-2xl text-[#2E3137] font-medium mb-8">
        Solicitações Pendentes
      </p>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_3fr] gap-[30px]">
        <EditMenuNavigationEvents />
        <div>
          <div className="overflow-x-auto border border-[#ECECED] rounded-md shadow-md">
            <table className="w-full min-w-[320px]">
              <thead className="border-b border-[#ECECED] bg-[#F9FAFB]">
                <tr className="grid grid-cols-[2fr_1fr] gap-4">
                  <th className="text-start text-[#2E3137] font-medium py-4 px-6">
                    Nome do usuário
                  </th>
                 
                  <th className="text-center text-[#2E3137] font-medium py-4 px-6">
                    Evento
                  </th>
                  <th className="text-center text-[#2E3137] font-medium py-4 px-6">
                    Ações
                  </th>
                </tr>
              </thead>
              <tbody>
                {currentRequests.length > 0 ? (
                  currentRequests.map((request) => {
                    const fullName =
                      request.photographer?.user?.name + " " + request.photographer?.user?.surname;

                    return (
                      <tr
                        key={request.id}
                        className="border-b border-[#ECECED] hover:bg-[#F1F5F9] transition grid grid-cols-[2fr_1fr] gap-4"
                      >
                        <td className="py-4 px-6 text-[#676A71]">{fullName}</td>
                        <td className="py-4 px-6 text-[#676A71]">{ request.event?.title }</td>
                        <td className="py-4 px-6 flex justify-center gap-3">
                          <button
                            onClick={() => handleAccept(request.id)}
                            className="bg-green-600 text-white px-4 py-1 rounded-md hover:bg-green-700 transition cursor-pointer"
                          >
                            Aceitar
                          </button>
                          <button
                            onClick={() => handleReject(request.id)}
                            className="bg-red-600 text-white px-4 py-1 rounded-md hover:bg-red-700 transition cursor-pointer"
                          >
                            Recusar
                          </button>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan={2} className="py-8 text-center text-gray-400 italic">
                      Nenhuma solicitação pendente
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
            <div className="flex justify-end cursor-pointer mb-4 px-6" >
              <button
                onClick={handleFinalizeEvent}
                className="mt-4 px-6 py-2.5 rounded-md font-medium transition bg-[#2686EA] text-white hover:bg-[#1671d4] cursor-pointer"
              >
                Criar Evento
              </button>
            </div>

          </div>

          <div className="mt-6 flex items-center justify-between">
            <p className="text-sm text-[#69696b]">
              Exibindo página {currentPage} de {totalPages} • {requests.length} solicitações ao todo
            </p>
            <div className="flex gap-1.5">
              <button
                onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                disabled={currentPage === 1}
                className="cursor-pointer p-3 rounded-md bg-[#ECECED] transition duration-300 hover:bg-[#FFD60A] disabled:opacity-50"
                aria-label="Página anterior"
              >
                <FiChevronLeft />
              </button>
              <button
                onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
                disabled={currentPage === totalPages}
                className="cursor-pointer p-3 rounded-md bg-[#ECECED] transition duration-300 hover:bg-[#FFD60A] disabled:opacity-50"
                aria-label="Próxima página"
              >
                <FiChevronRight />
              </button>
            </div>
          </div>
        </div>
      </div>
      <ToastContainer position="top-right" autoClose={3000} hideProgressBar />
    </main>
  );
}

export default EditPendente;
