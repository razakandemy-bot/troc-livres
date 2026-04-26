import type { Metadata } from "next";
import Link from "next/link";
import { SignupForm } from "./SignupForm";

export const metadata: Metadata = { title: "S'inscrire" };

export default function InscriptionPage() {
  return (
    <div className="mx-auto max-w-md">
      <h1 className="mb-2 text-2xl font-bold text-gray-900">Créer un compte</h1>
      <p className="mb-6 text-sm text-gray-600">
        Ton numéro WhatsApp permet aux autres de te contacter pour conclure les échanges.
      </p>
      <SignupForm />
      <p className="mt-6 text-center text-sm text-gray-600">
        Déjà inscrit ?{" "}
        <Link href="/connexion" className="font-semibold text-primary-700 underline">
          Se connecter
        </Link>
      </p>
    </div>
  );
}
