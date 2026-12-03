/**
 * MOCK DATA SOURCE — development only (VITE_FILES_DATA_SOURCE, default "mock").
 * `mock-file-*` ids resolve to generated placeholder images; uploads are kept in memory as data URLs.
 */
import type { FileView, FilesRepository } from "./files.types";

const palette = ["#182D40", "#76C9D5", "#D6B98C", "#8A9AA8", "#E94F37"];
const svg = (seed: number) => {
  const c = palette[seed % palette.length];
  const markup = `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="400"><rect width="640" height="400" fill="${c}"/><rect x="190" y="120" width="260" height="160" rx="16" fill="#fff" fill-opacity=".25"/></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(markup)}`;
};

const uploaded = new Map<string, FileView>();
const delay = (ms = 250) => new Promise((resolve) => setTimeout(resolve, ms));
const readAsDataUrl = (file: File) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("تعذّرت قراءة الملف."));
    reader.readAsDataURL(file);
  });

export const mockFilesApi: FilesRepository = {
  canUpload: true,

  async get(fileId) {
    await delay();
    const stored = uploaded.get(fileId);
    if (stored) return stored;
    const match = /^mock-file-(\d+)$/.exec(fileId);
    if (!match) throw new Error("تعذّر العثور على الملف.");
    return { id: fileId, status: "READY", mimeType: "image/svg+xml", sizeBytes: 400, purpose: "mock", viewUrl: svg(Number(match[1])) };
  },

  async uploadImage(file) {
    await delay(500);
    if (!file.type.startsWith("image/")) throw new Error("الملف المختار ليس صورة.");
    const view: FileView = {
      id: `mock-upload-${uploaded.size + 1}`,
      status: "READY",
      mimeType: file.type,
      sizeBytes: file.size,
      purpose: "mock",
      viewUrl: await readAsDataUrl(file),
    };
    uploaded.set(view.id, view);
    return view;
  },
};
