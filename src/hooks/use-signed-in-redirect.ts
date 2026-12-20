import { useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";

/** Nas páginas públicas: quem já entrou vai direto para o início. */
export function useSignedInRedirect(enabled = true) {
  const navigate = useNavigate();
  useEffect(() => {
    if (!enabled) return;
    let active = true;
    const go = () => {
      if (active) void navigate({ to: "/inicio", replace: true });
    };
    void supabase.auth.getSession().then(({ data }) => {
      if (data.session) go();
    });
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "SIGNED_IN" && session) go();
    });
    return () => {
      active = false;
      data.subscription.unsubscribe();
    };
  }, [enabled, navigate]);
}
