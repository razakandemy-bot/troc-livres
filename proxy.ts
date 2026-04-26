import type { NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/middleware";

// Next 16 : "proxy" remplace l'ancien "middleware".
// La logique reste identique : rafraîchir la session Supabase et protéger les routes auth.
export async function proxy(request: NextRequest) {
  return updateSession(request);
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|icons|\\.well-known|manifest.webmanifest|sw.js|.*\\.(?:svg|png|jpg|jpeg|gif|webp|json)$).*)",
  ],
};
