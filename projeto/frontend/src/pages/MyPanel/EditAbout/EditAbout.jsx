/* eslint-disable no-unused-vars */
import { useState, useEffect, useRef } from "react";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import Input from "../../../components/Inputs/Input/Input";
import HeaderPainelPhotographer from "../../../layouts/HeaderPainelPhotographer/HeaderPainelPhotographer";
import MenuNavigationProfile from "../CreateAlbum/Components/MenuNavigationProfile/MenuNavigationProfile";
import { fetchDados, postDadosComArquivo } from "../../../utils/service/http";
import { ToastContainer, toast } from "react-toastify";
import { IoQrCode } from "react-icons/io5";
import { QRCodeCanvas } from "qrcode.react";
import "react-toastify/dist/ReactToastify.css";

function EditAbout() {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [profilePhotoPreview, setProfilePhotoPreview] = useState("");
  const [coverPhotoPreview, setCoverPhotoPreview] = useState("");
  const [user, setUser] = useState([]);
  const [showQRModal, setShowQRModal] = useState(false);
  const qrRef = useRef();

  const userId = localStorage.getItem("userId");
  const photographerId = localStorage.getItem("photographerId");
  const baseURL = import.meta.env.VITE_BASE_URL;
  const baseURLPerfil = import.meta.env.VITE_BASE_URL_PERFIL;

  const profileURL = `${baseURLPerfil}/albuns/${photographerId}`;

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
    reset,
  } = useForm({
    defaultValues: {
      about: "",
      city: "",
      state: "",
      instagram: "",
      facebook: "",
      whatsapp: "",
      linkedin: "",
      youtube: "",
      email: localStorage.getItem("userEmail") || "",
      profilePhoto: null,
      coverPhoto: null,
    },
  });

  const downloadQRCode = () => {
    const canvas = qrRef.current.querySelector("canvas");
    const pngUrl = canvas
      .toDataURL("image/png")
      .replace("image/png", "image/octet-stream");
    const downloadLink = document.createElement("a");
    downloadLink.href = pngUrl;
    downloadLink.download = "qr-code.png";
    document.body.appendChild(downloadLink);
    downloadLink.click();
    document.body.removeChild(downloadLink);
  };

  const shareProfile = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: "Confira meu perfil!",
          url: profileURL,
        });
      } catch {
        toast.error("Não foi possível compartilhar.");
      }
    } else {
      toast.info("Compartilhamento não suportado nesse navegador.");
    }
  };

  useEffect(() => {
    if (!photographerId) {
      navigate("/entrar");
      return;
    }

    const savedData = localStorage.getItem("profileEditData");
    if (savedData) {
      const parsedData = JSON.parse(savedData);
      reset({
        ...parsedData,
        email: localStorage.getItem("userEmail") || "",
        profilePhoto: null,
        coverPhoto: null,
      });
      if (parsedData.profilePhotoUrl)
        setProfilePhotoPreview(parsedData.profilePhotoUrl);
      if (parsedData.coverPhotoUrl)
        setCoverPhotoPreview(parsedData.coverPhotoUrl);
    }
  }, [reset, photographerId, navigate]);

  useEffect(() => {
    const fetchProfileData = async () => {
      try {
        setIsLoading(true);
        const response = await fetchDados(`/photographer/${userId}`);
        const data = response.photographer;
        const socialLinksObj = {};

        data.social_links?.forEach((link) => {
          socialLinksObj[link.platform] = link.url;
        });

        reset({
          about: data.about || "",
          city: data.city || "",
          state: data.state || "",
          instagram: socialLinksObj.instagram || "",
          facebook: socialLinksObj.facebook || "",
          whatsapp: socialLinksObj.whatsapp || "",
          linkedin: socialLinksObj.linkedin || "",
          youtube: socialLinksObj.youtube || "",
          email: data.user?.email || localStorage.getItem("userEmail") || "",
          profilePhoto: null,
          coverPhoto: null,
        });

        setUser(data);

        if (data.user?.profilePhoto) {
          setProfilePhotoPreview(
            `${baseURL}/docs/images/user/perfil/${data.user.profilePhoto}`
          );
        }

        if (data.cover) {
          setCoverPhotoPreview(`${baseURL}/docs/images/cover/${data.cover}`);
        }
      } finally {
        setIsLoading(false);
      }
    };

    fetchProfileData();
  }, [userId, reset, baseURL]);

  const handleFileChange = (e, fieldName) => {
    const file = e.target.files[0];
    if (!file) return;

    const previewUrl = URL.createObjectURL(file);
    if (fieldName === "profilePhoto") {
      setProfilePhotoPreview(previewUrl);
    } else if (fieldName === "coverPhoto") {
      setCoverPhotoPreview(previewUrl);
    }

    setValue(fieldName, file, { shouldValidate: true });
  };

  const onSubmit = async (data) => {
    try {
      setIsLoading(true);
      const formData = new FormData();

      formData.append("about", data.about);
      formData.append("city", data.city);
      formData.append("state", data.state);

      const socialLinks = [
        { platform: "instagram", url: data.instagram },
        { platform: "facebook", url: data.facebook },
        { platform: "whatsapp", url: data.whatsapp },
        { platform: "linkedin", url: data.linkedin },
        { platform: "youtube", url: data.youtube },
      ].filter((social) => social.url);

      formData.append("socialLinks", JSON.stringify(socialLinks));

      if (data.profilePhoto instanceof File) {
        formData.append("profilePhoto", data.profilePhoto);
      }

      if (data.coverPhoto instanceof File) {
        formData.append("coverPhoto", data.coverPhoto);
      }

      await postDadosComArquivo("photographer/edit", formData);

      toast.success("Perfil atualizado com sucesso!");

      const dataToSave = {
        about: data.about,
        city: data.city,
        state: data.state,
        instagram: data.instagram,
        facebook: data.facebook,
        whatsapp: data.whatsapp,
        linkedin: data.linkedin,
        youtube: data.youtube,
        profilePhotoUrl: profilePhotoPreview,
        coverPhotoUrl: coverPhotoPreview,
      };

      localStorage.setItem("profileEditData", JSON.stringify(dataToSave));
    } catch {
      toast.error("Ocorreu um erro ao atualizar o perfil. Tente novamente.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <HeaderPainelPhotographer />
      <main className="container mx-auto px-6 mt-[138px] mb-16">
        <div className="mb-8">
          <p className="text-xl md:text-2xl text-[#2E3137] font-medium">
            Editar Perfil Público
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[1fr_3fr] gap-[30px]">
          <MenuNavigationProfile />

          <div className="border rounded-md border-[#F1F1F4] shadow-md">
            <div className="border-b border-b-[#F1F1F4] py-5 px-4 flex items-center justify-between">
              <p className="text-[#2E3137] font-semibold md:text-lg">Sobre</p>
              <button
                onClick={() => setShowQRModal(true)}
                className="border border-[#333] text-[#333] px-6 py-3 rounded-md hover:bg-[#33333318] transition flex items-center gap-2.5 cursor-pointer"
              >
                <IoQrCode className="text-xl" />
                <span>Compartilhar perfil</span>
              </button>
            </div>

            <form className="px-4 py-6" onSubmit={handleSubmit(onSubmit)}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                <div>
                  <label className="text-[#676A71] mb-1.5 block">
                    Foto de Capa
                  </label>
                  {coverPhotoPreview && (
                    <img
                      src={coverPhotoPreview}
                      alt="Capa"
                      className="mb-3 w-full h-32 object-cover rounded-md"
                    />
                  )}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleFileChange(e, "coverPhoto")}
                    className="block w-full text-sm text-gray-500 file:py-2 file:px-4 file:rounded-md file:border-0 file:bg-[#2686EA] file:text-white hover:file:bg-[#0C60B8]"
                  />
                </div>
                <div>
                  <label className="text-[#676A71] mb-1.5 block">
                    Foto de Perfil
                  </label>
                  {profilePhotoPreview && (
                    <img
                      src={profilePhotoPreview}
                      alt="Perfil"
                      className="mb-3 w-32 h-32 object-cover rounded-full"
                    />
                  )}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleFileChange(e, "profilePhoto")}
                    className="block w-full text-sm text-gray-500 file:py-2 file:px-4 file:rounded-md file:border-0 file:bg-[#2686EA] file:text-white hover:file:bg-[#0C60B8]"
                  />
                </div>
              </div>

              <label className="text-[#676A71] mb-1.5 block">Descrição</label>
              <textarea
                {...register("about")}
                placeholder="Digite sua descrição"
                className="border border-[#BDBDBD80] rounded-md p-3 text-[#333] w-full resize-none h-[140px]"
              />

              <div className="grid grid-cols-1 lg:grid-cols-5 gap-5 mt-6">
                <Input
                  label="Instagram"
                  type="url"
                  {...register("instagram")}
                />
                <Input label="Facebook" type="url" {...register("facebook")} />
                <Input label="Whatsapp" type="url" {...register("whatsapp")} />
                <Input label="Linkedin" type="url" {...register("linkedin")} />
                <Input label="YouTube" type="url" {...register("youtube")} />
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 mt-6">
                <Input label="Cidade" type="text" {...register("city")} />
                <Input label="Estado" type="text" {...register("state")} />
                <Input
                  label="Email"
                  type="email"
                  disabled
                  {...register("email")}
                />
              </div>

              <div className="flex justify-end mt-6">
                <button
                  type="submit"
                  disabled={isLoading}
                  className="bg-[#2686EA] text-white px-6 py-3 rounded-md hover:bg-[#0C60B8]"
                >
                  {isLoading ? "Salvando..." : "Salvar alterações"}
                </button>
              </div>
            </form>
          </div>
        </div>
      </main>

      {showQRModal && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/50">
          <div className="bg-white p-6 rounded-lg shadow-lg w-[90%] max-w-md relative">
            <button
              onClick={() => setShowQRModal(false)}
              className="absolute top-2 right-2 text-gray-500 hover:text-black"
            >
              ✕
            </button>
            <h2 className="text-lg font-semibold text-center mb-4">
              QR Code do Perfil
            </h2>
            <div className="flex justify-center mb-4" ref={qrRef}>
              <QRCodeCanvas value={profileURL} size={200} />
            </div>
            <div className="flex gap-4 justify-center">
              <button
                onClick={shareProfile}
                className="bg-[#2686EA] text-white px-4 py-2 rounded hover:bg-[#0C60B8]"
              >
                Compartilhar
              </button>
              <button
                onClick={downloadQRCode}
                className="bg-gray-300 text-black px-4 py-2 rounded hover:bg-gray-400"
              >
                Baixar QR
              </button>
            </div>
          </div>
        </div>
      )}

      <ToastContainer position="top-right" autoClose={3000} hideProgressBar />
    </>
  );
}

export default EditAbout;
