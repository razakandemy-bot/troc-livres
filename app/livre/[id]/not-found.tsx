import Link from "next/link";

export default function NotFound() {
  return (
    <div className="py-16 text-center">
      <div className="mb-4 text-6xl">📕</div>
      <h1 className="mb-2 text-xl font-bold">Annonce introuvable</h1>
      <p className="mb-6 text-sm text-gray-600">
        Cette annonce a peut-être été retirée ou n'existe pas.
      </p>
      <Link href="/" className="rounded-lg bg-primary-600 px-4 py-2 text-sm font-bold text-white">
        Retour à l'accueil
      </Link>
    </div>
  );
}
