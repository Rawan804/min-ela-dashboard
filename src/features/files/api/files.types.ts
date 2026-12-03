/**
 * Files contract — API spec v1.1 (ADM-032..034) and §10.1 `UploadIntent / FileView`.
 *
 *   POST /admin/files/uploads        { mimeType, sizeBytes, checksum?, purpose } → UploadIntent
 *   POST /admin/files/{id}/finalize  —                                           → FileView (only READY may be linked)
 *   GET  /admin/files/{id}                                                       → FileView
 *
 * Catalog entities (services, packages) never hold an image URL: they hold `imageFileId`, and the
 * displayable URL is `FileView.viewUrl`. Uploading is a separate flow; the id is then sent in the
 * entity's PATCH. NOT in the spec: the allowed `purpose` values, the allowed mime types / max size, the
 * HTTP method used against `uploadUrl`, and the shape of `requiredHeaders`.
 */
export type FileStatus = "PENDING" | "READY" | "REJECTED" | "DELETED"; // file_status_enum

export type FileView = {
  id: string;
  status: FileStatus;
  mimeType: string;
  sizeBytes: number;
  purpose: string;
  viewUrl?: string | null;
};

export type UploadIntent = {
  fileId: string;
  uploadUrl?: string;
  expiresAt?: string;
  requiredHeaders?: Record<string, string>; // shape assumed
};

export interface FilesRepository {
  /** False when the data source can't upload (e.g. the catalog `purpose` code isn't configured). */
  readonly canUpload: boolean;
  get(fileId: string): Promise<FileView>;
  /** Runs the whole documented flow (intent → upload → finalize) and resolves with a READY file. */
  uploadImage(file: File): Promise<FileView>;
}
