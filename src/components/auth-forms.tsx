"use client";

import { useActionState, useState } from "react";
import { Eye, EyeOff, LockKeyhole, Mail, UserRound } from "lucide-react";
import { changePasswordAction, loginAction, registerAction, updateProfileAction } from "@/app/actions/auth";
import { SubmitButton } from "@/components/ui/submit-button";
import { FormAlert } from "@/components/ui/feedback";
import { cn } from "@/lib/utils";

function PasswordInput({
  id,
  name,
  placeholder,
  autoComplete,
  invalid,
  defaultValue,
  onChange,
}: {
  id: string;
  name: string;
  placeholder?: string;
  autoComplete?: string;
  invalid?: boolean;
  defaultValue?: string;
  onChange?: (value: string) => void;
}) {
  const [visible, setVisible] = useState(false);
  return (
    <div className="relative">
      <LockKeyhole className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-faint" />
      <input
        id={id}
        name={name}
        type={visible ? "text" : "password"}
        placeholder={placeholder}
        autoComplete={autoComplete}
        required
        minLength={name === "currentPassword" ? undefined : 8}
        maxLength={72}
        defaultValue={defaultValue}
        onChange={onChange ? (e) => onChange(e.target.value) : undefined}
        aria-invalid={invalid}
        className="field-input pl-10 pr-11"
      />
      <button
        type="button"
        onClick={() => setVisible((v) => !v)}
        aria-label={visible ? "隐藏密码" : "显示密码"}
        className="glass-btn absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-paper-raised/55 text-ink-faint transition-colors hover:text-accent"
      >
        {visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
      </button>
    </div>
  );
}

export function LoginForm({ next }: { next: string }) {
  const [state, formAction] = useActionState(loginAction, null);
  const errors = state?.fieldErrors ?? {};
  return (
    <form action={formAction} className="space-y-5" noValidate>
      <input type="hidden" name="next" value={next} />
      {state?.error && <FormAlert>{state.error}</FormAlert>}
      <div>
        <label htmlFor="login-email" className="field-label">邮箱</label>
        <div className="relative">
          <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-faint" />
          <input
            id="login-email"
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            required
            maxLength={254}
            placeholder="you@example.com"
            defaultValue={state?.values?.email ?? ""}
            aria-invalid={Boolean(errors.email)}
            className="field-input pl-10"
          />
        </div>
        {errors.email && <p className="field-error">{errors.email}</p>}
      </div>
      <div>
        <div className="flex items-center justify-between">
          <label htmlFor="login-password" className="field-label">密码</label>
        </div>
        <PasswordInput id="login-password" name="password" placeholder="输入密码" autoComplete="current-password" invalid={Boolean(errors.password)} />
        {errors.password && <p className="field-error">{errors.password}</p>}
      </div>
      <div className={cn("pt-1")}>
        <SubmitButton className="h-12 w-full" pendingText="正在登录…">登录</SubmitButton>
      </div>
      <p className="text-xs leading-6 text-ink-faint">登录失败次数过多会被暂时限制，请稍后再试。登录即表示你同意友善交流、不发布广告与攻击性内容。</p>
    </form>
  );
}

export function RegisterForm({ next }: { next: string }) {
  const [state, formAction] = useActionState(registerAction, null);
  const errors = state?.fieldErrors ?? {};
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [localError, setLocalError] = useState("");
  const mismatch = confirm.length > 0 && confirm !== password;
  return (
    <form
      action={formAction}
      className="space-y-5"
      noValidate
      onSubmit={(e) => {
        if (password !== confirm) {
          e.preventDefault();
          setLocalError("两次输入的密码不一致");
        } else {
          setLocalError("");
        }
      }}
    >
      <input type="hidden" name="next" value={next} />
      {state?.error && <FormAlert>{state.error}</FormAlert>}
      <div>
        <label htmlFor="register-name" className="field-label">昵称</label>
        <div className="relative">
          <UserRound className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-faint" />
          <input
            id="register-name"
            name="name"
            type="text"
            autoComplete="nickname"
            required
            minLength={2}
            maxLength={30}
            placeholder="2–30 个字符，将显示在评论中"
            defaultValue={state?.values?.name ?? ""}
            aria-invalid={Boolean(errors.name)}
            className="field-input pl-10"
          />
        </div>
        {errors.name && <p className="field-error">{errors.name}</p>}
      </div>
      <div>
        <label htmlFor="register-email" className="field-label">邮箱</label>
        <div className="relative">
          <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-faint" />
          <input
            id="register-email"
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            required
            maxLength={254}
            placeholder="you@example.com"
            defaultValue={state?.values?.email ?? ""}
            aria-invalid={Boolean(errors.email)}
            className="field-input pl-10"
          />
        </div>
        {errors.email && <p className="field-error">{errors.email}</p>}
      </div>
      <div>
        <label htmlFor="register-password" className="field-label">密码</label>
        <PasswordInput id="register-password" name="password" placeholder="至少 8 位，包含字母和数字" autoComplete="new-password" invalid={Boolean(errors.password)} onChange={setPassword} />
        {errors.password ? <p className="field-error">{errors.password}</p> : <p className="field-hint">至少 8 位，需同时包含字母与数字，最多 72 位。</p>}
      </div>
      <div>
        <label htmlFor="register-confirm" className="field-label">确认密码</label>
        <PasswordInput id="register-confirm" name="confirmPassword" placeholder="再次输入密码" autoComplete="new-password" invalid={mismatch || Boolean(localError)} onChange={setConfirm} />
        {/* confirmPassword is validated on the client; the server never trusts it */}
        {(mismatch || localError) && <p className="field-error">{localError || "两次输入的密码不一致"}</p>}
      </div>
      <div className="pt-1">
        <SubmitButton className="h-12 w-full" pendingText="正在创建账号…">注册并登录</SubmitButton>
      </div>
      <p className="text-xs leading-6 text-ink-faint">注册即表示你同意仅以真实、友善的方式参与讨论。当前版本无需邮箱验证，请妥善保管密码。</p>
    </form>
  );
}

export function ProfileInfoForm({ defaults }: { defaults: { name: string; bio: string; email: string } }) {
  const [state, formAction] = useActionState(updateProfileAction, null);
  const errors = state?.fieldErrors ?? {};
  return (
    <form action={formAction} className="space-y-5">
      {state?.error && <FormAlert>{state.error}</FormAlert>}
      {state?.success && <FormAlert type="success">{state.success}</FormAlert>}
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="profile-name" className="field-label">昵称</label>
          <input id="profile-name" name="name" type="text" required minLength={2} maxLength={30} defaultValue={state?.values?.name ?? defaults.name} aria-invalid={Boolean(errors.name)} className="field-input" />
          {errors.name && <p className="field-error">{errors.name}</p>}
        </div>
        <div>
          <label htmlFor="profile-email" className="field-label">邮箱（登录账号，不可修改）</label>
          <input id="profile-email" type="email" value={defaults.email} readOnly disabled className="field-input opacity-60" />
        </div>
      </div>
      <div>
        <label htmlFor="profile-bio" className="field-label">个人简介</label>
        <textarea id="profile-bio" name="bio" rows={3} maxLength={280} defaultValue={state?.values?.bio ?? defaults.bio} placeholder="介绍一下你自己，最多 280 字" aria-invalid={Boolean(errors.bio)} className="field-input resize-y" />
        {errors.bio && <p className="field-error">{errors.bio}</p>}
      </div>
      <SubmitButton pendingText="保存中…">保存个人资料</SubmitButton>
    </form>
  );
}

export function PasswordForm() {
  const [state, formAction] = useActionState(changePasswordAction, null);
  const errors = state?.fieldErrors ?? {};
  return (
    <form action={formAction} className="space-y-5">
      {state?.error && <FormAlert>{state.error}</FormAlert>}
      {state?.success && <FormAlert type="success">{state.success}</FormAlert>}
      <div>
        <label htmlFor="current-password" className="field-label">当前密码</label>
        <PasswordInput id="current-password" name="currentPassword" placeholder="输入当前使用的密码" autoComplete="current-password" invalid={Boolean(errors.currentPassword)} />
        {errors.currentPassword && <p className="field-error">{errors.currentPassword}</p>}
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="new-password" className="field-label">新密码</label>
          <PasswordInput id="new-password" name="newPassword" placeholder="至少 8 位，含字母和数字" autoComplete="new-password" invalid={Boolean(errors.newPassword)} />
          {errors.newPassword && <p className="field-error">{errors.newPassword}</p>}
        </div>
        <div>
          <label htmlFor="confirm-new-password" className="field-label">确认新密码</label>
          <PasswordInput id="confirm-new-password" name="confirmPassword" placeholder="再次输入新密码" autoComplete="new-password" invalid={Boolean(errors.confirmPassword)} />
          {errors.confirmPassword && <p className="field-error">{errors.confirmPassword}</p>}
        </div>
      </div>
      <SubmitButton pendingText="更新中…">更新密码</SubmitButton>
    </form>
  );
}