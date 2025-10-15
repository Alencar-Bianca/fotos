import { FaInstagram, FaFacebookF, FaYoutube } from "react-icons/fa";
import { FaLinkedinIn } from "react-icons/fa6";
import logo from "../../assets/logo.png";

function Footer() {
  return (
    <footer className="border-t border-t-[#ECECED]">
      <div className="container mx-auto px-6 flex items-start flex-col lg:flex-row gap-16 lg:gap-28 mt-16 mb-20">
        <div>
          <div>
            <a href="/" className="Logo do Kerofoto">
              <img src={logo} alt="Logo do Kerofoto" className="w-16" />
            </a>
            <p className="text-[#7B7B7B] mt-4 w-full max-w-[550px] leading-7">
              Kero Foto é a plataforma ideal para quem quer comprar ou vender fotos com segurança e praticidade. Aqui, fotógrafos profissionais e amadores podem expor seus trabalhos, enquanto clientes encontram imagens exclusivas para seus projetos, eventos ou memórias especiais. Tudo isso com navegação simples, visualização rápida e compra instantânea.
            </p>
          </div>

          <div>
            <h4 className="text-xl text-[#262626] font-bold mb-6 mt-12">
              Siga-nos
            </h4>

            <div className="flex items-center gap-3">
              <a
                href="/"
                className="border border-[#EFEFEF] rounded-lg p-3.5 w-max inline-block transition duration-300 hover:bg-[#ff009927] hover:border-[#FF0099]"
              >
                <FaInstagram className="text-2xl text-[#FF0099]" />
              </a>
              <a
                href="/"
                className="border border-[#EFEFEF] rounded-lg p-3.5 w-max inline-block transition duration-300 hover:bg-[#0278e627] hover:border-[#0277E6]"
              >
                <FaFacebookF className="text-2xl text-[#0277E6]" />
              </a>
              <a
                href="/"
                className="border border-[#EFEFEF] rounded-lg p-3.5 w-max inline-block transition duration-300 hover:bg-[#ff3e651f] hover:border-[#FF3E66]"
              >
                <FaYoutube className="text-2xl text-[#FF3E66]" />
              </a>
              <a
                href="/"
                className="border border-[#EFEFEF] rounded-lg p-3.5 w-max inline-block transition duration-300 hover:bg-[#359cfd15] hover:border-[#359CFD]"
              >
                <FaLinkedinIn className="text-2xl text-[#359CFD]" />
              </a>
            </div>
          </div>
        </div>

        <div className="flex items-start flex-col lg:flex-row gap-10 lg:gap-24">
          <nav>
            <h4 className="text-lg text-[#262626] font-bold mb-5 pl-2">
              Navegação
            </h4>
            <ul>
              <li>
                <a
                  href="/"
                  className="text-[#7B7B7B] p-2 my-1 inline-block transition duration-300 hover:text-[#3f3f3f]"
                >
                  Início
                </a>
              </li>
              <li>
                <a
                  href="/fotografos"
                  className="text-[#7B7B7B] p-2 my-1 inline-block transition duration-300 hover:text-[#3f3f3f]"
                >
                  Fotográfos
                </a>
              </li>
            </ul>
          </nav>
          <nav>
            <h4 className="text-lg text-[#262626] font-bold mb-5 pl-2">
              Nossos Serviços
            </h4>
            <ul>
              <li>
                <a
                  href="/buscar-foto"
                  className="text-[#7B7B7B] p-2 inline-block transition duration-300 hover:text-[#3f3f3f]"
                >
                  Buscar fotos
                </a>
              </li>
              <li>
                <a
                  href="/todos-eventos"
                  className="text-[#7B7B7B] p-2 my-1 inline-block transition duration-300 hover:text-[#3f3f3f]"
                >
                  Eventos
                </a>
              </li>
            </ul>
          </nav>
          <nav>
            <h4 className="text-lg text-[#262626] font-bold mb-5 pl-2">
              Empresa
            </h4>
            <ul>
              <li>
                <a
                  href="/sobre-nos"
                  className="text-[#7B7B7B] p-2 inline-block transition duration-300 hover:text-[#3f3f3f]"
                >
                  Quem somos
                </a>
              </li>
              <li>
                <a
                  href="/termos"
                  className="text-[#7B7B7B] p-2 my-1 inline-block transition duration-300 hover:text-[#3f3f3f]"
                >
                  Termos de uso
                </a>
              </li>
              <li>
                <a
                  href="/politica-de-privacidade"
                  className="text-[#7B7B7B] p-2 inline-block transition duration-300 hover:text-[#3f3f3f]"
                >
                  Política de privacidade
                </a>
              </li>
            </ul>
          </nav>
        </div>
      </div>

      <div className="border-t border-t-[#ECECED]">
        <p className="text-lg w-full text-center py-7">
          <span className="text-[#00A1FF]">Kero Foto </span>
          <span className="text-[#7B7B7B]">
            - © 2025 Todos os direitos reservados
          </span>
        </p>
      </div>
    </footer>
  );
}

export default Footer;
