import { useState, useEffect } from "react";
import userDefault from "../../assets/userDefault.png";
import { fetchDados } from "../../utils/service/http";

function AlbumCoverPhotographerUser({ userId }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(false);
  const baseURL = import.meta.env.VITE_BASE_URL;

  useEffect(() => {
    const fetchImages = async () => {
      setLoading(true);
      try {
        if (!userId) {
          setLoading(false);
          return;
        }

        const response = await fetchDados(`/user/me`);
        if (response.user) {
          setUser(response.user);
        }
      } catch (error) {
        console.error("Erro ao buscar imagens:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchImages();
  }, [userId]);

  if (loading) {
    return (
      <div className="container mx-auto px-6 mt-[138px]">
        <div className="relative rounded-md border border-[#F1F1F4] animate-pulse">
          <div className="p-3 sm:p-6 flex md:items-center flex-col sm:flex-row gap-4">
            <div className="rounded-full bg-gray-300 w-20 h-20 sm:w-28 sm:h-28 border border-white" />

            <div className="flex items-center justify-between w-full">
              <div className="space-y-2 flex-1">
                <div className="h-6 w-40 bg-gray-300 rounded" />
                <div className="h-4 w-32 bg-gray-300 rounded" />
              </div>

              <div className="items-center gap-2 md:gap-6 hidden sm:flex">
                <div className="text-center space-y-2">
                  <div className="h-4 w-12 bg-gray-300 rounded" />
                  <div className="h-3 w-16 bg-gray-300 rounded" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="container mx-auto px-6 mt-[138px] text-center text-gray-500">
        Usuário não encontrado.
      </div>
    );
  }

  return (
    <div className="container mx-auto px-6 mt-[138px]">
      <div className="relative rounded-md border border-[#F1F1F4]">
        <div className="p-3 sm:p-6 flex md:items-center flex-col sm:flex-row gap-4">
          <img
            src={
              user.perfile_picture
                ? `${baseURL}/docs/images/user/perfil/${user.perfile_picture}`
                : userDefault
            }
            alt="Imagem de perfil"
            className="rounded-full border border-white w-20 h-20 sm:w-28 sm:h-28 object-cover"
          />

          <div className="flex items-center justify-between w-full">
            <div>
              <p className="text-lg sm:text-xl md:text-2xl font-medium text-[#2E3137] sm:mb-1.5">
                {user.name} {user.surname}
              </p>
              <p className="text-[#A8A9AE]">{user.email}</p>
            </div>

            <div className="items-center gap-2 md:gap-6 hidden sm:flex">
              <div className="text-center">
                <p className="text-base md:text-xl text-[#3B3F47] font-medium md:mb-1.5">
                  {user.following_photographers_count || 0}
                </p>
                <p className="text-[#A8A9AE] text-sm">Seguindo</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AlbumCoverPhotographerUser;