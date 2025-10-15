/* eslint-disable no-unused-vars */
import { useEffect, useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { MdKeyboardArrowLeft } from "react-icons/md";
import login1 from "../../assets/login/login1.avif";
import login2 from "../../assets/login/login2.avif";
import login3 from "../../assets/login/login3.avif";
import login4 from "../../assets/login/login4.avif";
import { postDados } from "../../utils/service/http";

function ResetPassword() {
const { token } = useParams(); 

  const loginImages = [login1, login2, login3, login4];
  const [selectedImage, setSelectedImage] = useState(login1);

  const [password, setPassword] = useState("");
  const [passwordConfirm, setPasswordConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const navigate = useNavigate();

  useEffect(() => {
    const randomIndex = Math.floor(Math.random() * loginImages.length);
    setSelectedImage(loginImages[randomIndex]);
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");
    setError("");

    try {
      const response = await postDados(`/auth/reset-password`, {
        token,
        password,
        password_confirmation: passwordConfirm,
      });

      if (response.success == true) {
        setSuccess(true);
        setMessage("Senha redefinida com sucesso. Você já pode fazer login.");

        setTimeout(() => {
          navigate("/entrar");
        }, 2000);
      }
    } catch (err) {
      setSuccess(false);
      if (err.response?.data?.message) {
        setError(err.response.data.message);
      } else {
        setError("Erro ao redefinir a senha. Tente novamente.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex h-screen w-full">
      <div className="w-full max-w-[1185px] hidden lg:flex">
        <img
          src={selectedImage}
          alt="Imagem de exemplo"
          className="object-cover"
        />
      </div>

      <div className="flex-grow flex items-center justify-center px-7">
        <div className="w-full max-w-[400px]">
          <div className="mb-12 lg:mb-24 flex items-center gap-0.5">
            <MdKeyboardArrowLeft className="text-[#7A838E] text-2xl" />
            <a href="/" className="text-sm text-[#7A838E] font-normal">
              Voltar
            </a>
          </div>

          <div>
            <h1 className="text-[#383C42] font-semibold text-4xl mb-3">
              Redefinir senha
            </h1>
            <p className="text-[#7A838E] w-full max-w-[380px]">
              Digite sua nova senha abaixo. Ela substituirá a anterior.
            </p>
          </div>

          <form className="mt-12" onSubmit={handleSubmit}>
            <div className="mb-5">
              <label
                htmlFor="password"
                className="block text-sm text-[#7A838E] mb-1.5"
              >
                Nova senha
              </label>
              <input
                type="password"
                id="password"
                placeholder="Digite a nova senha"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="rounded-md border border-[#BDBDBD80] w-full p-3 outline-[#FFD60A]"
                required
              />
            </div>

            <div>
              <label
                htmlFor="passwordConfirm"
                className="block text-sm text-[#7A838E] mb-1.5"
              >
                Confirmar nova senha
              </label>
              <input
                type="password"
                id="passwordConfirm"
                placeholder="Confirme a nova senha"
                value={passwordConfirm}
                onChange={(e) => setPasswordConfirm(e.target.value)}
                className="rounded-md border border-[#BDBDBD80] w-full p-3 outline-[#FFD60A]"
                required
              />
            </div>

            {error && <p className="text-red-500 mt-2">{error}</p>}
            {success && <p className="text-green-600 mt-2">{message}</p>}

            <button
              type="submit"
              className="text-[#E6F4F0] font-semibold py-[13px] rounded-md w-full bg-[#2686EA] cursor-pointer transition duration-300 hover:bg-[#0D61B8] mt-6"
            >
              {loading ? "Salvando..." : "Redefinir senha"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default ResetPassword;
