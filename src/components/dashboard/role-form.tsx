"use client";

import { useActionState } from "react";
import { updateUserRoleAction } from "@/app/actions/admin";
import type { ActionState } from "@/lib/action-state";
import { SubmitButton } from "@/components/ui/submit-button";
import { FormAlert } from "@/components/ui/feedback";

export function RoleForm({ userId, role, isSelf }: { userId: string; role: "USER" | "ADMIN"; isSelf: boolean }) {
  const [state, formAction] = useActionState<ActionState, FormData>(updateUserRoleAction, null);
  return (
    <div className="space-y-2">
      <form action={formAction} className="flex items-center gap-2">
        <input type="hidden" name="userId" value={userId} />
        <label htmlFor={`role-${userId}`} className="sr-only">用户角色</label>
        <select id={`role-${userId}`} name="role" defaultValue={role} className="field-input !w-auto !py-1.5 !text-xs">
          <option value="USER">普通用户</option>
          <option value="ADMIN">管理员</option>
        </select>
        <SubmitButton variant="outline" size="sm" pendingText="保存中…" className="!h-8 !px-3 !text-xs">保存</SubmitButton>
      </form>
      {isSelf && <p className="text-[0.7rem] text-ink-faint">这是你自己的账号；不能取消自己的管理员身份。</p>}
      {state?.error && <FormAlert type="error" className="!py-2 !text-xs">{state.error}</FormAlert>}
      {state?.ok && state.success && <FormAlert type="success" className="!py-2 !text-xs">{state.success}</FormAlert>}
    </div>
  );
}
