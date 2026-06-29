import Link from "next/link";
import { LegalShell } from "@/components/legal/legal-shell";

export const metadata = {
  title: "Política de Reembolso — Rolezz",
  description:
    "Direito de arrependimento, cancelamento de eventos e como solicitar reembolso no Rolezz.",
};

export default function ReembolsoPage() {
  return (
    <LegalShell title="Política de Reembolso" updatedAt="27 de junho de 2026">
      <p>
        Esta Política explica quando e como você pode pedir reembolso de ingressos
        comprados no Rolezz.
      </p>

      <h2>1. Direito de arrependimento (7 dias)</h2>
      <p>
        Conforme o <strong>art. 49 do Código de Defesa do Consumidor</strong>, em
        compras feitas pela internet você pode desistir em até{" "}
        <strong>7 (sete) dias corridos</strong> contados da compra e receber o
        <strong> reembolso integral</strong>, desde que a solicitação ocorra{" "}
        <strong>
          antes da realização do evento e com no mínimo 48 horas de antecedência
          ao seu início
        </strong>
        . Nesse caso, a taxa de serviço também é devolvida.
      </p>
      <p>
        <strong>
          Não serão aceitos pedidos de reembolso com menos de 48 horas para o
          início do evento.
        </strong>
      </p>

      <h2>2. Cancelamento ou adiamento do evento</h2>
      <ul>
        <li>
          <strong>Cancelamento pelo organizador:</strong> você tem direito ao
          reembolso integral do valor pago.
        </li>
        <li>
          <strong>Adiamento:</strong> o ingresso passa a valer para a nova data;
          se preferir, você pode solicitar o reembolso.
        </li>
      </ul>

      <h2>3. Como solicitar</h2>
      <p>
        Você pode pedir o reembolso na área{" "}
        <Link href="/meus-ingressos">Meus ingressos</Link> ou pelo e-mail{" "}
        <a href="mailto:contato@rolezz.com.br">contato@rolezz.com.br</a>,
        informando o pedido e o motivo.
      </p>

      <h2>4. Prazos e forma do estorno</h2>
      <p>
        O estorno é feito pelo mesmo meio de pagamento utilizado na compra. No
        <strong> Pix</strong>, costuma levar alguns dias úteis; no{" "}
        <strong>cartão de crédito</strong>, o valor pode aparecer em até uma ou
        duas faturas, conforme o emissor.
      </p>

      <h2>5. Taxa de serviço</h2>
      <p>
        Nos casos de arrependimento (item 1) e de cancelamento do evento (item 2),
        a taxa de serviço é devolvida. Em desistências fora dessas hipóteses, a
        devolução da taxa pode não se aplicar.
      </p>

      <h2>6. Contato</h2>
      <p>
        Precisa de ajuda? Escreva para{" "}
        <a href="mailto:contato@rolezz.com.br">contato@rolezz.com.br</a>.
      </p>
    </LegalShell>
  );
}
