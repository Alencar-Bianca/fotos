function About() {
  return (
    <main className="container mx-auto px-6 mt-[138px] mb-16">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl md:text-4xl font-bold text-[#2E3137] mb-8 text-center">
          Sobre o Kero Foto
        </h1>

        <div className="bg-white rounded-xl shadow-md p-8 md:p-10 border border-[#F1F1F4]">
          <p className="text-lg text-[#41454E] mb-6 leading-relaxed">
            Kero Foto é a plataforma ideal para quem quer comprar ou vender
            fotos com segurança e praticidade.
          </p>

          <p className="text-lg text-[#41454E] mb-6 leading-relaxed">
            Aqui, fotógrafos profissionais e amadores podem expor seus
            trabalhos, enquanto clientes encontram imagens exclusivas para seus
            projetos, eventos ou memórias especiais.
          </p>

          <p className="text-lg text-[#41454E] leading-relaxed">
            Tudo isso com navegação simples, visualização rápida e compra
            instantânea.
          </p>

          <div className="mt-10 pt-6 border-t border-[#ECECED]">
            <h2 className="text-xl font-semibold text-[#2E3137] mb-4">
              Nossa Missão
            </h2>
            <p className="text-[#41454E]">
              Conectar talentos fotográficos a pessoas que valorizam momentos
              especiais capturados em imagens de qualidade.
            </p>
          </div>

          <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-[#F8F9FA] p-4 rounded-lg">
              <h3 className="font-medium text-[#2E3137] mb-2">
                Para Fotógrafos
              </h3>
              <p className="text-sm text-[#6C757D]">
                Plataforma ideal para expor seu portfólio e vender suas melhores
                fotos.
              </p>
            </div>
            <div className="bg-[#F8F9FA] p-4 rounded-lg">
              <h3 className="font-medium text-[#2E3137] mb-2">
                Para Compradores
              </h3>
              <p className="text-sm text-[#6C757D]">
                Encontre imagens exclusivas para todos os tipos de projetos e
                ocasiões.
              </p>
            </div>
            <div className="bg-[#F8F9FA] p-4 rounded-lg">
              <h3 className="font-medium text-[#2E3137] mb-2">Segurança</h3>
              <p className="text-sm text-[#6C757D]">
                Transações seguras e proteção dos direitos autorais.
              </p>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

export default About;
