import Link from "next/link";
import { LegalShell } from "@/components/legal/legal-shell";

export const metadata = {
  title: "Termos de Uso — Rolezz",
  description: "As regras de uso da plataforma Rolezz para compradores e organizadores.",
};

export default function TermosPage() {
  return (
    <LegalShell title="Termos de Uso" updatedAt="27 de junho de 2026">
      <p>
        Ao acessar ou usar o Rolezz, você concorda com estes Termos de Uso. Leia
        com atenção.
      </p>

      <h2>1. O que é o Rolezz</h2>
      <p>
        O Rolezz é uma plataforma que conecta <strong>organizadores de eventos</strong>{" "}
        a <strong>compradores de ingressos</strong>. Atuamos como{" "}
        <strong>intermediários</strong>: a realização, a qualidade e o conteúdo do
        evento são de inteira responsabilidade do organizador. O contrato do
        ingresso é firmado entre você e o organizador; o Rolezz apenas viabiliza a
        venda e o pagamento.
      </p>

      <h2>2. Cadastro e conta</h2>
      <ul>
        <li>Você deve fornecer informações verdadeiras e mantê-las atualizadas.</li>
        <li>Você é responsável pela segurança da sua conta e senha.</li>
        <li>
          Para comprar ingressos de eventos com restrição etária (ex.: eventos com
          venda de bebida alcoólica), você declara ter a idade exigida. A
          conferência na entrada é responsabilidade do organizador.
        </li>
      </ul>

      <h2>3. Compra de ingressos</h2>
      <p>
        O ingresso é válido conforme as regras do evento. Cada ingresso possui um
        QR Code que deve ser apresentado na portaria. Salvo indicação em
        contrário, o ingresso é pessoal e intransferível.
      </p>

      <h2>4. Taxa de serviço</h2>
      <p>
        O Rolezz cobra uma taxa de serviço, sempre exibida{" "}
        <strong>antes da finalização da compra</strong> e paga pelo comprador. O
        organizador recebe o valor do ingresso.
      </p>

      <h2>5. Pagamentos</h2>
      <p>
        Os pagamentos são processados pela Stripe, com Pix e cartão. O Rolezz não
        tem acesso aos dados completos do seu meio de pagamento.
      </p>

      <h2>6. Responsabilidades do organizador</h2>
      <ul>
        <li>Garantir a veracidade das informações e a realização do evento.</li>
        <li>
          Cumprir a legislação aplicável — incluindo meia-entrada (Lei nº
          12.933/2013), restrições etárias, venda de bebidas, alvarás e licenças.
        </li>
        <li>Definir e honrar reembolsos em caso de cancelamento ou adiamento.</li>
        <li>Emitir os documentos fiscais cabíveis.</li>
      </ul>

      <h2>7. Responsabilidades do comprador</h2>
      <ul>
        <li>Fornecer dados corretos e guardar o ingresso/QR Code.</li>
        <li>Respeitar as regras do evento e do local.</li>
      </ul>

      <h2>8. Reembolsos e cancelamentos</h2>
      <p>
        As condições estão na nossa{" "}
        <Link href="/reembolso">Política de Reembolso</Link>, que inclui o direito
        de arrependimento previsto no Código de Defesa do Consumidor.
      </p>

      <h2>9. Condutas proibidas</h2>
      <p>
        São vedados fraude, revenda não autorizada de ingressos, uso indevido da
        plataforma e qualquer conteúdo ou evento ilegal. Contas que violem estes
        Termos podem ser suspensas ou encerradas.
      </p>

      <h2>10. Propriedade intelectual</h2>
      <p>
        A marca, o software e os conteúdos do Rolezz são protegidos e não podem ser
        usados sem autorização.
      </p>

      <h2>11. Limitação de responsabilidade</h2>
      <p>
        O Rolezz não se responsabiliza pela realização, segurança ou qualidade dos
        eventos, que são de responsabilidade dos organizadores. Respondemos nos
        limites da legislação aplicável.
      </p>

      <h2>12. Lei aplicável e foro</h2>
      <p>
        Estes Termos são regidos pelas leis brasileiras. Fica eleito o foro do
        domicílio do consumidor para dirimir eventuais controvérsias, conforme o
        Código de Defesa do Consumidor.
      </p>

      <h2>13. Contato</h2>
      <p>
        Fale com a gente em{" "}
        <a href="mailto:contato@rolezz.com.br">contato@rolezz.com.br</a>.
      </p>
    </LegalShell>
  );
}
