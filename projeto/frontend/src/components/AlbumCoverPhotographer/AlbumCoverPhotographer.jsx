/* eslint-disable react/prop-types */
import { useState, useEffect } from "react";
import fotoCapa from "../../assets/fotoCapa.png";
import { fetchDados, postDados } from "../../utils/service/http";
import userDefault from "../../assets/userDefault.png";

function AlbumCoverPhotographer({ userId }) {
  const [userData, setUserData] = useState({
    name: "",
    surname: "",
    city: "",
    state: "",
  });
  const [images, setImages] = useState({
    profilePhoto: userDefault,
    coverPhoto: fotoCapa,
  });
  const [loading, setLoading] = useState(false);
  const [checkingFollowStatus, setCheckingFollowStatus] = useState(true);
  const [photographer, setPhotographer] = useState([]);
  const baseURL = import.meta.env.VITE_BASE_URL;
  const [isFollowing, setIsFollowing] = useState(false);
  const [showUnfollowModal, setShowUnfollowModal] = useState(false);
  const currentUserId = Number(localStorage.getItem("userId"));

  const isOwnProfile = currentUserId === Number(userId);

  useEffect(() => {
    const fetchImages = async () => {
      setLoading(true);

      try {
        if (!userId) {
          setLoading(false);
          return;
        }

        const response = await fetchDados(`/photographer/by-id/${userId}`);

        if (response.photographer) {
          const photographer = response.photographer;
          const user = photographer.user;
          setPhotographer(response.photographer);

          setImages({
            profilePhoto: user?.perfile_picture
              ? `${baseURL}/docs/images/user/perfil/${user.perfile_picture}`
              : userDefault,
            coverPhoto: photographer?.cover
              ? `${baseURL}/docs/images/cover/${photographer.cover}`
              : fotoCapa,
          });

          setUserData({
            name: user?.name || "",
            surname: user?.surname || "",
            city: photographer?.city || "",
            state: photographer?.state || "",
          });
        }
      } catch (error) {
        console.error("Erro ao buscar imagens:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchImages();
  }, [userId, baseURL]);

  useEffect(() => {
    const checkIfFollowing = async () => {
      if (!userId || !currentUserId || currentUserId === Number(userId)) {
        setCheckingFollowStatus(false);
        return;
      }

      try {
        const response = await fetchDados("/user/my-following-photographer");
        const isUserFollowing = response.followers?.some(
          (follow) => follow.photographer_id === Number(userId)
        );
        setIsFollowing(isUserFollowing);
      } catch (error) {
        console.error("Erro ao verificar follow:", error);
      } finally {
        setCheckingFollowStatus(false);
      }
    };

    checkIfFollowing();
  }, [userId, currentUserId]);

  const handleFollow = async () => {
    try {
      await postDados(
        "/user/follow/photographer",
        {
          photographer_id: Number(userId),
        },
        true
      );
      setIsFollowing(true);
    } catch (error) {
      console.error("Erro ao seguir fotógrafo:", error);
    }
  };

  const handleUnfollow = async () => {
    try {
      await postDados(
        "/user/unfollow/photographer",
        {
          photographer_id: Number(userId),
        },
        true
      );
      setIsFollowing(false);
      setShowUnfollowModal(false);
    } catch (error) {
      console.error("Erro ao deixar de seguir fotógrafo:", error);
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto px-6 mt-[138px]">
        <div className="relative rounded-md border border-[#F1F1F4] animate-pulse">
          <div className="w-full h-40 sm:h-80 bg-gray-300 rounded-md" />

          <div className="p-3 sm:p-6 flex sm:items-end flex-col sm:flex-row gap-4 md:mt-[-6rem] sm:mt-[-4rem] mt-[-2.5rem]">
            <div className="rounded-full w-20 h-20 sm:w-28 sm:h-28 md:w-40 md:h-40 bg-gray-300 border border-white hidden sm:flex" />

            <div className="flex items-end justify-between sm:hidden w-full">
              <div className="rounded-full w-20 h-20 bg-gray-300 border border-white" />
              <div className="flex items-center gap-2 md:gap-6 sm:hidden">
                <div className="text-center space-y-2">
                  <div className="h-4 w-12 bg-gray-300 rounded" />
                  <div className="h-3 w-16 bg-gray-300 rounded" />
                </div>
                <div className="w-0.5 h-6 bg-[#F1F1F4]"></div>
                <div className="text-center space-y-2">
                  <div className="h-4 w-12 bg-gray-300 rounded" />
                  <div className="h-3 w-16 bg-gray-300 rounded" />
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between w-full">
              <div className="space-y-2">
                <div className="h-5 w-40 bg-gray-300 rounded" />
                <div className="h-4 w-24 bg-gray-300 rounded" />
              </div>

              <div className="items-center gap-2 md:gap-6 hidden sm:flex">
                {/* <div className="text-center space-y-2">
                  <div className="h-4 w-12 bg-gray-300 rounded" />
                  <div className="h-3 w-16 bg-gray-300 rounded" />
                </div> */}
                {/* <div className="w-0.5 h-6 bg-[#F1F1F4]"></div> */}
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

  return (
    <div className="container mx-auto px-6 mt-[138px]">
      <div className="relative rounded-md border border-[#F1F1F4]">
        <div className="w-full">
          <img
            src={images.coverPhoto}
            alt="Imagem de capa"
            className="rounded-md h-40 sm:h-[420px] w-full object-cover"
          />
        </div>

        <div className="p-3 sm:p-6 flex sm:items-end flex-col sm:flex-row gap-4 md:mt-[-6rem] sm:mt-[-4rem] mt-[-2.5rem]">
          <img
            src={images.profilePhoto}
            alt="Imagem de perfil"
            className="rounded-full border border-white aspect-square w-20 h-20 sm:w-28 sm:h-28 md:w-40 md:h-40 object-cover hidden sm:flex"
          />

          <div className="flex items-end justify-between sm:hidden">
            <img
              src={images.profilePhoto}
              alt="Imagem de perfil"
              className="rounded-full border border-white aspect-square w-20 sm:w-28 md:w-40 object-cover block"
            />
            <div className="flex items-center gap-2 md:gap-6 sm:hidden">
              {/* <div className="text-center">
                <p className="text-base md:text-xl text-[#3B3F47] font-medium md:mb-1.5">
                  {photographer.rating}
                </p>
                <p className="text-[#A8A9AE] text-sm">Avaliação</p>
              </div> */}
              {/* <div className="w-0.5 h-6 bg-[#F1F1F4]"></div> */}
              <div className="text-center">
                <p className="text-base md:text-xl text-[#3B3F47] font-medium md:mb-1.5">
                  {photographer.total_likes}
                </p>
                <p className="text-[#A8A9AE] text-sm">Curtidas</p>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between w-full gap-10">
            <div className="w-full">
              <div className="flex items-center gap-3">
                <p className="text-lg sm:text-xl md:text-2xl font-medium text-[#2E3137] sm:mb-1.5">
                  {userData.name} {userData.surname}
                </p>
                {!isOwnProfile &&
                  !checkingFollowStatus &&
                  (!isFollowing ? (
                    <button
                      onClick={handleFollow}
                      className="rounded-md cursor-pointer px-3 py-1 text-base font-medium transition duration-300 text-[#353535] bg-[#FFD60A] hover:bg-[#CCAB0B] flex items-center gap-2.5"
                    >
                      Seguir
                    </button>
                  ) : (
                    <button
                      onClick={() => setShowUnfollowModal(true)}
                      className="relative group rounded-md cursor-pointer px-3 py-1 text-sm font-medium transition duration-300 border border-[#FFD60A] bg-[#ffd60a4b] flex items-center justify-center overflow-hidden w-full max-w-[130px] min-h-[32px]"
                    >
                      <span className="transition-opacity duration-200 opacity-100 group-hover:opacity-0">
                        Seguindo
                      </span>
                      <span className="absolute transition-opacity w-max duration-300 opacity-0 group-hover:opacity-100 text-red-600">
                        Deixar de seguir
                      </span>
                    </button>
                  ))}
              </div>
              <p className="text-[#A8A9AE]">
                {userData.city}, {userData.state}
              </p>
            </div>

            <div className="items-center gap-2 md:gap-6 hidden sm:flex">
              {/* <div className="text-center">
                <p className="text-base md:text-xl text-[#3B3F47] font-medium md:mb-1.5">
                  {photographer.rating}
                </p>
                <p className="text-[#A8A9AE] text-sm">Avaliação</p>
              </div> */}
              {/* <div className="w-0.5 h-6 bg-[#F1F1F4]"></div> */}
              <div className="text-center">
                <p className="text-base md:text-xl text-[#3B3F47] font-medium md:mb-1.5">
                  {photographer.total_likes}
                </p>
                <p className="text-[#A8A9AE] text-sm">Curtidas</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {showUnfollowModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0000003d] bg-opacity-50">
          <div className="bg-white rounded-md shadow-md p-6 max-w-sm w-full">
            <h2 className="text-lg font-semibold text-[#2E3137] mb-4">
              Tem certeza?
            </h2>
            <p className="text-sm text-[#555] mb-6">
              Deseja realmente deixar de seguir{" "}
              <strong>
                {userData.name} {userData.surname}
              </strong>
              ?
            </p>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setShowUnfollowModal(false)}
                className="px-4 py-2 rounded-md border border-gray-300 text-gray-700 hover:bg-gray-100 transition"
              >
                Cancelar
              </button>
              <button
                onClick={handleUnfollow}
                className="px-4 py-2 rounded-md bg-red-600 text-white hover:bg-red-700 transition"
              >
                Confirmar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AlbumCoverPhotographer;
