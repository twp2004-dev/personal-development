"use server";

import { AuthError } from "next-auth";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import bcrypt from "bcryptjs";
import { signIn, signOut } from "@/auth";
import { prisma } from "@/lib/db";
import { avatarSchema, loginSchema, registerSchema, zodFieldErrors, profileSchema, passwordChangeSchema } from "@/lib/validation";
import { requireUserAction, safeNextPath } from "@/lib/auth-guard";
import { writeAudit } from "@/lib/audit";
import type { ActionState } from "@/lib/action-state";

function str(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

export async function loginAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const next = safeNextPath(formData.get("next"), "/");
  const raw = { email: str(formData, "email"), password: str(formData, "password") };
  const parsed = loginSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      error: "请检查输入内容",
      fieldErrors: zodFieldErrors(parsed.error),
      values: { email: raw.email, next },
    };
  }

  try {
    await signIn("credentials", {
      email: parsed.data.email,
      password: parsed.data.password,
      redirect: false,
    });
  } catch (error) {
    if (error instanceof AuthError) {
      return {
        error: "邮箱或密码不正确，或尝试次数过多，请稍后再试。",
        values: { email: raw.email, next },
      };
    }
    throw error;
  }
  redirect(next);
}

export async function registerAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const next = safeNextPath(formData.get("next"), "/profile?welcome=1");
  const raw = {
    name: str(formData, "name").trim(),
    email: str(formData, "email").trim().toLowerCase(),
    password: str(formData, "password"),
  };
  const parsed = registerSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      error: "请检查输入内容",
      fieldErrors: zodFieldErrors(parsed.error),
      values: { name: raw.name, email: raw.email, next },
    };
  }

  const existing = await prisma.user.findUnique({ where: { email: parsed.data.email }, select: { id: true } });
  if (existing) {
    return {
      error: "该邮箱已注册，请直接登录。",
      fieldErrors: { email: "该邮箱已注册" },
      values: { name: raw.name, email: raw.email, next },
    };
  }

  const passwordHash = await bcrypt.hash(parsed.data.password, 12);
  let userId = "";
  try {
    const user = await prisma.user.create({
      data: { name: parsed.data.name, email: parsed.data.email, passwordHash, role: "USER" },
      select: { id: true },
    });
    userId = user.id;
  } catch (error) {
    if ((error as { code?: string }).code === "P2002") {
      return {
        error: "该邮箱已注册，请直接登录。",
        fieldErrors: { email: "该邮箱已注册" },
        values: { name: raw.name, email: raw.email, next },
      };
    }
    throw error;
  }
  await writeAudit({ actorId: userId, action: "user.register", entityType: "User", entityId: userId });

  let signedIn = false;
  try {
    await signIn("credentials", {
      email: parsed.data.email,
      password: parsed.data.password,
      redirect: false,
    });
    signedIn = true;
  } catch (error) {
    if (!(error instanceof AuthError)) throw error;
  }
  if (!signedIn) redirect("/login?registered=1");
  redirect(next);
}

export async function logoutAction(): Promise<void> {
  await signOut({ redirectTo: "/" });
}

export async function updateProfileAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await requireUserAction();
  const raw = { name: str(formData, "name"), bio: str(formData, "bio") };
  const parsed = profileSchema.safeParse(raw);
  if (!parsed.success) {
    return { error: "请检查输入内容", fieldErrors: zodFieldErrors(parsed.error), values: raw };
  }
  await prisma.user.update({
    where: { id: user.id },
    data: { name: parsed.data.name, bio: parsed.data.bio || null },
  });
  await writeAudit({ actorId: user.id, action: "user.profile.update", entityType: "User", entityId: user.id });
  revalidatePath("/", "layout");
  return { ok: true, success: "个人资料已更新。", values: raw };
}

export async function changePasswordAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await requireUserAction();
  const raw = {
    currentPassword: str(formData, "currentPassword"),
    newPassword: str(formData, "newPassword"),
    confirmPassword: str(formData, "confirmPassword"),
  };
  const parsed = passwordChangeSchema.safeParse(raw);
  if (!parsed.success) {
    return { error: "请检查输入内容", fieldErrors: zodFieldErrors(parsed.error) };
  }
  const dbUser = await prisma.user.findUnique({ where: { id: user.id }, select: { passwordHash: true } });
  if (!dbUser?.passwordHash) {
    return { error: "当前账号不支持修改密码。" };
  }
  const currentOk = await bcrypt.compare(parsed.data.currentPassword, dbUser.passwordHash);
  if (!currentOk) {
    return { error: "当前密码不正确。", fieldErrors: { currentPassword: "当前密码不正确" } };
  }
  if (parsed.data.newPassword === parsed.data.currentPassword) {
    return { error: "新密码不能与当前密码相同。", fieldErrors: { newPassword: "新密码不能与当前密码相同" } };
  }
  const passwordHash = await bcrypt.hash(parsed.data.newPassword, 12);
  await prisma.user.update({ where: { id: user.id }, data: { passwordHash } });
  await writeAudit({ actorId: user.id, action: "user.password.change", entityType: "User", entityId: user.id });
  return { ok: true, success: "密码已更新，下次登录请使用新密码。" };
}

/** 更新头像：image 为空字符串时恢复为首字母头像。只允许站内上传路径或 http(s) 图片地址。 */
export async function updateAvatarAction(formData: FormData): Promise<ActionState> {
  const user = await requireUserAction();
  const image = str(formData, "image").trim();
  const parsed = avatarSchema.safeParse({ image });
  if (!parsed.success) {
    return { error: "头像地址不正确。", fieldErrors: zodFieldErrors(parsed.error) };
  }
  await prisma.user.update({ where: { id: user.id }, data: { image: parsed.data.image || null } });
  await writeAudit({ actorId: user.id, action: "user.avatar.update", entityType: "User", entityId: user.id });
  revalidatePath("/", "layout");
  return { ok: true, success: parsed.data.image ? "头像已更新。" : "已恢复默认头像。" };
}
