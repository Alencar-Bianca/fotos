/* eslint-disable no-unused-vars */
import { FaRegHeart, FaHeart } from "react-icons/fa";
import { FaRegCommentDots } from "react-icons/fa6";
import { useEffect, useState } from "react";
import ModalGallery from "../../../../../layouts/Modal/ModalGallery/ModalGallery";
import { fetchDados, postDados } from "../../../../../utils/service/http";
import { Link } from "react-router-dom";

function PostRecent() {
  const [users, setUsers] = useState([]);
  const [likes, setLikes] = useState({});
  const [animations, setAnimations] = useState({});
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedPhoto, setSelectedPhoto] = useState(null);
  const [visibleUsers, setVisibleUsers] = useState(12);
  const [isLoading, setIsLoading] = useState(true);

  const baseURL = import.meta.env.VITE_BASE_URL;

  const userId = parseInt(localStorage.getItem("userId"));

  useEffect(() => {
    const fetchAtividades = async () => {
      setIsLoading(true);
      try {
        const res = await fetchDados("/activities/recent-home");

        if (!res.success) return;

        const atividades = res?.recentActivities?.data ?? [];
        setUsers(atividades);

        const initialLikes = {};
        atividades.forEach((atividade) => {
          const likedByMe = atividade.recent_activity_like?.some(
            (like) => like.user_id === userId
          );
          initialLikes[atividade.id] = likedByMe;
        });
        setLikes(initialLikes);
      } catch (e) {
        console.error("Erro ao buscar atividades:", e);
      } finally {
        setIsLoading(false);
      }
    };

    fetchAtividades();
  }, []);



  const handleLoadMore = () => {
    setVisibleUsers((prev) => prev + 4);
  };

  const toggleLike = async (activityId) => {
    setAnimations((prev) => ({ ...prev, [activityId]: true }));

    try {
      const res = await  postDados(`activities/activity/like`, { activity_id: activityId })

      const data = await res;
      
      if (res.liked) {
        setLikes((prev) => ({ ...prev, [activityId]: data.liked }));
      } else {
        console.error("Erro ao curtir:", data.error || data.message);
      }
    } catch (error) {
      console.error("Erro na requisição de like:", error);
    }

    setTimeout(() => {
      setAnimations((prev) => ({ ...prev, [activityId]: false }));
    }, 300);
  };


  const openModal = (postImage, user) => {
    setSelectedPhoto({
      image: `${postImage}`,

      
      user: {
        avatar: `${baseURL}/docs/images/user/perfil/${user.photographer?.user?.perfile_picture}`,
        nome: user.photographer?.user?.name,
        activity_id: user.id,
        cidade: user.photographer?.city,
        estado: user.photographer?.state,
        nota: user.photographer?.rating,
        comentarios: user.recent_activity_comment,
      },
    });
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setSelectedPhoto(null);
  };

  const parseImages = (img) => {
    if (!img) return [];
    try {
      const parsed = JSON.parse(img);
      if (Array.isArray(parsed)) return parsed;
      return [img];
    } catch {
      return [img];
    }
  };

  return (
    <>
      {isLoading && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-7">
          {Array.from({ length: 8 }).map((_, index) => (
            <div
              key={index}
              className="border border-[#ECECED] rounded-md animate-pulse"
            >
              <div className="flex items-center gap-4 px-3 py-4">
                <div className="w-14 h-14 rounded-full bg-gray-300" />
                <div className="flex flex-col gap-2">
                  <div className="w-32 h-4 bg-gray-300 rounded" />
                  <div className="w-20 h-3 bg-gray-300 rounded" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3 px-3 pt-4 pb-3">
                <div className="h-40 bg-gray-300 rounded" />
                <div className="h-40 bg-gray-300 rounded" />
              </div>
              <div className="h-6 bg-gray-300 rounded mx-3 my-3" />
            </div>
          ))}
        </div>
      )}

      {!isLoading && users.length === 0 && (
        <div className="text-center text-gray-500 text-lg py-10">
          Sem imagens recentes no momento.
        </div>
      )}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-7">
        {users.slice(0, visibleUsers).map((user) => {
          const images = parseImages(user.img);
          return (
            <div key={user.id} className="border border-[#ECECED] rounded-md">
              <div className="border-b border-[#ECECED] flex items-center justify-between">
                <div className="px-3 py-4 flex items-center gap-4">
                  <img
                    src={`${baseURL}/docs/images/user/perfil/${user.photographer?.user?.perfile_picture}`}
                    alt={`Imagem de ${user.photographer?.user?.name}`}
                    className="rounded-full w-14 h-14 object-cover border-2 border-[#C4C5C8]"
                  />
                  <div>
                    <p className="text-[#2E3137] text-lg">
                      {user.photographer?.user?.name}
                    </p>
                    <p className="text-[#A8A9AE] text-sm">
                      {user.photographer?.city}, {user.photographer?.state}
                    </p>
                  </div>
                </div>
              </div>

              <div className="pt-4 px-3 grid grid-cols-2 gap-3.5 max-h-[226px] overflow-y-auto">
                {images.map((image, index) => (
                  <div
                    key={index}
                    className="border border-[#ECECED] rounded-lg w-full"
                  >
                    <img
                      src={`${baseURL}/docs/images/activities/${image}`}
                      alt="Imagem do post"
                      className="h-40 object-cover rounded-t-lg w-full cursor-pointer"
                      onClick={() => openModal(image, user)}
                    />
                    <div className="flex items-center gap-3 p-3">
                      <button
                        className={`cursor-pointer transform transition duration-300 ${
                          animations[image]
                            ? "scale-125"
                            : likes[image]
                            ? "scale-110"
                            : ""
                        }`}
                        onClick={() => toggleLike(user.id)}

                      >
                        {likes[user.id] ? (
                            <FaHeart className="text-2xl text-[#FF4646] transition duration-300" />
                          ) : (
                            <FaRegHeart className="text-2xl text-[#C4C5C8] transition duration-300 hover:text-[#FF4646]" />
                          )}

                      </button>
                      <button className="cursor-pointer">
                        <FaRegCommentDots className="text-2xl text-[#C4C5C8] transition duration-300 hover:text-[#2E3137]" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="py-3">
                <Link
                  to={`/atividades/${user.photographer?.user?.id}`}
                  className="text-sm text-[#2686EA] px-3 py-3 block"
                >
                  Mostrar todas as fotos
                </Link>
              </div>

            </div>
          );
        })}
      </div>

      {visibleUsers < users.length && (
        <div className="flex items-center justify-center mt-16">
          <button
            onClick={handleLoadMore}
            className="cursor-pointer bg-[#FFD60A] rounded-xl py-3 px-5 text-[#2E3137]"
          >
            Ver mais atividades
          </button>
        </div>
      )}

      <ModalGallery
        isOpen={isModalOpen}
        onClose={closeModal}
        photoData={selectedPhoto}
      />
    </>
  );
}

export default PostRecent;
