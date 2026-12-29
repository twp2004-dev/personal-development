"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { CornerDownRight, Flag, MessageCircle, Send, ShieldCheck } from "lucide-react";
import { createCommentAction, reportCommentAction } from "@/app/actions/interactions";
import { SubmitButton } from "@/components/ui/submit-button";
import { FormAlert } from "@/components/ui/feedback";
import { cn, formatDateTime, initials } from "@/lib/utils";

export type CommentView = {
  id: string;
  content: string;
  createdAt: string;
  parentId: string | null;
  author: { id: string; name: string; role?: "USER" | "ADMIN" };
  replies: {
    id: string;
    content: string;
    createdAt: string;
    parentId: string | null;
    author: { id: string; name: string; role?: "USER" | "ADMIN" };
  }[];
};

const REPORT_REASONS = [
  { value: "spam", label: "垃圾广告或引流" },
  { value: "abuse", label: "人身攻击或骚扰" },
  { value: "offtopic", label: "与文章无关的内容" },
  { value: "other", label: "其他问题" },
];

function CommentComposer({
  postId,
  parentId,
  placeholder = "写下你的想法…",
  compact = false,
  onDone,
}: {
  postId: string;
  parentId?: string;
  placeholder?: string;
  compact?: boolean;
  onDone?: () => void;
}) {
  const [state, formAction] = useActionState(createCommentAction, null);
  const [text, setText] = useState("");
  return (
    <form action={formAction} className="mt-3">
      <input type="hidden" name="postId" value={postId} />
      {parentId && <input type="hidden" name="parentId" value={parentId} />}
      <label htmlFor={`comment-${parentId ?? "root"}`} className="sr-only">评论内容</label>
      <textarea
        id={`comment-${parentId ?? "root"}`}
        name="content"
        required
        minLength={2}
        maxLength={1000}
        rows={compact ? 3 : 4}
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder={placeholder}
        aria-invalid={Boolean(state?.fieldErrors?.content)}
        className={cn("field-input resize-y", compact && "text-sm")}
      />
      <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
        <span className="text-[0.72rem] text-ink-faint">{text.length} / 1000 · 支持纯文本，提交后由管理员审核</span>
        <SubmitButton size="sm" pendingText="提交中…">
          <Send className="h-3.5 w-3.5" /> 发表评论
        </SubmitButton>
      </div>
      {state?.error && <FormAlert className="mt-3">{state.error}</FormAlert>}
      {state?.success && (
        <div className="mt-3">
          <FormAlert type="success">
            {state.success}
            {onDone && (
              <button type="button" onClick={onDone} className="glass-btn ml-2 inline-flex items-center rounded-full bg-paper-raised/60 px-2.5 py-0.5 text-xs font-semibold text-ink hover:text-accent">收起</button>
            )}
          </FormAlert>
        </div>
      )}
    </form>
  );
}

function ReportForm({ commentId }: { commentId: string }) {
  const [state, formAction] = useActionState(reportCommentAction, null);
  return (
    <form action={formAction} className="mt-3 space-y-3 rounded-lg border border-line bg-paper p-4">
      <input type="hidden" name="commentId" value={commentId} />
      <div>
        <label htmlFor={`report-reason-${commentId}`} className="field-label">举报原因</label>
        <select id={`report-reason-${commentId}`} name="reason" className="field-input" defaultValue="spam">
          {REPORT_REASONS.map((reason) => (
            <option key={reason.value} value={reason.value}>{reason.label}</option>
          ))}
        </select>
      </div>
      <div>
        <label htmlFor={`report-detail-${commentId}`} className="field-label">补充说明（可选）</label>
        <textarea id={`report-detail-${commentId}`} name="detail" rows={2} maxLength={300} className="field-input" placeholder="请简要说明问题…" />
      </div>
      {state?.error && <FormAlert>{state.error}</FormAlert>}
      {state?.success && <FormAlert type="success">{state.success}</FormAlert>}
      <SubmitButton size="sm" variant="outline" pendingText="提交中…">提交举报</SubmitButton>
    </form>
  );
}

function CommentBody({
  comment,
  postId,
  currentUserId,
  isReply = false,
}: {
  comment: CommentView | CommentView["replies"][number];
  postId: string;
  currentUserId: string | null;
  isReply?: boolean;
}) {
  const [replying, setReplying] = useState(false);
  const [reporting, setReporting] = useState(false);
  const canReport = Boolean(currentUserId) && currentUserId !== comment.author.id;
  return (
    <li className={cn("relative", isReply && "ml-5 border-l border-line pl-5 sm:ml-10 sm:pl-7")}>
      <div className="flex gap-3.5">
        <span
          aria-hidden="true"
          className={cn(
            "flex shrink-0 items-center justify-center rounded-full font-serif text-sm font-semibold",
            comment.author.role === "ADMIN" ? "h-10 w-10 bg-accent text-accent-ink" : "h-9 w-9 bg-paper-deep text-ink",
          )}
        >
          {initials(comment.author.name)}
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
            <span className="text-sm font-semibold text-ink">{comment.author.name}</span>
            {comment.author.role === "ADMIN" && (
              <span className="inline-flex items-center gap-1 rounded-full bg-accent-soft px-2 py-0.5 text-[0.65rem] font-semibold tracking-[0.04em] text-accent">
                <ShieldCheck className="h-3 w-3" /> 站长
              </span>
            )}
            <time className="text-[0.72rem] text-ink-faint">{formatDateTime(comment.createdAt)}</time>
          </div>
          <p className="mt-2 whitespace-pre-wrap break-words text-[0.93rem] leading-7 text-ink">{comment.content}</p>
          <div className="mt-2.5 flex flex-wrap items-center gap-4 text-[0.76rem] text-ink-faint">
            {currentUserId && (
              <button type="button" onClick={() => { setReplying((v) => !v); setReporting(false); }} className="glass-btn inline-flex items-center gap-1 rounded-full bg-paper-raised/50 px-2.5 py-1 text-xs font-medium text-ink-soft transition-colors hover:text-accent">
                <MessageCircle className="h-3.5 w-3.5" /> {replying ? "取消回复" : "回复"}
              </button>
            )}
            {canReport && (
              <button type="button" onClick={() => { setReporting((v) => !v); setReplying(false); }} className="glass-btn inline-flex items-center gap-1 rounded-full bg-paper-raised/50 px-2.5 py-1 text-xs font-medium text-ink-soft transition-colors hover:text-accent">
                <Flag className="h-3.5 w-3.5" /> 举报
              </button>
            )}
          </div>
          {replying && (
            <div className="mb-2">
              <CommentComposer postId={postId} parentId={isReply ? (comment.parentId ?? undefined) : comment.id} placeholder={`回复 @${comment.author.name}…`} compact onDone={() => setReplying(false)} />
            </div>
          )}
          {reporting && <ReportForm commentId={comment.id} />}
          {"replies" in comment && comment.replies.length > 0 && (
            <ul className="mt-6 space-y-6">
              {comment.replies.map((reply) => (
                <CommentBody key={reply.id} comment={reply} postId={postId} currentUserId={currentUserId} isReply />
              ))}
            </ul>
          )}
        </div>
      </div>
    </li>
  );
}

export function CommentSection({
  postId,
  postSlug,
  comments,
  currentUser,
}: {
  postId: string;
  postSlug: string;
  comments: CommentView[];
  currentUser: { id: string; name: string; role: "USER" | "ADMIN" } | null;
}) {
  const total = comments.reduce((sum, c) => sum + 1 + c.replies.length, 0);
  return (
    <section id="comments" aria-labelledby="comments-title" className="scroll-mt-28">
      <div className="flex items-center justify-between gap-4 border-b border-line pb-4">
        <h2 id="comments-title" className="flex items-center gap-2.5 font-serif text-2xl font-bold tracking-tight text-ink">
          <MessageCircle className="h-5 w-5 text-accent" /> 讨论
          <span className="rounded-full bg-paper-deep px-2.5 py-0.5 font-sans text-xs font-semibold text-ink-soft">{total}</span>
        </h2>
        <span className="text-[0.72rem] text-ink-faint">友善交流 · 评论经审核后公开</span>
      </div>

      {currentUser ? (
        <div className="mt-6 rounded-xl border border-line bg-paper-raised p-4 sm:p-5">
          <p className="text-sm text-ink-soft">
            以 <span className="font-semibold text-ink">{currentUser.name}</span> 的身份发表评论
            {currentUser.role === "ADMIN" ? "（管理员评论即时公开）" : ""}
          </p>
          <CommentComposer postId={postId} />
        </div>
      ) : (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-line bg-paper-raised p-5">
          <p className="text-sm text-ink-soft">登录后即可参与讨论、回复其他读者。</p>
          <Link href={`/login?next=/blog/${postSlug}%23comments`} className="glass-btn inline-flex h-10 items-center rounded-full bg-accent px-5 text-sm font-semibold text-accent-ink shadow-sm transition-colors hover:bg-accent-hover">
            登录后评论
          </Link>
        </div>
      )}

      {comments.length > 0 ? (
        <ul className="mt-8 space-y-8">
          {comments.map((comment) => (
            <CommentBody key={comment.id} comment={comment} postId={postId} currentUserId={currentUser?.id ?? null} />
          ))}
        </ul>
      ) : (
        <div className="mt-8 rounded-xl border border-dashed border-line px-6 py-10 text-center">
          <CornerDownRight className="mx-auto h-5 w-5 text-ink-faint" />
          <p className="mt-3 font-serif text-lg font-semibold text-ink">还没有评论</p>
          <p className="mt-1 text-sm text-ink-soft">成为第一个留下想法的人吧。</p>
        </div>
      )}
    </section>
  );
}