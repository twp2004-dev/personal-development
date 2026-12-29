import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: false,
  // 开发模式的 Next.js 指示器（左下角 N 圆形徽标）不是站点 UI，隐藏它，各页面只保留品牌自身的标识。
  devIndicators: false,
  images: { unoptimized: true },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;