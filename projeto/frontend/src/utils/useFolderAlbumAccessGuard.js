/* eslint-disable no-unused-vars */
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { fetchDados } from "./service/http";

const useFolderAlbumAccessGuard = (folderId) => {
  const navigate = useNavigate();
  const [isOwner, setIsOwner] = useState(false);
  const [isOwnerAlbum, setIsOwnerAlbum] = useState(false);
  const [loading, setLoading] = useState(true);

  const photographerId = localStorage.getItem("photographerId");

  useEffect(() => {
    const verifyAccess = async () => {
      try {
        const res = await fetchDados(`/folder/get-one/${folderId}/${photographerId}`, true);
        console.log('res', res);
        console.log('res', res?.success);
        
        // if (!res?.success) {
        //   navigate("/meus-albuns");
        //   return;
        // }
        const ownerId = res.folder?.photographer_id?.toString();
        const ownerAlbumId = res?.folder?.folderable?.owner_photographer_id?.toString();
        console.log('donodo album', ownerAlbumId, photographerId);
        
        if (photographerId === ownerId) {
          setIsOwner(true);
          
        }  else if(photographerId === ownerAlbumId) {
          setIsOwnerAlbum(true);
        } else { 
          // navigate("/meus-albuns")
        }
      } catch (err) {
        console.error("Erro ao verificar acesso:", err);
        // navigate("/meus-albuns");
      } finally {
        setLoading(false);
      }
    };

    if (folderId && photographerId) {
      verifyAccess();
    }
  }, [folderId, photographerId]);

  return { isOwner, loading, isOwnerAlbum };
};

export default useFolderAlbumAccessGuard;
