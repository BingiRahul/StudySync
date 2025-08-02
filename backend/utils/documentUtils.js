const fs = require("fs");
const path = require("path");
const pdfParse = require("pdf-parse");
const mammoth = require("mammoth");
const unzipper = require("unzipper");
const xml2js = require("xml2js");

async function extractTextFromPptx(filePath) {
  try {
    const slidesText = [];

    const directory = await unzipper.Open.file(filePath);
    const slideFiles = directory.files.filter((file) =>
      file.path.startsWith("ppt/slides/slide")
    );

    for (const file of slideFiles) {
      const content = await file.buffer();
      const parsed = await xml2js.parseStringPromise(content);

      const texts =
        parsed["p:sld"]?.["p:cSld"]?.[0]?.["p:spTree"]?.[0]?.["p:sp"] || [];

      const slideText = texts
        .map((sp) => {
          try {
            return sp["p:txBody"]?.[0]?.["a:p"]
              ?.map((p) =>
                (p["a:r"] || [])
                  .map((r) => r["a:t"]?.[0])
                  .filter(Boolean)
                  .join(" ")
              )
              .join(" ");
          } catch {
            return "";
          }
        })
        .join(" ");

      slidesText.push(slideText);
    }

    return slidesText.join("\n");
  } catch (err) {
    console.error("Error extracting text from .pptx:", err.message);
    return "";
  }
}

async function extractTextFromDocument(filePath) {
  const ext = path.extname(filePath).toLowerCase();

  try {
    if (ext === ".pdf") {
      const data = await pdfParse(fs.readFileSync(filePath));
      return data.text.trim();
    }

    if (ext === ".txt") {
      return fs.readFileSync(filePath, "utf-8").trim();
    }

    if (ext === ".docx") {
      const result = await mammoth.extractRawText({ path: filePath });
      return result.value.trim();
    }

    if (ext === ".pptx") {
      return await extractTextFromPptx(filePath);
    }

    console.warn("Unsupported file extension:", ext);
    return "";
  } catch (error) {
    console.error("Error extracting text from document:", error.message);
    return "";
  }
}

module.exports = { extractTextFromDocument };
