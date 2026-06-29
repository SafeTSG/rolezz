"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { slugify, onlyDigits, isValidCPF, isValidCNPJ } from "@/lib/format";
import type { AuthState } from "@/types/auth";

/** Dados cadastrais do anunciante (PF/PJ), compartilhados entre cadastro e upgrade. */
const OrganizerDetailsSchema = z.object({
  name: z.string().trim().min(2, "Informe o nome da produtora."),
  phone: z.string(),
  personType: z.enum(["pf", "pj"]),
  document: z.string(),
  // FormData.get devolve null quando o campo não existe (PF não tem razão social);
  // nullish aceita null E undefined (optional sozinho rejeita null).
  legalName: z.string().nullish(),
});

type OrganizerDetails = {
  name: string;
  phone: string;
  person_type: "pf" | "pj";
  document: string;
  legal_name: string | null;
};

/** Lê + valida (CPF/CNPJ/telefone) os dados do anunciante vindos do formulário. */
function parseOrganizerDetails(
  formData: FormData,
): { error: string } | { data: OrganizerDetails } {
  const parsed = OrganizerDetailsSchema.safeParse({
    name: formData.get("name"),
    phone: formData.get("phone"),
    personType: formData.get("personType"),
    document: formData.get("document"),
    legalName: formData.get("legalName"),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Dados inválidos." };
  }
  const { name, phone, personType, document, legalName } = parsed.data;
  const docDigits = onlyDigits(document);
  const phoneDigits = onlyDigits(phone);

  if (phoneDigits.length < 10) {
    return { error: "Informe um telefone válido com DDD." };
  }
  if (personType === "pf") {
    if (!isValidCPF(docDigits)) return { error: "CPF inválido." };
  } else {
    if (!isValidCNPJ(docDigits)) return { error: "CNPJ inválido." };
    if (!legalName || legalName.trim().length < 2) {
      return { error: "Informe a razão social da empresa." };
    }
  }
  return {
    data: {
      name,
      phone: phoneDigits,
      person_type: personType,
      document: docDigits,
      legal_name: personType === "pj" ? legalName!.trim() : null,
    },
  };
}

const LoginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export async function login(
  _prev: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const parsed = LoginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) return { error: "Preencha e-mail e senha." };

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error) return { error: "E-mail ou senha inválidos." };

  redirect("/");
}

const SignupSchema = z.object({
  fullName: z.string().min(2, "Informe seu nome."),
  email: z.string().email("E-mail inválido."),
  password: z.string().min(6, "A senha deve ter ao menos 6 caracteres."),
  isOrganizer: z.boolean(),
  acceptTerms: z.boolean(),
});

export async function signup(
  _prev: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const parsed = SignupSchema.safeParse({
    fullName: formData.get("fullName"),
    email: formData.get("email"),
    password: formData.get("password"),
    isOrganizer: formData.get("isOrganizer") === "on",
    acceptTerms: formData.get("acceptTerms") === "on",
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Dados inválidos." };
  }
  const { fullName, email, password, isOrganizer, acceptTerms } = parsed.data;
  if (!acceptTerms) {
    return {
      error: "Você precisa aceitar os Termos de Uso e a Política de Privacidade.",
    };
  }
  const role = isOrganizer ? "organizer" : "customer";

  const supabase = await createClient();
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { full_name: fullName, role },
      emailRedirectTo: `${siteUrl}/auth/confirm`,
    },
  });
  if (error) {
    const dup =
      error.message.toLowerCase().includes("registered") ||
      error.message.toLowerCase().includes("already");
    return {
      error: dup
        ? "Este e-mail já está cadastrado."
        : "Não foi possível criar a conta.",
    };
  }

  // Quando o e-mail já existe, o Supabase NÃO retorna erro (proteção contra
  // enumeração) — devolve um usuário com `identities` vazio. Bloqueamos aqui
  // em vez de seguir o fluxo mostrando "confirme seu e-mail".
  if (data.user && (data.user.identities?.length ?? 0) === 0) {
    return {
      error: "Este e-mail já está cadastrado. Faça login para continuar.",
    };
  }

  // Organizador: cria a produtora vinculada (perfil é criado pelo trigger).
  if (isOrganizer && data.user) {
    const admin = createAdminClient();
    const slug = `${slugify(fullName) || "produtora"}-${Math.random()
      .toString(36)
      .slice(2, 7)}`;
    await admin.from("organizers").insert({
      owner_id: data.user.id,
      name: fullName,
      slug,
    });
  }

  // Sessão criada na hora (confirmação de e-mail desativada) → entra direto.
  if (data.session) {
    redirect(isOrganizer ? "/dashboard" : "/");
  }
  return {
    message: "Conta criada! Confirme pelo link enviado ao seu e-mail para entrar.",
  };
}

const OrganizerSignupSchema = z.object({
  fullName: z.string().trim().min(2, "Informe seu nome."),
  email: z.string().email("E-mail inválido."),
  password: z.string().min(6, "A senha deve ter ao menos 6 caracteres."),
  acceptTerms: z.boolean(),
});

/** Cadastro completo de anunciante (conta + dados PF/PJ da produtora). */
export async function signupOrganizer(
  _prev: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const acc = OrganizerSignupSchema.safeParse({
    fullName: formData.get("fullName"),
    email: formData.get("email"),
    password: formData.get("password"),
    acceptTerms: formData.get("acceptTerms") === "on",
  });
  if (!acc.success) {
    return { error: acc.error.issues[0]?.message ?? "Dados inválidos." };
  }
  if (!acc.data.acceptTerms) {
    return {
      error: "Você precisa aceitar os Termos de Uso e a Política de Privacidade.",
    };
  }
  const details = parseOrganizerDetails(formData);
  if ("error" in details) return { error: details.error };

  const { fullName, email, password } = acc.data;
  const supabase = await createClient();
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { full_name: fullName, role: "organizer" },
      emailRedirectTo: `${siteUrl}/auth/confirm`,
    },
  });
  if (error) {
    const dup =
      error.message.toLowerCase().includes("registered") ||
      error.message.toLowerCase().includes("already");
    return {
      error: dup
        ? "Este e-mail já está cadastrado."
        : "Não foi possível criar a conta.",
    };
  }
  if (data.user && (data.user.identities?.length ?? 0) === 0) {
    return {
      error: "Este e-mail já está cadastrado. Faça login para continuar.",
    };
  }
  if (data.user) {
    const admin = createAdminClient();
    const slug = `${slugify(details.data.name) || "produtora"}-${Math.random()
      .toString(36)
      .slice(2, 7)}`;
    await admin
      .from("organizers")
      .insert({ owner_id: data.user.id, slug, ...details.data });
  }
  if (data.session) {
    redirect("/dashboard");
  }
  return {
    message: "Conta criada! Confirme pelo link enviado ao seu e-mail para entrar.",
  };
}

export async function logout(): Promise<void> {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/");
}

/** Transforma a conta logada em conta de produtor (coleta os dados PF/PJ). */
export async function becomeOrganizer(
  _prev: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const admin = createAdminClient();
  const { data: prof } = await admin
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();
  const role = (prof as { role: string } | null)?.role;
  if (role === "organizer" || role === "admin") redirect("/dashboard");

  const details = parseOrganizerDetails(formData);
  if ("error" in details) return { error: details.error };

  const { data: existing } = await admin
    .from("organizers")
    .select("id")
    .eq("owner_id", user.id)
    .maybeSingle();
  if (existing) {
    await admin
      .from("organizers")
      .update({ ...details.data })
      .eq("owner_id", user.id);
  } else {
    const slug = `${slugify(details.data.name) || "produtora"}-${Math.random()
      .toString(36)
      .slice(2, 7)}`;
    await admin
      .from("organizers")
      .insert({ owner_id: user.id, slug, ...details.data });
  }
  await admin.from("profiles").update({ role: "organizer" }).eq("id", user.id);
  redirect("/dashboard");
}

const EmailSchema = z.object({ email: z.string().email() });

/** Envia o e-mail de redefinição de senha (resposta neutra por privacidade). */
export async function requestPasswordReset(
  _prev: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const parsed = EmailSchema.safeParse({ email: formData.get("email") });
  if (!parsed.success) return { error: "Informe um e-mail válido." };

  const supabase = await createClient();
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  await supabase.auth.resetPasswordForEmail(parsed.data.email, {
    redirectTo: `${siteUrl}/auth/confirm?next=/redefinir-senha`,
  });

  return {
    message:
      "Se o e-mail estiver cadastrado, enviamos um link para redefinir a senha.",
  };
}

const PasswordSchema = z.object({
  password: z.string().min(6, "A senha deve ter ao menos 6 caracteres."),
});

/** Define a nova senha (exige a sessão de recuperação ativa). */
export async function updatePassword(
  _prev: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const parsed = PasswordSchema.safeParse({ password: formData.get("password") });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Senha inválida." };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({
    password: parsed.data.password,
  });
  if (error) {
    return { error: "Não foi possível alterar a senha. O link pode ter expirado." };
  }

  redirect("/?senha=ok");
}

/** Reenvia o e-mail de confirmação de cadastro (resposta neutra). */
export async function resendConfirmation(
  _prev: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const parsed = EmailSchema.safeParse({ email: formData.get("email") });
  if (!parsed.success) return { error: "Informe um e-mail válido." };

  const supabase = await createClient();
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  await supabase.auth.resend({
    type: "signup",
    email: parsed.data.email,
    options: { emailRedirectTo: `${siteUrl}/auth/confirm` },
  });

  return {
    message: "Se houver um cadastro pendente, reenviamos o e-mail de confirmação.",
  };
}
