"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getCurrentProfile } from "@/lib/auth";
import type { AuthState } from "@/types/auth";

const NameSchema = z.object({
  fullName: z.string().min(2, "Informe seu nome."),
});

/** Atualiza o nome do perfil do usuário logado. */
export async function updateProfile(
  _prev: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Não autorizado." };

  const parsed = NameSchema.safeParse({ fullName: formData.get("fullName") });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Dados inválidos." };
  }

  const admin = createAdminClient();
  await admin
    .from("profiles")
    .update({ full_name: parsed.data.fullName })
    .eq("id", user.id);
  await supabase.auth.updateUser({ data: { full_name: parsed.data.fullName } });

  revalidatePath("/conta");
  return { message: "Perfil atualizado." };
}

const PwSchema = z.object({
  password: z.string().min(6, "A senha deve ter ao menos 6 caracteres."),
});

/** Troca a senha do usuário logado. */
export async function changePassword(
  _prev: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Não autorizado." };

  const parsed = PwSchema.safeParse({ password: formData.get("password") });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Senha inválida." };
  }

  const { error } = await supabase.auth.updateUser({
    password: parsed.data.password,
  });
  if (error) return { error: "Não foi possível alterar a senha." };

  return { message: "Senha alterada com sucesso." };
}

/** Exclui a conta (LGPD). Bloqueado para organizadores (têm eventos/repasses). */
export async function deleteAccount(): Promise<AuthState> {
  const profile = await getCurrentProfile();
  if (!profile) return { error: "Não autorizado." };
  if (profile.role === "organizer" || profile.role === "admin") {
    return {
      error:
        "Contas de organizador envolvem eventos e repasses — fale com o suporte para excluir.",
    };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Não autorizado." };

  const admin = createAdminClient();
  await admin.auth.admin.deleteUser(user.id);
  await supabase.auth.signOut();

  redirect("/");
}
