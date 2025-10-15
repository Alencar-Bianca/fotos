import { useState, useEffect } from "react";
import AlbumCoverPhotographerUser from "../../../components/AlbumCoverPhotographerUser/AlbumCoverPhotographerUser";
import MenuNavigationUser from "../../../components/MenuNavigationUser/MenuNavigationUser";
import Input from "../../../components/Inputs/Input/Input";
import { useNavigate } from "react-router-dom";
import {
  fetchDados,
  postDados,
  postDadosComArquivo,
} from "../../../utils/service/http";

function ProfileInformationUser() {
  const [profilePhotoPreview, setProfilePhotoPreview] = useState(null);
  const [user, setUser] = useState([]);
  const [isSavingInfo, setIsSavingInfo] = useState(false);
  const [isSavingPassword, setIsSavingPassword] = useState(false);

  const baseURL = import.meta.env.VITE_BASE_URL;
  const navigate = useNavigate();
  const userId = localStorage.getItem("userId");

  const EditInfo = async (e) => {
    e.preventDefault();
    setIsSavingInfo(true);

    try {
      const formData = new FormData();
      formData.append("name", user.name);
      formData.append("surname", user.surname);

      const fileInput = document.getElementById("profilePhoto");
      if (fileInput && fileInput.files[0]) {
        formData.append("img", fileInput.files[0]);
      }

      const response = await postDadosComArquivo("/user/update", formData);
      console.log(response);
      alert("Perfil atualizado com sucesso!");
    } catch (error) {
      console.error("Erro ao atualizar perfil:", error);
      alert("Erro ao atualizar perfil!");
    } finally {
      setIsSavingInfo(false);
    }
  };

  const updatePassword = async (e) => {
    e.preventDefault();
    setIsSavingPassword(true);

    const currentPassword = document.getElementById("currentPassword").value;
    const newPassword = document.getElementById("newPassword").value;
    const confirmPassword = document.getElementById("confirmPassword").value;

    try {
      const payload = {
        current_password: currentPassword,
        password: newPassword,
        password_confirmation: confirmPassword,
      };

      const response = await postDados("/user/update-password", payload, true);
      console.log(response);
      alert("Senha atualizada com sucesso!");
    } catch (error) {
      console.error("Erro ao atualizar senha:", error);
      alert("Erro ao atualizar senha! " + error.response.data.error);
    } finally {
      setIsSavingPassword(false);
    }
  };

  useEffect(() => {
    const fetchActivities = async () => {
      if (!userId) {
        navigate("/entrar");
        return;
      }
      try {
        const response = await fetchDados(`/user/me`);
        setUser(response.user);
      } catch (error) {
        console.error("Erro ao buscar atividades:", error);
      }
    };
    fetchActivities();
  }, [userId, navigate, baseURL]);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      setProfilePhotoPreview(reader.result);
    };
    reader.readAsDataURL(file);
  };

  return (
    <main className="container mx-auto mb-20">
      <AlbumCoverPhotographerUser userId={userId} />
      <MenuNavigationUser />

      <div className="px-6 mt-12">
        <div className="border rounded-md border-[#F1F1F4] shadow-md">
          <div className="border-b border-b-[#F1F1F4]">
            <p className="text-[#2E3137] font-semibold md:text-lg py-5 px-4 md:py-6">
              Informações
            </p>
          </div>

          <form className="px-4 py-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              <div>
                <label
                  htmlFor="profilePhoto"
                  className="text-[#676A71] mb-1.5 block"
                >
                  Foto de Perfil
                </label>
                {profilePhotoPreview && (
                  <div className="mb-3">
                    <img
                      src={profilePhotoPreview}
                      alt="Pré-visualização do perfil"
                      className="w-32 h-32 object-cover rounded-full"
                    />
                  </div>
                )}
                <input
                  type="file"
                  id="profilePhoto"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="block w-full text-sm text-gray-500
                    file:mr-4 file:py-2 file:px-4
                    file:rounded-md file:border-0
                    file:text-sm file:font-semibold
                    file:bg-[#2686EA] file:text-white
                    hover:file:bg-[#0C60B8]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 mt-6 lg:mt-[30px]">
              <Input
                label="Nome"
                type="text"
                placeholder="Digite o seu nome"
                value={user.name || ""}
                onChange={(e) => setUser({ ...user, name: e.target.value })}
              />
              <Input
                label="Sobrenome"
                type="text"
                value={user.surname || ""}
                onChange={(e) => setUser({ ...user, surname: e.target.value })}
                placeholder="Digite o seu sobrenome"
              />
            </div>

            <div className="flex justify-end mt-8">
              <button
                type="submit"
                disabled={isSavingInfo}
                className={`w-full max-w-[240px] h-12 rounded-md text-white font-semibold transition ${
                  isSavingInfo
                    ? "bg-[#9EC7F4] cursor-not-allowed"
                    : "bg-[#2686EA] hover:bg-[#0C60B8]"
                }`}
                onClick={EditInfo}
              >
                {isSavingInfo ? "Salvando..." : "Salvar alterações"}
              </button>
            </div>
          </form>
        </div>

        <div className="border rounded-md border-[#F1F1F4] shadow-md mt-12">
          <div className="border-b border-b-[#F1F1F4]">
            <p className="text-[#2E3137] font-semibold md:text-lg py-5 px-4 md:py-6">
              Senha
            </p>
          </div>

          <form className="px-4 py-6">
            <div className="grid grid-cols-1 mt-6 lg:mt-[30px]">
              <Input
                label="Senha atual"
                type="password"
                placeholder="Digite a sua senha atual"
                id="currentPassword"
                required
              />
              <Input
                label="Senha nova"
                type="password"
                placeholder="Digite a sua senha nova"
                id="newPassword"
              />
              <Input
                label="Confirmar Senha"
                type="password"
                placeholder="Confirme sua nova senha"
                id="confirmPassword"
              />
            </div>

            <div className="flex justify-end mt-8">
              <button
                type="submit"
                disabled={isSavingPassword}
                className={`w-full max-w-[240px] h-12 rounded-md text-white font-semibold transition ${
                  isSavingPassword
                    ? "bg-[#9EC7F4] cursor-not-allowed"
                    : "bg-[#2686EA] hover:bg-[#0C60B8]"
                }`}
                onClick={updatePassword}
              >
                {isSavingPassword ? "Salvando..." : "Salvar alterações"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </main>
  );
}

export default ProfileInformationUser;
