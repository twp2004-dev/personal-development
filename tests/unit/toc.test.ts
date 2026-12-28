import { describe, expect, it } from "vitest";
import { buildTableOfContents } from "@/lib/toc";

describe("buildTableOfContents", () => {
  it("injects ids into h2 and h3 headings and collects them in order", () => {
    const html = '<h2>第一节</h2><p>正文</p><h3>细节 <strong>说明</strong></h3><h2>第二节</h2>';
    const { html: output, headings } = buildTableOfContents(html);
    expect(headings).toEqual([
      { id: "section-1", text: "第一节", level: 2 },
      { id: "section-2", text: "细节 说明", level: 3 },
      { id: "section-3", text: "第二节", level: 2 },
    ]);
    expect(output).toContain('<h2 id="section-1">第一节</h2>');
    expect(output).toContain('<h3 id="section-2">细节 <strong>说明</strong></h3>');
    expect(output).toContain('<h2 id="section-3">第二节</h2>');
  });

  it("leaves h1, h4 and ordinary paragraphs untouched", () => {
    const html = '<h1>标题</h1><h4>小标题</h4><p>h2 不是标签</p>';
    const { html: output, headings } = buildTableOfContents(html);
    expect(headings).toEqual([]);
    expect(output).toBe(html);
  });

  it("skips empty headings and normalizes whitespace", () => {
    const html = '<h2>  </h2><h2> 带&nbsp;空格\n 的标题 </h2>';
    const { headings } = buildTableOfContents(html);
    expect(headings).toHaveLength(1);
    expect(headings[0].id).toBe("section-1");
    expect(headings[0].text).toBe("带 空格 的标题");
  });

  it("returns the input unchanged when there are no headings", () => {
    const html = '<p>只有段落</p>';
    const { html: output, headings } = buildTableOfContents(html);
    expect(output).toBe(html);
    expect(headings).toEqual([]);
  });
});
