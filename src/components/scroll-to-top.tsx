"use client";

import { useEffect } from "react";

/** 从页脚进入二维码页时回到页面顶部，避免内容被吸顶导航遮住。 */
export function ScrollToTop() {
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, []);
  return null;
}
