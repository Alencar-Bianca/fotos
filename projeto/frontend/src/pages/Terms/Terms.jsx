function Terms() {
  return (
    <main className="container mx-auto px-6 mt-[138px] mb-16">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl md:text-4xl font-bold text-[#2E3137] mb-8 text-center">
          Termos de Uso - Kero Foto
        </h1>

        <div className="bg-white rounded-xl shadow-md p-6 md:p-10 border border-[#F1F1F4]">
          <section className="mb-8">
            <h2 className="text-xl font-semibold text-[#2E3137] mb-4">
              1. Aceitação dos Termos
            </h2>
            <p className="text-[#41454E] mb-4">
              Ao acessar e utilizar a plataforma Kero Foto, você concorda com
              estes Termos de Uso e com nossa Política de Privacidade.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold text-[#2E3137] mb-4">
              2. Uso da Plataforma
            </h2>
            <p className="text-[#41454E] mb-4">
              A Kero Foto é uma plataforma para compra e venda de fotografias
              digitais. Os usuários podem ser:
            </p>
            <ul className="list-disc pl-6 text-[#41454E] mb-4 space-y-2">
              <li>Fotógrafos (vendedores) que disponibilizam seus trabalhos</li>
              <li>
                Compradores que adquirem imagens para uso pessoal ou comercial
              </li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold text-[#2E3137] mb-4">
              3. Direitos Autorais
            </h2>
            <p className="text-[#41454E] mb-4">
              Todo o conteúdo publicado é de propriedade dos respectivos
              fotógrafos. A Kero Foto atua apenas como intermediária na
              transação.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold text-[#2E3137] mb-4">
              4. Responsabilidades
            </h2>
            <p className="text-[#41454E] mb-4">
              Os usuários são responsáveis por:
            </p>
            <ul className="list-disc pl-6 text-[#41454E] mb-4 space-y-2">
              <li>Veracidade das informações cadastrais</li>
              <li>Conteúdo por eles publicado</li>
              <li>Uso adequado das imagens adquiridas</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold text-[#2E3137] mb-4">
              5. Pagamentos e Taxas
            </h2>
            <p className="text-[#41454E] mb-4">
              A plataforma cobra uma taxa de intermediação sobre cada transação
              concluída. Os valores serão claramente informados antes da
              confirmação de cada operação.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold text-[#2E3137] mb-4">
              6. Modificações
            </h2>
            <p className="text-[#41454E] mb-4">
              Estes termos podem ser atualizados periodicamente. Alterações
              significativas serão comunicadas aos usuários com antecedência.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-[#2E3137] mb-4">
              7. Contato
            </h2>
            <p className="text-[#41454E]">
              Para dúvidas sobre estes termos, entre em contato através do
              email:{" "}
              <a
                href="mailto:termos@kerofoto.com"
                className="text-[#2686EA] hover:underline"
              >
                termos@kerofoto.com
              </a>
            </p>
          </section>

          <div className="mt-10 pt-6 border-t border-[#ECECED]">
            <p className="text-sm text-[#6C757D]">
              Última atualização: {new Date().toLocaleDateString("pt-BR")}
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}

export default Terms;
