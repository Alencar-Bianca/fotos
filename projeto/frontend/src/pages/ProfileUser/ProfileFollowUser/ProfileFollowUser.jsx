import { useState, useEffect } from "react";
import AlbumCoverPhotographerUser from "../../../components/AlbumCoverPhotographerUser/AlbumCoverPhotographerUser";
import MenuNavigationUser from "../../../components/MenuNavigationUser/MenuNavigationUser";
import { useNavigate } from "react-router-dom";
import { fetchDados, postDados } from "../../../utils/service/http";

function ProfileFollowUser() {
  const [visibleFollowers, setVisibleFollowers] = useState(3);
  const [followers, setFollowers] = useState([]);
  const [loading, setLoading] = useState(true); // ← estado para skeleton
  const userId = localStorage.getItem("userId");

  const navigate = useNavigate();
  const baseURL = import.meta.env.VITE_BASE_URL;

  const unfollower = async (id) => {
    try {
      const response = await postDados(`/user/unfollow/photographer`, {
        photographer_id: id,
      });

      alert("Você deixou de seguir o fotógrafo com sucesso!");

      setFollowers((prev) =>
        prev.filter((follower) => follower.photographer?.id !== id)
      );
    } catch (error) {
      console.error("Erro ao deixar de seguir:", error.response.data.error);
      alert(error.response.data.error);
    }
  };

  useEffect(() => {
    const fetchActivities = async () => {
      if (!userId) {
        navigate("/entrar");
        return;
      }
      try {
        const response = await fetchDados(`/user/events/my-photographer`);
        setFollowers(response.photographers);
      } catch (error) {
        console.error("Erro ao buscar atividades:", error);
      } finally {
        setLoading(false); // ← finaliza o skeleton
      }
    };
    fetchActivities();
  }, [userId, navigate, baseURL]);

  const loadMoreFollowers = () => {
    setVisibleFollowers((prev) => prev + 3);
  };

  return (
    <main className="container mx-auto mb-20">
      <AlbumCoverPhotographerUser userId={userId} />
      <MenuNavigationUser />

      <div className="w-full max-w-[930px] mt-12 px-6 space-y-4">
        {loading ? (
          // SKELETON
          Array.from({ length: 3 }).map((_, index) => (
            <div
              key={index}
              className="animate-pulse rounded-md border border-[#F1F1F4] px-4 pt-4 pb-6"
            >
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-gray-200 rounded-full" />
                <div className="space-y-2">
                  <div className="w-40 h-4 bg-gray-200 rounded" />
                  <div className="w-28 h-3 bg-gray-100 rounded" />
                </div>
              </div>
            </div>
          ))
        ) : followers.length === 0 ? (
          <div className="text-center mt-16 text-[#A8A9AE] bg-[#F9F9FA] border border-[#F1F1F4] rounded-md p-10">
            <p className="text-xl font-medium text-[#2E3137] mb-2">
              Nenhum fotógrafo seguido ainda
            </p>
            <p className="text-sm">
              Quando você seguir fotógrafos, eles aparecerão aqui.
            </p>
          </div>
        ) : (
          <>
            {followers.slice(0, visibleFollowers).map((follower) => (
              <div
                key={follower.id}
                className="rounded-md border border-[#F1F1F4] px-4 pt-4 pb-6"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <img
                      src={`${baseURL}/docs/images/user/perfil/${follower.photographer?.user?.perfile_picture}`}
                      alt={`Imagem de ${follower.photographer?.user?.name}`}
                      className="rounded-full w-12 h-12 border border-[#F1F1F4]"
                    />
                    <div>
                      <p className="text-[#2E3137] font-medium mb-1">
                        {follower.photographer?.user?.name}
                      </p>
                      <p className="text-[#A8A9AE] text-sm">
                        {follower.photographer?.city} -{" "}
                        {follower.photographer?.state}
                      </p>
                    </div>
                  </div>

                  <button
                    className="text-sm text-[#2686EA] border border-[#2686EA] rounded-md p-3 cursor-pointer duration-300 transition"
                    onClick={() => unfollower(follower.photographer?.id)}
                  >
                    Deixar de seguir
                  </button>
                </div>
              </div>
            ))}

            {visibleFollowers < followers.length && (
              <button
                onClick={loadMoreFollowers}
                className="text-[#2686EA] text-sm underline cursor-pointer transition duration-300 hover:text-[#0C60B8] mt-2"
              >
                Carregar mais Contas
              </button>
            )}
          </>
        )}
      </div>
    </main>
  );
}

export default ProfileFollowUser;
