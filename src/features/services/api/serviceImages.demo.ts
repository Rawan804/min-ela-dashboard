const uploadedServiceImages = new Map<string, string>();

export function getUploadedServiceImage(id: string) {
  return uploadedServiceImages.get(id);
}

export function setUploadedServiceImage(id: string, image: string | null) {
  if (image === null) {
    uploadedServiceImages.delete(id);
    return;
  }
  uploadedServiceImages.set(id, image);
}
