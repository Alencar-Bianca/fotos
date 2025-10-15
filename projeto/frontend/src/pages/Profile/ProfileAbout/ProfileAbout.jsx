import { useState, useEffect } from "react";
import AlbumCoverPhotographer from "../../../components/AlbumCoverPhotographer/AlbumCoverPhotographer";
import MenuNavigation from "../../../components/MenuNavigation/MenuNavigation";
import {
  FaInstagram,
  FaFacebookF,
  FaYoutube,
  FaWhatsapp,
} from "react-icons/fa";
import { FaLinkedinIn } from "react-icons/fa6";
import { IoLocationOutline } from "react-icons/io5";
import { MdOutlineEmail } from "react-icons/md";
import { useParams } from "react-router-dom";
import { fetchDados } from "../../../utils/service/http";

function ProfileAbout() {
  const { id } = useParams();
  const [userData, setUserData] = useState({
    about: "",
    city: "",
    state: "",
    email: "",
    instagram: "",
    facebook: "",
    youtube: "",
    linkedin: "",
    whatsapp: "",
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!id) {
      setLoading(false);
      return;
    }

    const fetchProfile = async () => {
      try {
        const response = await fetchDados(`/photographer/by-id/${id}`);
        const photographer = response?.photographer || {};

        const socialLinks = {};
        (photographer.social_links || []).forEach((link) => {
          if (link.platform && link.url) {
            socialLinks[link.platform.toLowerCase()] = link.url;
          }
        });

        setUserData({
          about: photographer.about || "",
          city: photographer.city || "",
          state: photographer.state || "",
          email: photographer.user?.email || "",
          instagram: socialLinks.instagram || "",
          facebook: socialLinks.facebook || "",
          youtube: socialLinks.youtube || "",
          linkedin: socialLinks.linkedin || "",
          whatsapp: socialLinks.whatsapp || "",
        });
        setLoading(false);
      } catch (error) {
        console.error("Erro ao buscar perfil:", error);
        setError("Erro ao buscar perfil.");
        setLoading(false);
      }
    };

    fetchProfile();
  }, [id]);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="w-12 h-12 border-4 border-[#FF0099] border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (error) {
    return <div className="container mx-auto p-6 text-red-500">{error}</div>;
  }

  return (
    <main className="container mx-auto mb-20">
      <AlbumCoverPhotographer userId={id} />
      <MenuNavigation />

      <div className="px-6 mt-6 md:mt-12 flex items-start gap-11 md:gap-[150px] flex-col md:flex-row">
        <div className="w-full md:w-[50%]">
          <h1 className="text-[#2E3137] text-lg md:text-2xl font-semibold mb-2 md:mb-4">
            Sobre mim
          </h1>
          <p className="text-[#808288] mb-6 md:mb-12 w-full max-w-[690px] break-words">
            {userData.about}
          </p>

          <div className="space-y-4">
            {(userData.city || userData.state) && (
              <p className="flex items-center gap-2">
                <IoLocationOutline className="text-2xl text-[#41454E]" />
                <span className="text-[#41454E]">
                  {userData.city && userData.state
                    ? `${userData.city}, ${userData.state}`
                    : userData.city || userData.state}
                </span>
              </p>
            )}

            {userData.email && (
              <p className="flex items-center gap-2">
                <MdOutlineEmail className="text-2xl text-[#41454E]" />
                <span className="text-[#41454E]">{userData.email}</span>
              </p>
            )}
          </div>
        </div>

        <div className="w-fullmd:w-[30%]">
          <h2 className="text-[#2E3137] text-lg md:text-2xl font-semibold mb-2 md:mb-4">
            Redes Sociais
          </h2>
          <div className="flex items-center gap-3">
            {userData.instagram && (
              <a
                href={
                  userData.instagram.includes("://")
                    ? userData.instagram
                    : `https://${userData.instagram}`
                }
                target="_blank"
                rel="noopener noreferrer"
                className="border border-[#EFEFEF] rounded-lg p-2.5 md:p-3.5 w-max inline-block transition duration-300 hover:bg-[#ff009927] hover:border-[#FF0099]"
              >
                <FaInstagram className="text-2xl text-[#FF0099]" />
              </a>
            )}

            {userData.facebook && (
              <a
                href={
                  userData.facebook.includes("://")
                    ? userData.facebook
                    : `https://${userData.facebook}`
                }
                target="_blank"
                rel="noopener noreferrer"
                className="border border-[#EFEFEF] rounded-lg p-2.5 md:p-3.5 w-max inline-block transition duration-300 hover:bg-[#0278e627] hover:border-[#0277E6]"
              >
                <FaFacebookF className="text-2xl text-[#0277E6]" />
              </a>
            )}

            {userData.youtube && (
              <a
                href={
                  userData.youtube.includes("://")
                    ? userData.youtube
                    : `https://${userData.youtube}`
                }
                target="_blank"
                rel="noopener noreferrer"
                className="border border-[#EFEFEF] rounded-lg p-2.5 md:p-3.5 w-max inline-block transition duration-300 hover:bg-[#ff3e651f] hover:border-[#FF3E66]"
              >
                <FaYoutube className="text-2xl text-[#FF3E66]" />
              </a>
            )}

            {userData.linkedin && (
              <a
                href={
                  userData.linkedin.includes("://")
                    ? userData.linkedin
                    : `https://${userData.linkedin}`
                }
                target="_blank"
                rel="noopener noreferrer"
                className="border border-[#EFEFEF] rounded-lg p-2.5 md:p-3.5 w-max inline-block transition duration-300 hover:bg-[#359cfd15] hover:border-[#359CFD]"
              >
                <FaLinkedinIn className="text-2xl text-[#359CFD]" />
              </a>
            )}

            {userData.whatsapp && (
              <a
                href={
                  userData.whatsapp.includes("://")
                    ? userData.whatsapp
                    : `https://wa.me/${userData.whatsapp}`
                }
                target="_blank"
                rel="noopener noreferrer"
                className="border border-[#EFEFEF] rounded-lg p-2.5 md:p-3.5 w-max inline-block transition duration-300 hover:bg-[#25D36627] hover:border-[#25D366]"
              >
                <FaWhatsapp className="text-2xl text-[#25D366]" />
              </a>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}

export default ProfileAbout;
