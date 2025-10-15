/* eslint-disable no-unused-vars */
import { useState, useEffect } from "react";
import { FaRegCommentDots } from "react-icons/fa6";
import { FaRegHeart, FaHeart } from "react-icons/fa";
import { fetchDados, postDados } from "../../../../../utils/service/http";

function PopularPosts() {
  const [photos, setPhotos] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const [likes, setLikes] = useState({});
  const [animations, setAnimations] = useState({});


  const baseURL = import.meta.env.VITE_BASE_URL;

  useEffect(() => {
    const fetchPhotos = async () => {
      try {
        setIsLoading(true);
        const response = await fetchDados("/photos/best");
        if (response.success) {
          setPhotos(response.photos);
        } else {
          console.error("Erro ao buscar fotos populares:", response.message);
        }
      } catch (error) {
        console.error("Erro na requisição:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchPhotos();
  }, []);

  const toggleLike = async (photoId) => {
    setAnimations((prev) => ({ ...prev, [photoId]: true }));

    try {
      const res = await postDados("/activities/activity/like", {
        activity_id: photoId,
      });

      if (res.liked !== undefined) {
        setLikes((prev) => ({ ...prev, [photoId]: res.liked }));

        setPhotos((prevPhotos) =>
          prevPhotos.map((photo) =>
            photo.id === photoId
              ? {
                  ...photo,
                  likes_count: res.liked
                    ? photo.likes_count + 1
                    : Math.max(photo.likes_count - 1, 0),
                }
              : photo
          )
        );
      } else {
        console.error("Erro ao curtir:", res.error || res.message);
      }
    } catch (error) {
      console.error("Erro ao curtir:", error);
    }

    setTimeout(() => {
      setAnimations((prev) => ({ ...prev, [photoId]: false }));
    }, 300);
  };
  

  function getFirstImageFromField(imgField) {
    try {
      const parsed = JSON.parse(imgField);
      if (Array.isArray(parsed)) return parsed[0];
    } catch (e) {
      console.log(e);
      
    }
    return imgField;
  }


  
  return (
    <div className="overflow-hidden mb-20">
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-2 space-y-2">
        {isLoading &&
          Array.from({ length: 10 }).map((_, index) => (
            <div
              key={index}
              className="w-full h-96 bg-gray-300 animate-pulse rounded-md"
            ></div>
          ))}

        {!isLoading && photos.length === 0 && (
          <div className="w-full col-span-full text-center text-gray-500 text-lg py-10">
            Sem imagens populares no momento.
          </div>
        )}

        {!isLoading &&
          photos.map((photo) => (
            <div
              key={photo.id}
              className={`relative group cursor-pointer h-full ${photo.heightClass}`}
            >
              <img
                src={`${baseURL}/docs/images/activities/${getFirstImageFromField(photo.img)}`}
                alt={`Foto de ${photo.photographer?.user?.name || "Desconhecido"}`}
                className={`w-full h-full object-cover transition duration-300 ${photo.heightClass}`}
              />


              <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-all duration-300" />

              <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-all duration-300 flex flex-col items-center gap-4">
                <div className="flex flex-col items-center gap-1">
                  <div className="p-2 rounded-full hover:bg-black/40 transition-all duration-300 cursor-pointer">
                    <FaRegHeart className="text-white text-xl" />
                  </div>
                  <p className="text-white text-sm">{photo.likes_count}</p>
                </div>
                <div className="flex flex-col items-center gap-1">
                  <div className="p-2 rounded-full hover:bg-black/40 transition-all duration-300 cursor-pointer">
                    <FaRegCommentDots className="text-white text-xl" />
                  </div>
                  <p className="text-white text-sm">{photo.comments_count}</p>
                </div>
              </div>

              <div className="absolute bottom-4 left-4 right-4 opacity-0 group-hover:opacity-100 translate-y-4 group-hover:translate-y-0 transition-all duration-300 text-white">
                <p className="text-lg font-semibold mb-1">
                  {photo.photographer?.user?.name || "Desconhecido"}
                </p>
                <p className="text-sm">{photo.description || ""}</p>
              </div>
            </div>
          ))}
      </div>
    </div>
  );
}

export default PopularPosts;
