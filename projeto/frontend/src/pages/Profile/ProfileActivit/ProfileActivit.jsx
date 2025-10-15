/* eslint-disable no-unused-vars */
import { useEffect, useState, useMemo } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import AlbumCoverPhotographer from "../../../components/AlbumCoverPhotographer/AlbumCoverPhotographer";
import MenuNavigation from "../../../components/MenuNavigation/MenuNavigation";
import { fetchDados, postDadosComArquivo } from "../../../utils/service/http";
import { useParams } from "react-router-dom";
import { FaImage, FaTimes } from "react-icons/fa";
import { AiOutlineHeart, AiFillHeart } from "react-icons/ai";
import { BiComment } from "react-icons/bi";
import { PiShareFat } from "react-icons/pi";

function ProfileActivit() {
  const [visibleActivities, setVisibleActivities] = useState(3);
  const [allActivities, setAllActivities] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  // post
  const [postText, setPostText] = useState("");
  const [postImages, setPostImages] = useState([]);
  const [previewUrls, setPreviewUrls] = useState([]);

  // comentários (estado local por activity)
  const [commentInputs, setCommentInputs] = useState({}); // { [activityId]: "texto" }
  const [commentsByActivity, setCommentsByActivity] = useState({}); // { [activityId]: [comments] }
  const [commentsLoading, setCommentsLoading] = useState({}); // { [activityId]: boolean }

  const photographerId = localStorage.getItem("photographerId");
  const userId = localStorage.getItem("userId"); // <- garanta que você salva isso no login
  const { id } = useParams();

  const baseURL = import.meta.env.VITE_BASE_URL;

  // --- helpers
  const processActivityImages = (activity) => {
    if (!activity.img) return [];
    try {
      if (activity.img.startsWith("[")) {
        const imageArray = JSON.parse(activity.img);
        return imageArray.map((img) => `${baseURL}/docs/images/activities/${img}`);
      }
      if (activity.img.startsWith("http")) {
        return [activity.img];
      }
      return [`${baseURL}/storage/activities/${activity.img}`];
    } catch {
      return [`${baseURL}/storage/activities/${activity.img}`];
    }
  };

  const withComputedFlags = (items) => {
    return items.map((a) => {
      const likes = Array.isArray(a.recent_activity_like) ? a.recent_activity_like : [];
      const likedByMe = likes.some((l) => String(l.user_id) === String(userId));
      const likesCount = a.recent_activity_like_count ?? likes.length ?? 0;

      const comments = Array.isArray(a.recent_activity_comment) ? a.recent_activity_comment : [];
      const commentsCount = a.recent_activity_comment_count ?? comments.length ?? 0;

      return {
        ...a,
        likedByMe,
        likesCount,
        commentsCount,
        showComments: false,
      };
    });
  };

  // --- efeitos
  useEffect(() => {
    const newUrls = postImages.map((img) => URL.createObjectURL(img));
    setPreviewUrls(newUrls);
    return () => newUrls.forEach((url) => URL.revokeObjectURL(url));
  }, [postImages]);

  useEffect(() => {
    const fetchAtividade = async () => {
      try {
        setIsLoading(true);
        const res = await fetchDados(`/activities/recent/photographer/${id}`);
        // sua rota retorna paginate; se vier {data: [...]}, use isso; senão, use res.data
        const atividades = res?.data?.data ?? res?.data ?? [];
        setAllActivities(withComputedFlags(atividades));
      } catch (error) {
        console.error("Erro ao buscar eventos:", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchAtividade();
  }, [id]);

  // --- postagem
  const handleImageChange = (e) => setPostImages(Array.from(e.target.files));
  const handleClearImages = () => {
    setPostImages([]);
    setPreviewUrls([]);
  };

  const handlePost = async () => {
    if (!postText.trim() && postImages.length === 0) return;

    const formData = new FormData();
    formData.append("description", postText);
    formData.append("photographer_id", photographerId);
    formData.append("visibility_home", postImages.length > 0 ? "1" : "0");

    postImages.forEach((file) => {
      if (file instanceof File) formData.append("img[]", file);
    });

    try {
      const res = await postDadosComArquivo("/activities/add", formData); // precisa de auth:sanctum
      if (res.success && res.activity) {
        // normaliza e injeta no topo
        const normalized = withComputedFlags([res.activity])[0];
        setAllActivities((prev) => [normalized, ...prev]);
        setPostText("");
        setPostImages([]);
        setPreviewUrls([]);
      } else {
        console.error("Erro ao postar atividade", res);
      }
    } catch (error) {
      console.error("Erro ao enviar:", error);
    }
  };

  // --- curtir
  const handleLike = async (activityId) => {
    try {
      // otimista
      setAllActivities((prev) =>
        prev.map((a) =>
          a.id === activityId
            ? {
                ...a,
                likedByMe: !a.likedByMe,
                likesCount: a.likedByMe ? Math.max(0, a.likesCount - 1) : a.likesCount + 1,
              }
            : a
        )
      );

      const res = await postDadosComArquivo("/activities/activity/like", {
        activity_id: activityId,
      }); // precisa de auth:sanctum

      if (!res?.success) {
        // rollback se falhar
        setAllActivities((prev) =>
          prev.map((a) =>
            a.id === activityId
              ? {
                  ...a,
                  likedByMe: !a.likedByMe,
                  likesCount: a.likedByMe ? a.likesCount + 1 : Math.max(0, a.likesCount - 1),
                }
              : a
          )
        );
      } else {
        // garante contagem do backend se vier
        if (typeof res.likes_count === "number") {
          setAllActivities((prev) =>
            prev.map((a) => (a.id === activityId ? { ...a, likesCount: res.likes_count } : a))
          );
        }
      }
    } catch (e) {
      console.error(e);
    }
  };

  // --- comentários
  const toggleComments = async (activityId) => {
    setAllActivities((prev) =>
      prev.map((a) => (a.id === activityId ? { ...a, showComments: !a.showComments } : a))
    );
    // se abrir pela 1ª vez, buscar
    const opened = allActivities.find((a) => a.id === activityId)?.showComments === false;
    if (opened && !commentsByActivity[activityId]) {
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
      }); // precisa de auth:sanctum

      if (res?.success && res?.comment) {
        // adiciona na lista local
        setCommentsByActivity((p) => ({
          ...p,
          [activityId]: [res.comment, ...(p[activityId] ?? [])],
        }));
        // zera input
        setCommentInputs((p) => ({ ...p, [activityId]: "" }));
        // atualiza contador na activity
        setAllActivities((prev) =>
          prev.map((a) =>
            a.id === activityId ? { ...a, commentsCount: (a.commentsCount ?? 0) + 1 } : a
          )
        );
      }
    } catch (e) {
      console.error("Erro ao comentar", e);
    }
  };

  // --- compartilhar
  const handleShare = async (activityId) => {
    // cria um link "ancorado" no card
    const url = `${window.location.origin}/atividades/${id}#activity-${activityId}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: "Atividade", text: "Veja esta atividade", url });
      } else {
        await navigator.clipboard.writeText(url);
        alert("Link copiado!");
      }
    } catch (e) {
      console.error("Share error:", e);
    }
  };

  // --- UI
  const loadMoreActivities = () => setVisibleActivities((prev) => prev + 3);

  return (
    <main className="container mx-auto mb-20">
      <AlbumCoverPhotographer userId={id} />
      <MenuNavigation />

      <div className="w-full flex items-center justify-center">
        <div className="w-full max-w-[690px] mt-12 px-6 space-y-4">
          {photographerId === id && (
            <div className="border border-[#F1F1F4] rounded-md p-4">
              <textarea
                value={postText}
                onChange={(e) => setPostText(e.target.value)}
                placeholder="Comece uma publicação..."
                className="w-full border-none outline-none resize-none mb-4"
                rows={3}
              />
              {previewUrls.length > 0 && (
                <div className="grid md:grid-cols-3 lg:grid-cols-5 mb-3 gap-2">
                  {previewUrls.map((url, index) => (
                    <div
                      key={index}
                      className="relative w-full aspect-square overflow-hidden rounded border"
                    >
                      <img src={url} alt={`preview-${index}`} className="object-cover w-full h-full" />
                    </div>
                  ))}
                </div>
              )}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <label className="cursor-pointer flex items-center gap-2 text-[#7c7c7c] hover:text-[#333]">
                    <FaImage className="w-6 h-6" />
                    <input
                      type="file"
                      multiple
                      onChange={handleImageChange}
                      className="hidden"
                      accept="image/*"
                    />
                  </label>

                  {previewUrls.length > 0 && (
                    <button
                      onClick={handleClearImages}
                      className="text-red-500 hover:text-red-700 flex items-center gap-1 text-sm cursor-pointer"
                      title="Limpar imagens"
                    >
                      <FaTimes className="w-4 h-4" />
                      Limpar
                    </button>
                  )}
                </div>

                <button
                  onClick={handlePost}
                  className="bg-blue-500 text-white py-1 px-4 rounded hover:bg-blue-600"
                >
                  Publicar
                </button>
              </div>
            </div>
          )}

          {isLoading ? (
            Array.from({ length: 3 }).map((_, index) => (
              <div
                key={index}
                className="rounded-md border border-[#F1F1F4] px-4 pt-4 pb-6 animate-pulse"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-full bg-gray-300" />
                    <div className="space-y-2">
                      <div className="w-32 h-4 bg-gray-300 rounded" />
                      <div className="w-20 h-3 bg-gray-300 rounded" />
                    </div>
                  </div>
                  <div className="w-16 h-3 bg-gray-300 rounded" />
                </div>
                <div className="mt-6 space-y-2">
                  <div className="w-full h-4 bg-gray-300 rounded" />
                  <div className="w-5/6 h-4 bg-gray-300 rounded" />
                  <div className="w-4/6 h-4 bg-gray-300 rounded" />
                </div>
              </div>
            ))
          ) : allActivities.length === 0 ? (
            <p className="text-center text-gray-500 py-8">Nenhuma atividade encontrada.</p>
          ) : (
            allActivities.slice(0, visibleActivities).map((activity) => {
              const imgs = processActivityImages(activity);
              return (
                <div
                  id={`activity-${activity.id}`}
                  key={activity.id}
                  className="rounded-md border border-[#F1F1F4] px-4 pt-4 pb-6"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <img
                        src={`${baseURL}/docs/images/user/perfil/${activity.photographer?.user?.perfile_picture}`}
                        alt="Imagem do fotógrafo"
                        className="rounded-full w-12 h-12 border border-[#F1F1F4]"
                        onError={(e) => (e.currentTarget.style.visibility = "hidden")}
                      />
                      <div>
                        <p className="text-[#2E3137] font-medium mb-1">
                          {activity.photographer?.user?.name ?? "Fotógrafo"}
                        </p>
                        <p className="text-[#A8A9AE] text-sm">
                          {activity.photographer?.city ?? "Cidade"},{" "}
                          {activity.photographer?.state ?? "UF"}
                        </p>
                      </div>
                    </div>
                    <p className="text-[#A8A9AE] text-sm">
                      {activity.created_at
                        ? new Date(activity.created_at).toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                          })
                        : ""}
                    </p>
                  </div>

                  <p className="mt-6 text-[#41454E] whitespace-pre-wrap">{activity.description}</p>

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
                          onChange={(e) => handleCommentChange(activity.id, e.target.value)}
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
                          <p className="text-sm text-gray-500">Carregando comentários...</p>
                        ) : (commentsByActivity[activity.id]?.length ?? 0) === 0 ? (
                          <p className="text-sm text-gray-500">Seja o primeiro a comentar.</p>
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
                                  onError={(e) => (e.currentTarget.style.visibility = "hidden")}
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
            })
          )}

          {visibleActivities < allActivities.length && (
            <button
              onClick={loadMoreActivities}
              className="text-[#2686EA] text-sm underline cursor-pointer transition duration-300 hover:text-[#0C60B8] mt-2"
            >
              Carregar mais atividades
            </button>
          )}
        </div>
      </div>
    </main>
  );
}

export default ProfileActivit;
