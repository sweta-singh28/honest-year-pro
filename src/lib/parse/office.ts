import type { Sheet } from "./excel";

/** Both libraries are loaded only when someone adds a file that needs them. */

export async function readWord(file: File): Promise<string> {
  const { default: mammoth } = await import("mammoth");
  const { value } = await mammoth.extractRawText({ arrayBuffer: await file.arrayBuffer() });
  return value;
}

export async function readExcel(file: File): Promise<Sheet[]> {
  const { default: readWorkbook } = await import("read-excel-file/browser");
  // Its workers start from blob: addresses, which the content security policy blocks.
  return readWorkbook(file, { worker: false });
}
