import axios from "axios";
import { axiosClient } from "@/shared/api";
import type { ApiEnvelope } from "@/shared/api";
import type { FileView, FilesRepository, UploadIntent } from "./files.types";

export const fileQueryKeys = { one: (fileId: string) => ["files", fileId] as const };

const fileUrl = (id: string) => `/admin/files/${encodeURIComponent(id)}`;

/**
 * The `purpose` whitelist is not documented. It must be supplied via VITE_CATALOG_IMAGE_PURPOSE
 * (the backend's code for catalog images); without it, uploading is disabled rather than guessed.
 */
const CATALOG_IMAGE_PURPOSE = import.meta.env.VITE_CATALOG_IMAGE_PURPOSE?.trim() || "";

export const realFilesApi: FilesRepository = {
  canUpload: CATALOG_IMAGE_PURPOSE !== "",

  async get(fileId) {
    const response = await axiosClient.get<ApiEnvelope<FileView>>(fileUrl(fileId));
    return response.data.data;
  },

  async uploadImage(file) {
    const intent = await axiosClient.post<ApiEnvelope<UploadIntent>>("/admin/files/uploads", {
      mimeType: file.type,
      sizeBytes: file.size,
      purpose: CATALOG_IMAGE_PURPOSE,
    });
    const { fileId, uploadUrl, requiredHeaders } = intent.data.data;
    if (!uploadUrl) throw new Error("لم يُرجع الخادم رابط رفع للصورة.");

    // Signed storage URL: plain axios, so the admin bearer token is NOT sent to the storage host.
    // PUT is an assumption — the spec only says "URL مؤقت مقترح".
    await axios.put(uploadUrl, file, { headers: { "Content-Type": file.type, ...requiredHeaders } });

    const finalized = await axiosClient.post<ApiEnvelope<FileView>>(`${fileUrl(fileId)}/finalize`);
    if (finalized.data.data.status !== "READY") throw new Error("لم يقبل الخادم الصورة. جرّب ملفاً آخر.");
    return finalized.data.data;
  },
};
