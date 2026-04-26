import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { SITE_NAME } from "@/lib/constants";

export async function Header() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  return (
    <header className="sticky top-0 z-30 border-b border-gray-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-content items-center justify-between px-4 py-3">
        <Link href="/" className="flex items-center gap-2 font-bold text-primary-700">
          <span className="text-2xl" aria-hidden>📚</span>
          <span className="text-lg">{SITE_NAME}</span>
        </Link>
        <nav className="flex items-center gap-2">
          {user ? (
            <>
              <Link
                href="/publier"
                className="rounded-lg bg-primary-600 px-3 py-1.5 text-sm font-semibold text-white hover:bg-primary-700"
              >
                + Publier
              </Link>
              <Link
                href="/profil"
                className="rounded-lg p-2 text-gray-700 hover:bg-gray-100"
                aria-label="Mon profil"
              >
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden>
                  <path d="M12 12a5 5 0 100-10 5 5 0 000 10zm0 2c-3.866 0-10 1.93-10 5.793V22h20v-2.207C22 15.93 15.866 14 12 14z"/>
                </svg>
              </Link>
            </>
          ) : (
            <Link
              href="/connexion"
              className="rounded-lg border-2 border-primary-600 px-3 py-1.5 text-sm font-semibold text-primary-700 hover:bg-primary-50"
            >
              Se connecter
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
