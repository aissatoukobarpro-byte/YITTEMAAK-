"use client";

import { getSupabaseBrowserClient } from "@/lib/supabase/browser";
import type { User } from "@supabase/supabase-js";
import { useRouter } from "next/navigation";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import type { ReactNode } from "react";

export type AppRole = "aidant" | "medecin" | "admin";

export type AppProfile = {
  id: string;
  email: string;
  full_name: string | null;
  role: AppRole;
};

type PortalState =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ready"; profile: AppProfile };

const PortalContext = createContext<PortalState>({ status: "loading" });

function isAppRole(value: string): value is AppRole {
  return value === "aidant" || value === "medecin" || value === "admin";
}

export function PortalSession({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [state, setState] = useState<PortalState>({ status: "loading" });

  const loadProfile = useCallback(
    async (user: User | null) => {
      if (!user) {
        setState({ status: "loading" });
        router.replace("/login");
        return;
      }

      const { data, error } = await getSupabaseBrowserClient()
        .from("profiles")
        .select("id, email, full_name, role")
        .eq("id", user.id)
        .maybeSingle();

      if (error) {
        console.error("Could not load signed-in profile:", error.code);
        setState({
          status: "error",
          message:
            "Impossible de charger votre profil. Vérifiez votre connexion puis réessayez.",
        });
        return;
      }

      if (!data || !isAppRole(data.role)) {
        setState({
          status: "error",
          message:
            "Aucun profil Yittemaak valide n’est associé à ce compte. Contactez l’équipe d’administration.",
        });
        return;
      }

      setState({
        status: "ready",
        profile: {
          id: data.id,
          email: data.email,
          full_name: data.full_name,
          role: data.role,
        },
      });
    },
    [router],
  );

  useEffect(() => {
    let active = true;
    const client = getSupabaseBrowserClient();

    void client.auth.getSession().then(({ data, error }) => {
      if (!active) return;
      if (error) {
        console.error("Could not read Supabase session:", error.message);
        setState({
          status: "error",
          message: "La session n’a pas pu être vérifiée. Rechargez la page.",
        });
        return;
      }
      void loadProfile(data.session?.user ?? null);
    });

    const {
      data: { subscription },
    } = client.auth.onAuthStateChange((_event, session) => {
      if (active) void loadProfile(session?.user ?? null);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [loadProfile]);

  return (
    <PortalContext.Provider value={state}>{children}</PortalContext.Provider>
  );
}

export function usePortalProfile() {
  return useContext(PortalContext);
}

export function PortalAccess({
  requiredRole,
  children,
}: {
  requiredRole: AppRole;
  children: ReactNode;
}) {
  const router = useRouter();
  const state = usePortalProfile();

  useEffect(() => {
    if (state.status === "ready" && state.profile.role !== requiredRole) {
      router.replace(`/espace/${state.profile.role}`);
    }
  }, [requiredRole, router, state]);

  if (state.status === "loading") {
    return <main className="portal-message">Vérification de la session…</main>;
  }
  if (state.status === "error") {
    return (
      <main className="portal-message" role="alert">
        {state.message}
      </main>
    );
  }
  if (state.profile.role !== requiredRole) {
    return (
      <main className="portal-message">Redirection vers votre espace…</main>
    );
  }

  return <>{children}</>;
}

export function PortalIndex() {
  const router = useRouter();
  const state = usePortalProfile();

  useEffect(() => {
    if (state.status === "ready") {
      router.replace(`/espace/${state.profile.role}`);
    }
  }, [router, state]);

  if (state.status === "error") {
    return (
      <main className="portal-message" role="alert">
        {state.message}
      </main>
    );
  }
  return <main className="portal-message">Ouverture de votre espace…</main>;
}
