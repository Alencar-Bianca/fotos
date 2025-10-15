import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import login1 from "../../assets/login/login1.avif";
import login2 from "../../assets/login/login2.avif";
import login3 from "../../assets/login/login3.avif";
import login4 from "../../assets/login/login4.avif";
import { postDados } from "../../utils/service/http";

function Login() {
  const loginImages = [login1, login2, login3, login4];
  const [selectedImage, setSelectedImage] = useState(login1);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const randomIndex = Math.floor(Math.random() * loginImages.length);
    setSelectedImage(loginImages[randomIndex]);
  }, []);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await postDados("/auth/login", {
        email: email,
        password: password,
      });

      console.log(response);
      if (response.success !== true) {
        setError(
          response.data.message || "Erro ao fazer login. Verifique os dados."
        );
        return;
      }

      const token = response.token;

      const userId = response.user.id;
      const userEmail = response.user.email;
      const photographerId = response.user.photographerId;

      localStorage.setItem("token", token);
      localStorage.setItem("userEmail", userEmail);
      localStorage.setItem("userId", userId);
      localStorage.setItem("photographerId", photographerId);

      navigate("/");
    } catch (err) {
      console.log("Erro ao fazer login:", err);

      if (err.response && err.response.data) {
        setError(err.response?.data?.message || "Erro ao fazer login.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen w-full overflow-auto">
      <div className="hidden lg:block lg:w-1/2 xl:w-2/3 min-h-screen sticky top-0">
        <img
          src={selectedImage}
          alt="Imagem de exemplo"
          className="w-full h-full object-cover"
        />
      </div>

      <div className="flex-grow flex items-center justify-center px-7">
        <div className="w-full max-w-[400px]">
          <div>
            <h1 className="text-[#383C42] font-semibold text-4xl mb-3">
              Login
            </h1>
            <p className="text-[#7A838E] w-full max-w-[380px]">
              Insira os dados que você usou no processo de cadastro.
            </p>
          </div>

          <form className="mt-12" onSubmit={handleLogin}>
            <div className="mb-6">
              <label
                htmlFor="email"
                className="block text-sm text-[#7A838E] mb-1.5"
              >
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Digite seu email"
                id="email"
                className="rounded-md border border-[#BDBDBD80] w-full p-3 outline-[#FFD60A]"
                required
              />
            </div>
            <div>
              <label
                htmlFor="password"
                className="block text-sm text-[#7A838E] mb-1.5"
              >
                Senha
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Digite sua senha"
                id="password"
                className="rounded-md border border-[#BDBDBD80] w-full p-3 outline-[#FFD60A]"
                required
              />
              <div className="flex items-end justify-end">
                <a
                  href="/redefinir-senha"
                  className="text-sm relative text-[#2686EA] py-1 mt-1.5 inline-block after:content-[''] after:absolute after:left-0 after:bottom-0 after:h-[2px] after:w-0 after:bg-[#2686EA] after:transition-all after:duration-300 hover:after:w-full"
                >
                  Esqueceu a senha?
                </a>
              </div>
            </div>

            {error && <div className="text-red-500 text-sm mt-4">{error}</div>}

            <button
              type="submit"
              className="text-[#E6F4F0] font-semibold py-[13px] rounded-md w-full bg-[#2686EA] mt-12 cursor-pointer transition duration-300 hover:bg-[#0D61B8]"
            >
              {loading ? "Entrando..." : "Entrar"}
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

export default Login;
