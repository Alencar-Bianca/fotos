import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { fetchDados } from "./service/http";

const useEventAccessGuard = (eventId) => {
  const navigate = useNavigate();
  const [isOwner, setIsOwner] = useState(false);
  const [isGuest, setIsGuest] = useState(false);
  const [loading, setLoading] = useState(true);

  const photographerId = localStorage.getItem("photographerId");

  useEffect(() => {
    const verifyAccess = async () => {
      try {
        const res = await fetchDados(`/event/get/one-event/${eventId}`, true);

        if (!res?.success) {
          navigate(`/eventos/${photographerId}`);
          return;
        }

        const ownerId = res.event.photographer_id?.toString();
        const guest = res.event.accepted_requests?.some(
          (r) => r.photographer?.id?.toString() === photographerId
        );


        console.log('res.event: ', res.event);
        
        if (photographerId === ownerId) {
          setIsOwner(true);
        } else if (guest) {
          setIsGuest(true);
        } else {
          // navigate(`/eventos/${photographerId}`);
        }
      } catch (err) {
        console.error("Erro ao verificar acesso:", err);
        // navigate(`/eventos/${photographerId}`);
      } finally {
        setLoading(false);
      }
    };

    if (eventId && photographerId) {
      verifyAccess();
    }
  }, [eventId, photographerId]);

  return { isOwner, isGuest, loading };
};

export default useEventAccessGuard;
