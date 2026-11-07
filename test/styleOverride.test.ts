import { describe, expect, it } from "@jest/globals";
import motdParser from "../src";

const { JSONToHTML, autoToHTML } = motdParser;

describe("JSON style override (bold:false / italic:false)", () => {
  it("child bold:false cancels inherited bold", () => {
    const html = JSONToHTML({
      text: "",
      bold: true,
      extra: [{ text: "a" }, { text: "b", bold: false }],
    });
    expect(html).toBe(
      '<span style="font-weight: bold;">a<span style="font-weight: normal;">b</span></span>',
    );
  });

  it("child italic:false cancels inherited italic", () => {
    const html = JSONToHTML({
      text: "",
      italic: true,
      extra: [{ text: "a", italic: false }],
    });
    expect(html).toBe(
      '<span style="font-style: italic;"><span style="font-style: normal;">a</span></span>',
    );
  });

  it("does not emit overrides when nothing is inherited (output unchanged)", () => {
    const html = JSONToHTML({
      text: "x",
      bold: false,
      italic: false,
      underlined: false,
      strikethrough: false,
      obfuscated: false,
    });
    expect(html).toBe("x");
  });

  it("grandchild can enable bold again after a cancel", () => {
    const html = JSONToHTML({
      text: "",
      bold: true,
      extra: [{ text: "", bold: false, extra: [{ text: "c", bold: true }] }],
    });
    expect(html).toBe(
      '<span style="font-weight: bold;"><span style="font-weight: normal;"><span style="font-weight: bold;">c</span></span></span>',
    );
  });

  it("cancel is inherited through intermediate nodes without their own value", () => {
    const html = JSONToHTML({
      text: "",
      bold: true,
      extra: [{ text: "", bold: false, extra: [{ text: "d", color: "red", bold: false }] }],
    });
    // bold is already cancelled by the middle node; the leaf's own false is also a valid cancel
    expect(html).toContain("d");
    expect(html.match(/font-weight: normal;/g)?.length).toBe(1);
  });

  it("real-world shape (all flags false on root, bold on first segment)", () => {
    const html = autoToHTML({
      bold: true,
      color: "red",
      extra: [{ bold: false, color: "dark_gray", extra: [{ color: "dark_red", text: "DO NOT JOIN" }], text: "| " }],
      italic: false,
      obfuscated: false,
      strikethrough: false,
      text: "RECORDING ",
      underlined: false,
    });
    expect(html).toContain('<span style="color:#555555;font-weight: normal;">| ');
  });
});
