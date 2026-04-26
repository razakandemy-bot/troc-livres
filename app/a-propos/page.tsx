import type { Metadata } from "next";
import { SITE_NAME } from "@/lib/constants";

export const metadata: Metadata = { title: "À propos" };

export default function AProposPage() {
  return (
    <article className="prose prose-sm max-w-none space-y-4 text-gray-800">
      <h1 className="text-2xl font-bold text-gray-900">À propos de {SITE_NAME}</h1>

      <p>
        {SITE_NAME} est une plateforme solidaire qui permet à chacun de <b>donner</b>,
        <b> troquer</b> ou <b>vendre à coût réduit</b> des livres scolaires et académiques.
      </p>

      <h2 className="mt-6 text-lg font-bold text-gray-900">Notre mission</h2>
      <p>
        En Afrique francophone, les livres scolaires représentent un coût important pour les familles.
        Pourtant, chaque année, des milliers d'ouvrages dorment dans les armoires après usage.
        {SITE_NAME} tisse une chaîne de solidarité entre parents, élèves et étudiants pour :
      </p>
      <ul className="list-disc pl-5">
        <li>Donner une <b>égalité de chance d'accès à la connaissance</b>.</li>
        <li>Lutter contre le <b>gaspillage des ressources didactiques</b>.</li>
        <li>Faciliter les échanges <b>de proximité</b> via WhatsApp.</li>
      </ul>

      <h2 className="mt-6 text-lg font-bold text-gray-900">Comment ça marche</h2>
      <ol className="list-decimal pl-5">
        <li>Crée un compte avec ton numéro WhatsApp.</li>
        <li>Publie un livre que tu n'utilises plus, ou recherche-en un.</li>
        <li>Contacte directement la personne via WhatsApp.</li>
        <li>Conviens d'un point de rendez-vous proche : école, marché, gare…</li>
        <li>Une fois l'échange fait, laisse un avis pour aider la communauté.</li>
      </ol>

      <h2 className="mt-6 text-lg font-bold text-gray-900">Charte de la communauté</h2>
      <ul className="list-disc pl-5">
        <li>Ne propose que des livres que <b>tu possèdes vraiment</b>.</li>
        <li>Reste <b>respectueux</b> dans tes échanges.</li>
        <li>Pour les ventes, propose un <b>prix juste et accessible</b>.</li>
        <li>Signale toute annonce frauduleuse pour protéger les autres.</li>
      </ul>

      <h2 className="mt-6 text-lg font-bold text-gray-900">Phase pilote</h2>
      <p>
        L'application est lancée d'abord au <b>Bénin</b>. Tes retours nous aident à améliorer
        l'expérience pour ensuite déployer dans d'autres pays francophones.
      </p>
    </article>
  );
}
