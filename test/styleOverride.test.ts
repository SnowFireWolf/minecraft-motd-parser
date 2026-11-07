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

  it("cancel is not repeated on a leaf when an ancestor already cancelled", () => {
    const html = JSONToHTML({
      text: "",
      bold: true,
      extra: [{ text: "", bold: false, extra: [{ text: "d", color: "red", bold: false }] }],
    });
    // middle node has no content of its own and emits one cancel span;
    // the leaf sees bold as already cancelled, so only its colour is emitted
    expect(html).toBe(
      '<span style="font-weight: bold;"><span style="font-weight: normal;"><span style="color:#FF5555;">d</span></span></span>',
    );
  });

  it("bold parent does not leak into italic cancel (flags are independent)", () => {
    const html = JSONToHTML({
      text: "",
      bold: true,
      extra: [{ text: "x", italic: false }],
    });
    expect(html).toBe('<span style="font-weight: bold;">x</span>');
  });

  it("cancel bold and keep italic on the same child", () => {
    const html = JSONToHTML({
      text: "",
      bold: true,
      italic: true,
      extra: [{ text: "x", bold: false }],
    });
    expect(html).toBe(
      '<span style="font-weight: bold;font-style: italic;"><span style="font-weight: normal;">x</span></span>',
    );
  });

  it("underlined:false / strikethrough:false cannot be cancelled (documented limitation)", () => {
    const html = JSONToHTML({
      text: "",
      underlined: true,
      extra: [{ text: "x", underlined: false }],
    });
    expect(html).toBe('<span style="text-decoration:underline;">x</span>');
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
    expect(html).toBe(
      '<span style="color:#FF5555;font-weight: bold;">RECORDING <span style="color:#555555;font-weight: normal;">| <span style="color:#AA0000;">DO NOT JOIN</span></span></span>',
    );
  });
});
