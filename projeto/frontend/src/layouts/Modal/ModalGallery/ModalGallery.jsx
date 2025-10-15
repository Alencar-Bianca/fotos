/* eslint-disable react/prop-types */

import { useState } from "react";

import { FaTimes } from "react-icons/fa";
import { LuShoppingCart } from "react-icons/lu";
import { IoSend } from "react-icons/io5";
import Button from "../../../components/Button/Button";
import comment1 from "../../../assets/comment1.png";
import { postDados } from "../../../utils/service/http";

function ModalGallery({ isOpen, onClose, photoData }) {
  const [comment, setComment] = useState("");

  if (!isOpen || !photoData) return null;

  const baseURL = import.meta.env.VITE_BASE_URL;

  const handleSendCommentActivity = async () => {
    if (!comment.trim()) return;

    try {
      const response = await postDados(
        `/activities/activity/comment`,
        { activity_id: photoData.user.activity_id, comment: comment.trim() },
        true
      );

      const data = response;

      if (data.success) {
        setComment("");
        photoData.user.comentarios = [
          data.comment,
          ...photoData.user.comentarios,
        ];
      } else {
        console.error("Erro ao comentar:", data.message);
      }
    } catch (error) {
      console.error("Erro na requisição:", error);
    }
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center z-50 p-4">
      <div
        className="absolute inset-0 bg-[#0000003a] bg-opacity-50"
        onClick={onClose}
      ></div>

      <div
        className="flex flex-col md:flex-row relative bg-white rounded-xl overflow-hidden w-full max-w-[95%] sm:max-w-[90%] xl:max-w-[1200px] h-auto max-h-[90vh] md:h-[80vh]"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute cursor-pointer p-2 top-1 right-1 z-50 text-gray-500 hover:text-gray-700 transition-colors duration-200"
        >
          <FaTimes className="text-lg" />
        </button>

        <div className="w-full md:w-[60%] lg:w-[69%]">
          <img
            src={`${baseURL}/docs/images/activities/${photoData.image}`}
            alt="Imagem de exemplo"
            className="w-full h-full object-cover max-h-[300px] md:max-h-none"
          />
        </div>

        <div className="flex-1">
          <div className="flex items-center justify-between w-full px-3 pt-3 md:px-6 md:pt-6">
            <div className="flex items-center gap-3 md:gap-4">
              <img
                src={photoData.user.avatar}
                alt={`Foto de perfil de ${photoData.user.nome}`}
                className="rounded-full w-12 h-12 md:w-14 md:h-14 object-cover border-2 border-[#C4C5C8]"
              />
              <div>
                <p className="text-[#2E3137] font-medium md:text-lg">
                  {photoData.user.nome}
                </p>
                <p className="text-[#A8A9AE] text-sm">
                  {photoData.user.cidade}, {photoData.user.estado}
                </p>
              </div>
            </div>
          </div>

          <div className="mt-4 md:mt-8 h-[400px] md:h-[700px] overflow-x-auto">
            <div className="px-3 md:px-6">
              <p>Escreva um comentário abaixo</p>
              {/* <p className="text-[#24262B] text-lg md:text-xl font-medium mb-4">
                Detalhes da foto
              </p>

              <div className="flex flex-col gap-2">
                <p className="text-sm">
                  <span className="text-[#2E3137] font-medium">
                    Código da foto:{" "}
                  </span>
                  <span className="text-[#41454E]">84560084</span>
                </p>
                <p className="text-sm">
                  <span className="text-[#2E3137] font-medium">
                    Resolução:{" "}
                  </span>
                  <span className="text-[#41454E]">4.128x6.192px</span>
                </p>
                <p className="text-sm">
                  <span className="text-[#2E3137] font-medium">Tamanho: </span>
                  <span className="text-[#41454E]">12,13 MB</span>
                </p>
                <a
                  href="/"
                  className="underline text-[#2686EA] font-medium transition duration-300 hover:text-[#1365BA]"
                >
                  Acessar todos os álbuns
                </a>
              </div>

              <div className="flex items-center justify-between mt-3 md:mt-4">
                <p className="text-[#2E3137] text-2xl md:text-[28px] font-bold">
                  R$ 13,00
                </p>
                <Button
                  href="/"
                  className="text-[#353535] bg-[#FFD60A] hover:bg-[#CCAB0B] flex items-center gap-2.5"
                >
                  <LuShoppingCart className="text-lg" />
                  <span>Adicionar</span>
                </Button>
              </div> */}
            </div>

            <div className="mt-4 px-3 md:px-6">
              <div className="relative">
                <input
                  type="text"
                  placeholder="Adicionar comentário"
                  className="w-full outline-[#FFD60A] placeholder:text-[#808288] text-sm px-4 py-3.5 md:py-4 rounded-xl border border-[#C4C5C8] pr-14"
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  style={{ textOverflow: "ellipsis" }}
                />
                {comment && (
                  <button
                    onClick={handleSendCommentActivity}
                    className="absolute flex items-center justify-center right-3 top-1/2 transform -translate-y-1/2 bg-[#FFD60A] px-3 h-8 rounded-lg cursor-pointer transition duration-300 hover:bg-[#CCAB0B]"
                  >
                    <IoSend className="text-lg text-[#353535]" />
                  </button>
                )}
              </div>
            </div>

            <div>
              {photoData?.user?.comentarios?.map((comentario, index) => (
                <div key={index} className="border-b border-b-[#ECECED] py-4">
                  <div className="flex items-center justify-between w-full px-6">
                    <div className="flex items-start gap-2">
                      <img
                        src={
                          comentario?.user?.perfile_picture
                            ? `${baseURL}/docs/images/user/perfil/${comentario?.user?.perfile_picture}`
                            : comment1
                        }
                        alt="Foto de perfil"
                        className="rounded-full w-9 h-9 object-cover border-2 border-[#C4C5C8]"
                      />
                      <div>
                        <a
                          href="/"
                          className="text-[#2E3137] mb-3 block font-medium mt-1.5"
                        >
                          {comentario?.user?.name || "Usuário"}
                        </a>
                        <p className="text-[#41454E] mb-3">
                          {comentario?.comment}
                        </p>
                        <p className="text-[#A8A9AE] text-sm">
                          {new Date(comentario?.created_at).toLocaleDateString(
                            "pt-BR",
                            {
                              day: "2-digit",
                              month: "short",
                              year: "numeric",
                            }
                          )}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ModalGallery;
