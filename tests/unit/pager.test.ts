import { describe, expect, it } from "vitest";
import { buildPages } from "../../src/components/breadcrumb-pager";
import { pageRange } from "../../src/lib/utils";

describe("buildPages（面包屑分页页码）", () => {
  it("总页数不超过 7 时全部显示", () => {
    expect(buildPages(1, 1)).toEqual([1]);
    expect(buildPages(3, 7)).toEqual([1, 2, 3, 4, 5, 6, 7]);
  });

  it("页数较多时保留首尾、当前页及相邻页，并用省略号折叠", () => {
    expect(buildPages(1, 12)).toEqual([1, 2, 3, 4, "gap", 12]);
    expect(buildPages(6, 12)).toEqual([1, "gap", 5, 6, 7, "gap", 12]);
    expect(buildPages(12, 12)).toEqual([1, "gap", 9, 10, 11, 12]);
  });

  it("不会产生越界页码或连续省略号", () => {
    const items = buildPages(2, 20);
    const numbers = items.filter((n): n is number => typeof n === "number");
    expect(numbers.every((n) => n >= 1 && n <= 20)).toBe(true);
    expect(new Set(numbers).size).toBe(numbers.length);
    expect(items.some((n, i) => n === "gap" && items[i + 1] === "gap")).toBe(false);
  });
});

describe("文章与项目分页范围", () => {
  it("文章每页 10 篇：第 2 页显示第 11 - 14 条，共 14 条", () => {
    const r = pageRange(14, 2, 10);
    expect(r).toMatchObject({ page: 2, skip: 10, totalPages: 2, total: 14 });
    expect([r.skip + 1, Math.min(r.total, r.skip + 10)]).toEqual([11, 14]);
  });

  it("项目每页 4 个：6 个项目分两页，第 2 页只有 2 个", () => {
    const r = pageRange(6, 2, 4);
    expect(r).toMatchObject({ page: 2, skip: 4, totalPages: 2 });
    expect(6 - r.skip).toBe(2);
    expect(pageRange(3, 5, 4).page).toBe(1);
  });
});
