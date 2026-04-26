import type { Metadata } from "next";
import Link from "next/link";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = { title: "Se connecter" };

export default function ConnexionPage({
  searchParams,
}: {
  searchParams: Promise<{ retour?: string; erreur?: string }>;
}) {
  return (
    <div className="mx-auto max-w-md">
      <h1 className="mb-2 text-2xl font-bold text-gray-900">Se connecter</h1>
      <p className="mb-6 text-sm text-gray-600">
        Reçois un lien magique par email pour te connecter sans mot de passe.
      </p>
      <LoginForm searchParams={searchParams} />
      <p className="mt-6 text-center text-sm text-gray-600">
        Pas encore de compte ?{" "}
        <Link href="/inscription" className="font-semibold text-primary-700 underline">
          S'inscrire
        </Link>
      </p>
    </div>
  );
}
