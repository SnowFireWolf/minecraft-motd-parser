import { motdJsonType } from "../types";
import {
  extraFontStyles,
  colorCodeToHex,
  extraColorsToHex,
} from "../styleLibrary";
import {
  isMotdJSONType,
} from "../utils";
import textToHTML from "./textToHTML";



/**
 * Inherited font state from ancestor nodes.
 * Only the inherited CSS properties (bold / italic) need to be tracked:
 * a child can cancel them with `font-weight: normal` / `font-style: normal`.
 * (underline / line-through cannot be cancelled by a nested span in CSS.)
 */
interface InheritedStyle {
  bold?: boolean;
  italic?: boolean;
}

/**
 * Convert JSON to HTML.
 *
 * `bold: false` / `italic: false` on a child node cancel a style inherited
 * from an ancestor. Other flags (underlined / strikethrough / obfuscated)
 * cannot be cancelled by a nested `<span>`.
 *
 * @param sourceJson
 * @returns HTML string
 */
export default function parseJSONToHTML(
  sourceJson: motdJsonType,
): string {
  return renderJSON(sourceJson, {});
}

function renderJSON(
  sourceJson: motdJsonType,
  inherited: InheritedStyle,
): string {
  let htmlElement = "";
  let colorStyle = "";
  let fontStyle = "";

  // effective state passed down to children (own explicit value wins over inherited)
  const effective: InheritedStyle = {
    bold: typeof sourceJson.bold === "boolean" ? sourceJson.bold : inherited.bold,
    italic: typeof sourceJson.italic === "boolean" ? sourceJson.italic : inherited.italic,
  };

  // console.log('sourceJson', sourceJson);
  // console.log('---------');

  for (let key of Object.keys(sourceJson)) {
    // console.log('sourceJson key', key);
    key = key.toLowerCase();

    // text styles
    if (Object.hasOwn(extraFontStyles, key)) {
      if (sourceJson[key]) {
        fontStyle += extraFontStyles[key];
      } else if (sourceJson[key] === false) {
        // explicit `false` cancels a style inherited from a parent node,
        // only emit it when there is actually something to cancel
        if (key === "bold" && inherited.bold) {
          fontStyle += "font-weight: normal;";
        } else if (key === "italic" && inherited.italic) {
          fontStyle += "font-style: normal;";
        }
      }
    }

    // color
    if (key === "color") {
      const colorKey = sourceJson[key];
      let colorHex = "";

      if (typeof colorKey === "string") {
        // Hex color
        if (Object.hasOwn(extraColorsToHex, colorKey)) {
          colorHex = extraColorsToHex[colorKey];
          // color code
        } else if (Object.hasOwn(colorCodeToHex, colorKey)) {
          colorHex = colorCodeToHex[colorKey];
          // custom color
        } else {
          const customHexColorMatches = colorKey.match(
            /^#([-+]?0+|\+?0*[1-9A-Fa-f][0-9A-Fa-f]{0,5})$/,
          );

          if (customHexColorMatches !== null) {
            // custom hex color code mode
            colorHex =
              "#" +
              customHexColorMatches[1].replace(/^[-+]?0*/, "").padStart(6, "0");
          }
        }
      }

      if(colorHex !== "") {
        colorStyle = `color:${colorHex};`;
      }
    }

    // extra
    if (key === "extra" && typeof sourceJson.extra === "object") {
      // ---------- with extra text ----------
      if (
        typeof sourceJson.text === "string" ||
        typeof sourceJson.text === "number"
      ) {
        // content to html
        htmlElement += textToHTML(String(sourceJson.text));
      }

      // ---------- foreach extra data and parse ----------
      for (const sourceJsonExtra of sourceJson.extra) {
        // console.log('sourceJsonExtra', sourceJsonExtra);
        if (typeof sourceJsonExtra === "string") {
          // Process string elements directly with textToHTML
          htmlElement += textToHTML(sourceJsonExtra);
        } else if (isMotdJSONType(sourceJsonExtra)) {
          htmlElement += renderJSON(sourceJsonExtra, effective);
        }
      }
    }
  }

  // ---------- without extra text content ----------
  if (sourceJson.extra === undefined && sourceJson.text !== undefined) {
    const currentText = sourceJson.text;
    if (
      typeof sourceJson.text === "string" ||
      typeof sourceJson.text === "number"
    ) {
      // convert all type to string
      htmlElement += textToHTML(String(currentText));
    }
  }



  let returnHTML = "";
  if (fontStyle.length !== 0 || colorStyle.length !== 0) {
    returnHTML = `<span style="${colorStyle + fontStyle}">${htmlElement}</span>`;
  } else {
    returnHTML = htmlElement;
  }

  return returnHTML;
}
