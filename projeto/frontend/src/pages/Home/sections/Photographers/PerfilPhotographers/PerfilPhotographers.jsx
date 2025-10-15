import { useState, useEffect } from "react";
import { fetchDados } from "../../../../../utils/service/http";
import { Link } from "react-router-dom";

function PerfilPhotographers() {
  const [photographers, setPhotographers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const baseURL = import.meta.env.VITE_BASE_URL;

  useEffect(() => {
    const fetchPhotos = async () => {
      try {
        setIsLoading(true);
        const response = await fetchDados("/photographer/all");

        if (response.success) {
          setPhotographers(response.photographers);
        } else {
          console.error("Erro ao buscar fotógrafos:", response.message);
        }
      } catch (error) {
        console.error("Erro na requisição:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchPhotos();
  }, []);

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-7">
      {isLoading &&
        Array.from({ length: 4 }).map((_, index) => (
          <div
            key={index}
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
            </div>
          </div>
        ))}

      {!isLoading && photographers.length === 0 && (
        <div className="col-span-full text-center text-gray-500 text-lg py-10">
          Nenhum perfil de fotógrafo encontrado.
        </div>
      )}

      {!isLoading &&
        photographers.map((photographer) => (
          <Link
            to={`albuns/${photographer.id}`}
            key={photographer.id}
            className="border border-[#ECECED] rounded-lg w-full transition duration-300 group overflow-hidden"
          >
            <div className="relative">
              <img
                src={`${baseURL}/docs/images/cover/${photographer.cover}`}
                alt={`Imagem de capa de ${photographer.user.name}`}
                className="h-32 object-cover rounded-t-lg w-full"
              />
            </div>

            <div className="flex items-center justify-between">
              <div className="px-3 py-4 flex items-center gap-4">
                <img
                  src={`${baseURL}/docs/images/user/perfil/${photographer.user.perfile_picture}`}
                  alt={`Foto de perfil de ${photographer.user.name}`}
                  className="rounded-full w-14 h-14 object-cover border-2 border-[#C4C5C8]"
                />
                <div>
                  <p className="text-[#2E3137] text-lg">
                    {photographer.user.name}
                  </p>
                  <p className="text-[#A8A9AE] text-sm">
                    {photographer.city}, {photographer.state}
                  </p>
                </div>
              </div>
            </div>
          </Link>
        ))}
    </div>
  );
}

export default PerfilPhotographers;
