import photographer1 from "../../../../assets/photographer1.png";
import photographer2 from "../../../../assets/photographer2.png";
import photographer3 from "../../../../assets/photographer3.jpg";

const photographers = [
  {
    id: 1,
    nome: "Lucas Moretti",
    cidade: "São Paulo",
    estado: "SP",
    feedback: '"Encontrei na plataforma a solução ideal para vender minhas fotos de forma prática e profissional. Meus clientes elogiam muito a facilidade de compra!"',
    nota: "5.0",
    fotoPerfil: photographer1,
  },
  {
    id: 2,
    nome: "Ana Bavilacqua",
    cidade: "Rio de Janeiro",
    estado: "RJ",
    feedback: '"Agora posso vender minhas fotos com muito mais organização e sem burocracia. A experiência para o cliente é incrível e super intuitiva!"',
    nota: "5.0",
    fotoPerfil: photographer2,
  },
  {
    id: 3,
    nome: "Rafael Montana",
    cidade: "Belo Horizonte",
    estado: "MG",
    feedback: '"A plataforma transformou a forma como vendo minhas fotos. É simples, rápida e meus clientes adoram navegar por ela!"',
    nota: "5.0",
    fotoPerfil: photographer3,
  },
]

function Feedback() {
  return (
    <section className="container mx-auto px-6 mb-28">
      <div className="flex items-center justify-center flex-col gap-4 mb-16">
        <h3 className="text-[#2E3137] text-2xl md:text-[32px] font-semibold">
          O que estão dizendo?
        </h3>
        <p className="text-[#676A71] w-full max-w-[580px] text-center">
          Seja para expor seu trabalho ou comprar fotos incríveis, nossa
          plataforma conecta talentos e apaixonados por fotografia em um só
          lugar, compartilhando suas histórias e experiências. Veja o que eles
          têm a dizer!
        </p>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-7">
        {photographers.map((photographer) => (
          <div key={photographer.id} className="border border-[#ECECED] rounded-md p-6">
            <p className="text-[#2E3137] font-medium">{photographer.feedback}</p>

            <div className="pt-6 flex items-center gap-4">
              <img
                src={photographer.fotoPerfil}
                alt={`Foto de perfil de ${photographer.nome}`}
                className="rounded-full w-14 h-14 object-cover border-2 border-[#C4C5C8]"
              />
              <div>
                <p className="text-[#2E3137] text-lg">{photographer.nome}</p>
                <p className="text-[#A8A9AE] text-sm">
                  {photographer.cidade}, {photographer.estado}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export default Feedback;
