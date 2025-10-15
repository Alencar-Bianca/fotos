import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { fetchDados } from "../utils/service/http";

const useAlbumAccessGuard = (albumId) => {
  const navigate = useNavigate();
  const [isOwner, setIsOwner] = useState(false);
  const [isGuest, setIsGuest] = useState(false);
  const [loading, setLoading] = useState(true);

  const photographerId = localStorage.getItem("photographerId");

  useEffect(() => {
    const verifyAccess = async () => {
      try {
        const res = await fetchDados(`/album/get/one-album-photographer/${albumId}`, true);

        if (!res?.success) {
          navigate("/meus-albuns");
          return;
        }

        const ownerId = res.album.owner_photographer_id?.toString();
        const guest = res.album.photographers?.some(
          (c) => c.id?.toString() === photographerId
        );


        if (photographerId === ownerId) {
          setIsOwner(true);
        } else if (guest) {
          setIsGuest(true);
        } else {
          // navigate("/meus-albuns");
        }
      } catch (err) {
        console.error("Erro ao verificar acesso:", err);
        // navigate("/meus-albuns");
      } finally {
        setLoading(false);
      }
    };

    if (albumId && photographerId) {
      verifyAccess();
    }
  }, [albumId, photographerId]);

  return { isOwner, isGuest, loading };
};

export default useAlbumAccessGuard;
