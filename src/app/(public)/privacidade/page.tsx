import { LegalShell } from "@/components/legal/legal-shell";

export const metadata = {
  title: "Política de Privacidade — Rolezz",
  description:
    "Como o Rolezz coleta, usa e protege seus dados pessoais, conforme a LGPD.",
};

export default function PrivacidadePage() {
  return (
    <LegalShell title="Política de Privacidade" updatedAt="27 de junho de 2026">
      <p>
        O Rolezz (&quot;nós&quot;) respeita a sua privacidade. Esta Política
        explica como tratamos seus dados pessoais, em conformidade com a{" "}
        <strong>Lei Geral de Proteção de Dados (Lei nº 13.709/2018 — LGPD)</strong>.
      </p>

      <h2>1. Quem é o controlador</h2>
      <p>
        O Rolezz é o controlador dos dados tratados na plataforma. Para qualquer
        questão sobre privacidade ou para exercer seus direitos, fale com nosso
        encarregado pelo e-mail{" "}
        <a href="mailto:contato@rolezz.com.br">contato@rolezz.com.br</a>.
      </p>

      <h2>2. Dados que coletamos</h2>
      <ul>
        <li>
          <strong>Cadastro:</strong> nome, e-mail e senha (armazenada de forma
          criptografada).
        </li>
        <li>
          <strong>Compra de ingressos:</strong> nome, CPF, e-mail e os itens
          adquiridos. O CPF é usado para identificar o ingresso, prevenir fraude
          e atender exigências fiscais e de meia-entrada.
        </li>
        <li>
          <strong>Pagamento:</strong> processado pela Stripe. Não armazenamos os
          dados completos do seu cartão.
        </li>
        <li>
          <strong>Uso:</strong> dados técnicos e preferências salvas no seu
          navegador (eventos favoritos e vistos recentemente).
        </li>
      </ul>

      <h2>3. Por que tratamos seus dados (bases legais)</h2>
      <ul>
        <li>Execução do contrato — processar sua compra e entregar o ingresso.</li>
        <li>Cumprimento de obrigação legal e regulatória.</li>
        <li>Legítimo interesse — segurança, prevenção a fraude e melhoria do serviço.</li>
        <li>Consentimento, quando aplicável.</li>
      </ul>

      <h2>4. Com quem compartilhamos</h2>
      <ul>
        <li><strong>Stripe</strong> — processamento de pagamentos.</li>
        <li><strong>Supabase</strong> — hospedagem e banco de dados.</li>
        <li><strong>Resend</strong> — envio dos e-mails de confirmação.</li>
        <li>
          <strong>Organizador do evento</strong> — recebe apenas os dados
          necessários ao controle de acesso na portaria.
        </li>
        <li>Autoridades públicas, quando exigido por lei.</li>
      </ul>
      <p>Não vendemos os seus dados pessoais.</p>

      <h2>5. Por quanto tempo guardamos</h2>
      <p>
        Mantemos seus dados pelo tempo necessário às finalidades acima e aos
        prazos legais aplicáveis (por exemplo, obrigações fiscais), após o que são
        eliminados ou anonimizados.
      </p>

      <h2>6. Seus direitos (art. 18 da LGPD)</h2>
      <p>
        Você pode solicitar confirmação e acesso aos seus dados, correção,
        anonimização ou eliminação, portabilidade, informação sobre
        compartilhamentos e a revogação do consentimento. Para exercê-los,
        escreva para{" "}
        <a href="mailto:contato@rolezz.com.br">contato@rolezz.com.br</a>.
      </p>

      <h2>7. Cookies e armazenamento local</h2>
      <p>
        Usamos o armazenamento local do seu navegador para lembrar eventos
        favoritos e vistos recentemente. Esses dados ficam no seu dispositivo e
        podem ser apagados a qualquer momento limpando os dados do navegador.
      </p>

      <h2>8. Segurança</h2>
      <p>
        Adotamos medidas técnicas e organizacionais para proteger seus dados, e a
        navegação ocorre por conexão criptografada (HTTPS). Alguns provedores
        (Stripe, Supabase) podem processar dados fora do Brasil, com as
        salvaguardas previstas na LGPD.
      </p>

      <h2>9. Alterações</h2>
      <p>
        Podemos atualizar esta Política. Mudanças relevantes serão comunicadas
        pelos nossos canais.
      </p>

      <h2>10. Contato</h2>
      <p>
        Dúvidas? Fale com a gente em{" "}
        <a href="mailto:contato@rolezz.com.br">contato@rolezz.com.br</a>.
      </p>
    </LegalShell>
  );
}
