import { useEffect, useState } from "react";
import AlbumCoverPhotographerUser from "../../../components/AlbumCoverPhotographerUser/AlbumCoverPhotographerUser";
import MenuNavigationUser from "../../../components/MenuNavigationUser/MenuNavigationUser";
import { useNavigate } from "react-router-dom";
import { fetchDados, postDadosComArquivo } from "../../../utils/service/http";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import { AiOutlineHeart, AiFillHeart } from "react-icons/ai";
import { BiComment } from "react-icons/bi";
import { PiShareFat } from "react-icons/pi";

function ProfileActivitUser() {
  const [visibleActivities, setVisibleActivities] = useState(3);
  const [allActivities, setAllActivities] = useState([]);
  const [loading, setLoading] = useState(false);

  const [commentInputs, setCommentInputs] = useState({}); 
  const [commentsByActivity, setCommentsByActivity] = useState({});
  const [commentsLoading, setCommentsLoading] = useState({}); 

  const userId = localStorage.getItem("userId");
  const navigate = useNavigate();
  const baseURL = import.meta.env.VITE_BASE_URL;

  // ----- helpers
  const processActivityImages = (img) => {
    if (!img) return [];
    try {
      if (typeof img === "string" && img.startsWith("[")) {
        const arr = JSON.parse(img);
        return arr.map((name) => `${baseURL}/docs/images/activities/${name}`);
      }
      if (typeof img === "string" && img.startsWith("http")) return [img];
      return [`${baseURL}/storage/activities/${img}`];
    } catch {
      return [`${baseURL}/storage/activities/${img}`];
    }
  };

  const normalize = (activity, photographer) => {
    const likesArr = Array.isArray(activity.recent_activity_like) ? activity.recent_activity_like : [];
    const commentsArr = Array.isArray(activity.recent_activity_comment) ? activity.recent_activity_comment : [];

    const likedByMe =
      typeof activity.liked_by_me !== 'undefined'
        ? Boolean(activity.liked_by_me)
        : likesArr.some(l => String(l.user_id) === String(userId));

    const likesCount = 
      typeof activity.recent_activity_like_count === 'number'
        ? activity.recent_activity_like_count
        : (likesArr.length || 0);

    const commentsCount =
      typeof activity.recent_activity_comment_count === 'number'
        ? activity.recent_activity_comment_count
        : (commentsArr.length || 0);

    return {
      id: activity.id,
      description: activity.description,
      created_at: activity.created_at,
      city: photographer.city,
      state: photographer.state,
      photographerName: photographer.user?.name,
      image: `${baseURL}/docs/images/user/perfil/${photographer.user?.perfile_picture}`,
      imgRaw: activity.img ?? null,
      likedByMe,
      likesCount,
      commentsCount,
      showComments: false,
    };
  };



  useEffect(() => {
    const fetchActivities = async () => {
      if (!userId) {
        navigate("/entrar");
        return;
      }
      setLoading(true);
      try {
        const response = await fetchDados(`/user/events/my-photographer`);
        const activities = [];

        (response?.photographers ?? []).forEach((p) => {
          const ph = p.photographer;
          const list = ph?.recent_activities ?? [];
          list.forEach((a) => activities.push(normalize(a, ph)));
        });

        activities.sort(
          (a, b) => new Date(b.created_at) - new Date(a.created_at)
        );
        setAllActivities(activities);
      } catch (error) {
        console.error("Erro ao buscar atividades:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchActivities();
  }, [userId]);

  
  const loadMoreActivities = () => setVisibleActivities((prev) => prev + 3);

  const formatDate = (dateString) => {
    const options = {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    };
    return new Date(dateString).toLocaleDateString("pt-BR", options);
  };

  const handleLike = async (activityId) => {
    
    setAllActivities((prev) =>
      prev.map((a) =>
        a.id === activityId
          ? {
              ...a,
              likedByMe: !a.likedByMe,
              likesCount: a.likedByMe
                ? Math.max(0, a.likesCount - 1)
                : (a.likesCount ?? 0) + 1,
            }
          : a
      )
    );

    try {
      const res = await postDadosComArquivo("/activities/activity/like", {
        activity_id: activityId,
      }); 
     
      
      if (!res?.success) {
        setAllActivities((prev) =>
          prev.map((a) =>
            a.id === activityId
              ? {
                  ...a,
                  likedByMe: !a.likedByMe,
                  likesCount: a.likedByMe
                    ? (a.likesCount ?? 0) + 1
                    : Math.max(0, (a.likesCount ?? 0) - 1),
                }
              : a
          )
        );
        
      } else if (typeof res.likes_count === "number") {
        setAllActivities((prev) =>
          prev.map((a) =>
            a.id === activityId ? { ...a, likesCount: res.likes_count } : a
          )
        );
      }
    } catch (e) {
      console.error(e);
    }
     
  };

  const toggleComments = async (activityId) => {
    setAllActivities((prev) =>
      prev.map((a) =>
        a.id === activityId ? { ...a, showComments: !a.showComments } : a
      )
    );
    const wasClosed =
      allActivities.find((a) => a.id === activityId)?.showComments === false;

    if (wasClosed && !commentsByActivity[activityId]) {
      await fetchComments(activityId);
    }
  };

  const fetchComments = async (activityId) => {
    try {
      setCommentsLoading((p) => ({ ...p, [activityId]: true }));
      const res = await fetchDados(`/activities/activity/${activityId}/comments`);
      const list = res?.comments ?? res?.data ?? [];
      setCommentsByActivity((p) => ({ ...p, [activityId]: list }));
    } catch (e) {
      console.error("Erro ao buscar comentários", e);
    } finally {
      setCommentsLoading((p) => ({ ...p, [activityId]: false }));
    }
  };

  const handleCommentChange = (activityId, value) => {
    setCommentInputs((p) => ({ ...p, [activityId]: value }));
  };

  const handleSendComment = async (activityId) => {
    const text = (commentInputs[activityId] ?? "").trim();
    if (!text) return;
    try {
      const res = await postDadosComArquivo("/activities/activity/comment", {
        activity_id: activityId,
        comment: text,
      }); // rota com auth:sanctum

      if (res?.success && res?.comment) {
        setCommentsByActivity((p) => ({
          ...p,
          [activityId]: [res.comment, ...(p[activityId] ?? [])],
        }));
        setCommentInputs((p) => ({ ...p, [activityId]: "" }));
        setAllActivities((prev) =>
          prev.map((a) =>
            a.id === activityId
              ? { ...a, commentsCount: (a.commentsCount ?? 0) + 1 }
              : a
          )
        );
      }
    } catch (e) {
      console.error("Erro ao comentar", e);
    }
  };

  const handleShare = async (activityId) => {
    const url = `${window.location.origin}/minhas-atividades#activity-${activityId}`;
    try {
      if (navigator.share) {
        await navigator.share({
          title: "Atividade",
          text: "Veja esta atividade",
          url,
        });
      } else {
        await navigator.clipboard.writeText(url);
        alert("Link copiado!");
      }
    } catch (e) {
      console.error("Share error:", e);
    }
  };

  return (
    <main className="container mx-auto mb-20">
      <AlbumCoverPhotographerUser userId={userId} />
      <MenuNavigationUser />

      <div className="w-full max-w-[690px] mt-12 px-6 space-y-4">
        {loading ? (
          Array.from({ length: 3 }).map((_, index) => (
            <div
              key={index}
              className="animate-pulse rounded-md border border-[#F1F1F4] px-4 pt-4 pb-6"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="rounded-full w-12 h-12 bg-gray-300" />
                  <div>
                    <div className="h-4 w-32 bg-gray-300 rounded mb-1" />
                    <div className="h-3 w-20 bg-gray-300 rounded" />
                  </div>
                </div>
                <div className="h-3 w-24 bg-gray-300 rounded" />
              </div>
              <div className="mt-6 h-4 w-full bg-gray-300 rounded" />
            </div>
          ))
        ) : allActivities.length === 0 ? (
          <p className="text-center text-[#A8A9AE] mt-10">
            Nenhuma atividade encontrada no momento.
          </p>
        ) : (
          <>
            {allActivities.slice(0, visibleActivities).map((activity) => {
              const imgs = processActivityImages(activity.imgRaw);
              return (
                <div
                  id={`activity-${activity.id}`}
                  key={activity.id}
                  className="rounded-md border border-[#F1F1F4] px-4 pt-4 pb-6"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <img
                        src={activity.image}
                        alt="Imagem do fotógrafo"
                        className="rounded-full w-12 h-12 border border-[#F1F1F4]"
                        onError={(e) => (e.currentTarget.style.visibility = "hidden")}
                      />
                      <div>
                        <p className="text-[#2E3137] font-medium mb-1">
                          {activity.photographerName}
                        </p>
                        <p className="text-[#A8A9AE] text-sm">
                          {activity.city}, {activity.state}
                        </p>
                      </div>
                    </div>
                    <p className="text-[#A8A9AE] text-sm">
                      {formatDate(activity.created_at)}
                    </p>
                  </div>

                  <p className="mt-6 text-[#41454E] whitespace-pre-wrap">
                    {activity.description}
                  </p>

                  {imgs.length > 0 && (
                    <div className="mt-4">
                      {imgs.length > 1 ? (
                        <Swiper spaceBetween={10} slidesPerView={1}>
                          {imgs.map((imgUrl, idx) => (
                            <SwiperSlide key={idx}>
                              <img
                                src={imgUrl}
                                alt={`slide-${idx}`}
                                className="rounded w-full h-auto lg:h-full lg:max-h-[600px] object-cover"
                                onError={(e) => (e.currentTarget.style.display = "none")}
                              />
                            </SwiperSlide>
                          ))}
                        </Swiper>
                      ) : (
                        <img
                          src={imgs[0]}
                          alt="Imagem da atividade"
                          className="rounded w-full h-auto"
                          onError={(e) => (e.currentTarget.style.display = "none")}
                        />
                      )}
                    </div>
                  )}

                  {/* AÇÕES */}
                  <div className="mt-4 flex items-center gap-6 text-sm">
                    <button
                      onClick={() => handleLike(activity.id)}
                      className="flex items-center gap-2 hover:opacity-80"
                      title={activity.likedByMe ? "Descurtir" : "Curtir"}
                    >
                      {activity.likedByMe ? (
                        <AiFillHeart className="w-5 h-5 text-red-500 cursor-pointer" />
                      ) : (
                        <AiOutlineHeart className="w-5 h-5 cursor-pointer" />
                      )}
                      <span>{activity.likesCount ?? 0}</span>
                    </button>

                    <button
                      onClick={() => toggleComments(activity.id)}
                      className="flex items-center gap-2 hover:opacity-80"
                      title="Comentários"
                    >
                      <BiComment className="w-5 h-5 cursor-pointer" />
                      <span>{activity.commentsCount ?? 0}</span>
                    </button>

                    <button
                      onClick={() => handleShare(activity.id)}
                      className="flex items-center gap-2 hover:opacity-80"
                      title="Compartilhar"
                    >
                      <PiShareFat className="w-5 h-5" />
                      <span>Compartilhar</span>
                    </button>
                  </div>

                  {/* BOX DE COMENTÁRIOS */}
                  {activity.showComments && (
                    <div className="mt-4 border-t pt-4">
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={commentInputs[activity.id] ?? ""}
                          onChange={(e) =>
                            handleCommentChange(activity.id, e.target.value)
                          }
                          placeholder="Escreva um comentário..."
                          className="flex-1 border rounded px-3 py-2 text-sm outline-none"
                        />
                        <button
                          onClick={() => handleSendComment(activity.id)}
                          className="bg-[#2686EA] text-white px-3 py-2 rounded text-sm hover:bg-[#0C60B8]"
                        >
                          Enviar
                        </button>
                      </div>

                      <div className="mt-3">
                        {commentsLoading[activity.id] ? (
                          <p className="text-sm text-gray-500">
                            Carregando comentários...
                          </p>
                        ) : (commentsByActivity[activity.id]?.length ?? 0) === 0 ? (
                          <p className="text-sm text-gray-500">
                            Seja o primeiro a comentar.
                          </p>
                        ) : (
                          <ul className="space-y-3">
                            {commentsByActivity[activity.id].map((c) => (
                              <li key={c.id} className="flex gap-2">
                                <img
                                  src={
                                    c.user?.perfile_picture
                                      ? `${baseURL}/docs/images/user/perfil/${c.user.perfile_picture}`
                                      : `${baseURL}/docs/images/user/perfil/default.png`
                                  }
                                  alt=""
                                  className="w-8 h-8 rounded-full border"
                                  onError={(e) =>
                                    (e.currentTarget.style.visibility = "hidden")
                                  }
                                />
                                <div className="bg-[#F8F9FB] rounded px-3 py-2">
                                  <p className="text-xs text-gray-700 font-medium">
                                    {c.user?.name ?? "Usuário"}
                                  </p>
                                  <p className="text-sm text-[#41454E] whitespace-pre-wrap">
                                    {c.comment}
                                  </p>
                                </div>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}

            {visibleActivities < allActivities.length && (
              <button
                onClick={loadMoreActivities}
                className="text-[#2686EA] text-sm underline cursor-pointer transition duration-300 hover:text-[#0C60B8] mt-2"
              >
                Carregar mais atividades
              </button>
            )}
          </>
        )}
      </div>
    </main>
  );
}

export default ProfileActivitUser;
