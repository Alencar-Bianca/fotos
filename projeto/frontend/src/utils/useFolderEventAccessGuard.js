/* eslint-disable no-unused-vars */
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { fetchDados } from "./service/http";

const useFolderEventAccessGuard = (folderId) => {
  const navigate = useNavigate();
  const [isOwner, setIsOwner] = useState(false);
  const [loading, setLoading] = useState(true);

  const photographerId = localStorage.getItem("photographerId");

  useEffect(() => {
    const verifyAccess = async () => {
      try {
        const res = await fetchDados(`/folder/get-one/event/${folderId}/${photographerId}`, true);
        console.log('res', res);
        console.log('res', res?.success);
        
        // if (!res?.success) {
        //   navigate("/meus-albuns");
        //   return;
        // }
        const ownerId = res.folder?.photographer_id?.toString();

        if (photographerId === ownerId) {
          setIsOwner(true);
        }  else {
          // navigate("/meus-albuns");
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

  return { isOwner, loading };
};

export default useFolderEventAccessGuard;
