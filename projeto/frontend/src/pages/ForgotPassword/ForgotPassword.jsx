/* eslint-disable no-unused-vars */
import { useEffect, useState } from "react";
import axios from "axios";
import login1 from "../../assets/login/login1.avif";
import login2 from "../../assets/login/login2.avif";
import login3 from "../../assets/login/login3.avif";
import login4 from "../../assets/login/login4.avif";
import { MdKeyboardArrowLeft } from "react-icons/md";
import { postDados } from "../../utils/service/http";

function ForgotPassword() {
  const loginImages = [login1, login2, login3, login4];
  const [selectedImage, setSelectedImage] = useState(login1);

  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");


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
      const response = await postDados(`/auth/forgot-password`, { email: email})
      
      
      setSuccess(true);
      if (response.status === 200) {
        setMessage("Um link de redefinição foi enviado para seu e-mail.");
      }
    } catch (err) {
      setSuccess(false);
      if (err.response) {
        setError(err.response.data.message) ||
          "Erro ao enviar e-mail de recuperação.";
      } else {
        setError("Erro ao conectar com o servidor");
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
              Esqueci minha senha
            </h1>
            <p className="text-[#7A838E] w-full max-w-[380px]">
              Insira abaixo o e-mail que você utilizou para criar sua conta.
              Enviaremos um link de redefinição de senha para o e-mail
              informado.
            </p>
          </div>

          <form className="mt-12" onSubmit={handleSubmit}>
            <div>
              <label
                htmlFor="email"
                className="block text-sm text-[#7A838E] mb-1.5"
              >
                Email
              </label>
              <input
                type="email"
                placeholder="Digite seu email"
                id="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="rounded-md border border-[#BDBDBD80] w-full p-3 outline-[#FFD60A]"
                required
              />
            </div>

            {error && <p className="text-red-500 mt-1">{error}</p>}
            {success && (
              <p className="text-green-600 font-medium mt-1">
                Um link de redefinição foi enviado para seu e-mail.
              </p>
            )}

            <button
              type="submit"
              className="text-[#E6F4F0] font-semibold py-[13px] rounded-md w-full bg-[#2686EA] cursor-pointer transition duration-300 hover:bg-[#0D61B8] mt-6"
            >
              {loading ? "Enviando..." : "Enviar"}
            </button>
          </form>

          <div className="mt-12">
            <p className="text-center text-[#7A838E] text-sm mb-3">
              Não tem uma conta?
            </p>
            <a
              href="/cadastrar"
              className="text-[#2686EA] border border-[#BDBDBD80] py-[13px] rounded-md w-full cursor-pointer transition duration-300 hover:bg-[#f3f3f3] block hover:border-[#f3f3f3] text-center font-semibold"
            >
              Cadastrar
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ForgotPassword;
