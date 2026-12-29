import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getSiteSettings } from "@/lib/settings";
import { ScrollToTop } from "@/components/scroll-to-top";

const CHANNELS = {
  wechat: { label: "微信", title: "微信二维码", qr: "/contact/wechat-qr.png" },
  qq: { label: "QQ", title: "QQ 二维码", qr: "/contact/qq-qr.png" },
} as const;

type Channel = keyof typeof CHANNELS;

function isChannel(value: string): value is Channel {
  return value === "wechat" || value === "qq";
}

type PageProps = { params: Promise<{ channel: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { channel } = await params;
  if (!isChannel(channel)) return { title: "联系方式" };
  return {
    title: CHANNELS[channel].title,
    description: `扫描${CHANNELS[channel].label}二维码，添加好友。`,
    robots: { index: false, follow: true },
  };
}

export default async function ContactQrPage({ params }: PageProps) {
  const { channel } = await params;
  if (!isChannel(channel)) notFound();
  const info = CHANNELS[channel];
  const settings = await getSiteSettings();

  return (
    <section className="wrap flex flex-col items-center py-14 sm:py-20">
      <ScrollToTop />
      <div className="glass w-full max-w-sm rounded-[24px] px-6 py-10 text-center sm:px-10 sm:py-12">
        <p className="eyebrow">CONTACT · 联系方式</p>
        <h1 className="mt-3 text-2xl font-bold tracking-[-0.02em] text-ink sm:text-[1.75rem]">{info.title}</h1>
        {/* 图片文件只保留二维码本身与白色留白，不带头像、昵称或卡片文案 */}
        <div className="mx-auto mt-7 w-fit rounded-[18px] border border-white/80 bg-white p-3 shadow-[0_16px_40px_-24px_rgba(24,62,106,0.35)]">
          <Image
            src={info.qr}
            alt={`${settings.siteName} ${info.label}二维码`}
            width={320}
            height={320}
            priority
            className="h-auto w-[min(68vw,300px)] rounded-[10px]"
          />
        </div>
        <Link
          href="/"
          className="glass-btn mt-8 inline-flex h-10 items-center gap-2 rounded-full px-4 text-sm font-semibold text-ink-soft transition-colors hover:text-accent"
        >
          <ArrowLeft className="h-4 w-4" /> 返回首页
        </Link>
      </div>
    </section>
  );
}
