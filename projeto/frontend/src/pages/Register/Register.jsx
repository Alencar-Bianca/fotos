import { useEffect, useState } from "react";
import login1 from "../../assets/login/login1.avif";
import login2 from "../../assets/login/login2.avif";
import login3 from "../../assets/login/login3.avif";
import login4 from "../../assets/login/login4.avif";
import { MdKeyboardArrowLeft } from "react-icons/md";
import { useNavigate } from "react-router-dom";
import { postDados } from "../../utils/service/http";

function Register() {
  const navigate = useNavigate();
  const loginImages = [login1, login2, login3, login4];
  const [selectedImage, setSelectedImage] = useState(login1);
  const [formData, setFormData] = useState({
    name: "",
    surname: "",
    email: "",
    password: "",
    isPhotographer: false,
  });

  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    const randomIndex = Math.floor(Math.random() * loginImages.length);
    setSelectedImage(loginImages[randomIndex]);
  }, []);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prevData) => ({
      ...prevData,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const payload = {
      name: formData.name,
      surname: formData.surname,
      email: formData.email,
      password: formData.password,
      role: formData.isPhotographer ? 3 : 2,
    };

    try {
      const response = await postDados("/auth/register", payload);

      if (response.success === true) {
        const token = response.token;
        const userId = response.user.id;
        const userEmail = response.user.email;
        const photographerId = response.user.photographerId;

        localStorage.setItem("token", token);
        localStorage.setItem("userEmail", userEmail);
        localStorage.setItem("userId", userId);
        localStorage.setItem("photographerId", photographerId);

        setSuccess(true);
        setError(null);

        navigate("/");
      } else {
        setSuccess(false);
        setError(
          response.data?.message || "Erro ao cadastrar. Verifique os dados."
        );
      }
    } catch (err) {
      setSuccess(false);
      setError(
        err.response?.data?.message || "Erro ao cadastrar. Verifique os dados."
      );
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

      <div className="w-full lg:w-1/2 xl:w-1/3 py-12 px-4 sm:px-6 lg:px-8 overflow-y-auto">
        <div className="max-w-md mx-auto">
          <a
            href="/"
            className="text-sm text-[#7A838E] font-normal mb-8 lg:mb-12 flex items-center gap-0.5"
          >
            <MdKeyboardArrowLeft className="text-[#7A838E] text-2xl" />
            <span>Voltar</span>
          </a>

          <div className="mb-8">
            <h1 className="text-[#383C42] font-semibold text-3xl sm:text-4xl mb-3">
              Criar Conta
            </h1>
            <p className="text-[#7A838E]">
              Com um cadastro simples e rápido, você terá acesso imediato a
              uma plataforma inovadora.
            </p>
          </div>

          <form className="mb-8" onSubmit={handleSubmit}>
            <div className="mb-6">
              <label
                htmlFor="name"
                className="block text-sm text-[#7A838E] mb-1.5"
              >
                Nome
              </label>
              <input
                type="text"
                name="name"
                placeholder="Digite seu nome"
                id="name"
                value={formData.name}
                onChange={handleChange}
                className="rounded-md border border-[#BDBDBD80] w-full p-3 outline-[#FFD60A]"
                required
              />
            </div>
            <div className="mb-6">
              <label
                htmlFor="surname"
                className="block text-sm text-[#7A838E] mb-1.5"
              >
                Sobrenome
              </label>
              <input
                type="text"
                name="surname"
                placeholder="Digite seu sobrenome"
                id="surname"
                value={formData.surname}
                onChange={handleChange}
                className="rounded-md border border-[#BDBDBD80] w-full p-3 outline-[#FFD60A]"
                required
              />
            </div>
            <div className="mb-6">
              <label
                htmlFor="email"
                className="block text-sm text-[#7A838E] mb-1.5"
              >
                Email
              </label>
              <input
                type="email"
                name="email"
                placeholder="Digite seu email"
                id="email"
                value={formData.email}
                onChange={handleChange}
                className="rounded-md border border-[#BDBDBD80] w-full p-3 outline-[#FFD60A]"
                required
              />
            </div>
            <div className="mb-6">
              <label
                htmlFor="password"
                className="block text-sm text-[#7A838E] mb-1.5"
              >
                Senha
              </label>
              <input
                type="password"
                name="password"
                placeholder="Digite sua senha"
                id="password"
                value={formData.password}
                onChange={handleChange}
                className="rounded-md border border-[#BDBDBD80] w-full p-3 outline-[#FFD60A]"
                required
              />
            </div>
            <div className="mt-6">
              <label
                htmlFor="isPhotographer"
                className="text-sm text-[#7A838E] mb-1.5 cursor-pointer flex items-center"
              >
                <input
                  type="checkbox"
                  name="isPhotographer"
                  id="isPhotographer"
                  value={formData.isPhotographer}
                  onChange={handleChange}
                  className="mr-3"
                />
                <span>Sou fotógrafo</span>
              </label>
            </div>

            {error && <p className="text-red-500 mt-4">{error}</p>}
            {success && (
              <p className="text-green-600 font-medium mt-4">
                Cadastro realizado com sucesso!
              </p>
            )}

            <button
              type="submit"
              className="text-[#E6F4F0] font-semibold py-[13px] rounded-md w-full bg-[#2686EA] mt-8 cursor-pointer transition duration-300 hover:bg-[#0D61B8]"
            >
              Cadastrar
            </button>
          </form>

          <div>
            <p className="text-center text-[#7A838E] text-sm mb-3">
              Já tem uma conta?
            </p>
            <a
              href="/entrar"
              className="text-[#2686EA] border border-[#BDBDBD80] py-[13px] rounded-md w-full cursor-pointer transition duration-300 hover:bg-[#f3f3f3] block hover:border-[#f3f3f3] text-center font-semibold"
            >
              Entrar
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Register;
