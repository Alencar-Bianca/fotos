function Policy() {
  return (
    <main className="container mx-auto px-6 mt-[138px] mb-16">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl md:text-4xl font-bold text-[#2E3137] mb-8 text-center">
          Política de Privacidade - Kero Foto
        </h1>

        <div className="bg-white rounded-xl shadow-md p-6 md:p-10 border border-[#F1F1F4]">
          <section className="mb-8">
            <h2 className="text-xl font-semibold text-[#2E3137] mb-4">
              1. Introdução
            </h2>
            <p className="text-[#41454E] mb-4">
              Esta Política de Privacidade explica como a Kero Foto coleta, usa,
              armazena e protege suas informações pessoais quando você utiliza
              nossa plataforma.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold text-[#2E3137] mb-4">
              2. Dados Coletados
            </h2>
            <p className="text-[#41454E] mb-4">
              Podemos coletar as seguintes informações:
            </p>
            <ul className="list-disc pl-6 text-[#41454E] mb-4 space-y-2">
              <li>Dados cadastrais (nome, e-mail, telefone)</li>
              <li>
                Informações de pagamento (processadas por gateways seguros)
              </li>
              <li>Dados de uso da plataforma (acessos, interações)</li>
              <li>Metadados de fotos (apenas para fins de organização)</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold text-[#2E3137] mb-4">
              3. Finalidade do Tratamento
            </h2>
            <p className="text-[#41454E] mb-4">
              Seus dados são utilizados para:
            </p>
            <ul className="list-disc pl-6 text-[#41454E] mb-4 space-y-2">
              <li>Fornecer e melhorar nossos serviços</li>
              <li>Processar transações</li>
              <li>Comunicações relacionadas ao serviço</li>
              <li>Garantir a segurança da plataforma</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold text-[#2E3137] mb-4">
              4. Compartilhamento de Dados
            </h2>
            <p className="text-[#41454E] mb-4">
              Seus dados pessoais não serão compartilhados com terceiros,
              exceto:
            </p>
            <ul className="list-disc pl-6 text-[#41454E] mb-4 space-y-2">
              <li>Processadores de pagamento</li>
              <li>Provedores de serviços essenciais</li>
              <li>Quando exigido por lei</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold text-[#2E3137] mb-4">
              5. Cookies e Tecnologias Similares
            </h2>
            <p className="text-[#41454E] mb-4">Utilizamos cookies para:</p>
            <ul className="list-disc pl-6 text-[#41454E] mb-4 space-y-2">
              <li>Funcionalidade básica da plataforma</li>
              <li>Análise de uso e desempenho</li>
              <li>Personalização de conteúdo</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold text-[#2E3137] mb-4">
              6. Seus Direitos
            </h2>
            <p className="text-[#41454E] mb-4">Você tem direito a:</p>
            <ul className="list-disc pl-6 text-[#41454E] mb-4 space-y-2">
              <li>Acessar seus dados pessoais</li>
              <li>Solicitar correção de informações</li>
              <li>Revogar consentimentos</li>
              <li>Solicitar exclusão de dados</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold text-[#2E3137] mb-4">
              7. Segurança
            </h2>
            <p className="text-[#41454E] mb-4">
              Implementamos medidas técnicas e organizacionais para proteger
              seus dados contra acesso não autorizado e perda acidental.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-[#2E3137] mb-4">
              8. Contato
            </h2>
            <p className="text-[#41454E]">
              Para exercer seus direitos ou dúvidas sobre privacidade:{" "}
              <a
                href="mailto:privacidade@kerofoto.com"
                className="text-[#2686EA] hover:underline"
              >
                privacidade@kerofoto.com
              </a>
            </p>
          </section>

          <div className="mt-10 pt-6 border-t border-[#ECECED]">
            <p className="text-sm text-[#6C757D]">
              Política atualizada em:{" "}
              {new Date().toLocaleDateString("pt-BR", {
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}

export default Policy;
