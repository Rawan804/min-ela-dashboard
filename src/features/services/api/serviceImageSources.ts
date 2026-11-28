import boxRental from "../assets/box-rental.svg";
import furnitureService from "../assets/furniture-service.svg";
import movingService from "../assets/moving-service.svg";
import officeService from "../assets/office-service.svg";
import packingService from "../assets/packing-service.svg";
import storageService from "../assets/storage-service.svg";
import { getUploadedServiceImage } from "./serviceImages.demo";

const catalogServiceImages: Record<string, string> = {
  "demo-service-001": boxRental,
  "demo-service-002": movingService,
  "demo-service-003": packingService,
  "demo-service-004": storageService,
  "demo-service-005": officeService,
  "demo-service-006": furnitureService,
};

export function getCatalogServiceImage(serviceId: string) {
  return catalogServiceImages[serviceId] ?? boxRental;
}

export function getServiceImage(serviceId: string) {
  return getUploadedServiceImage(serviceId) ?? getCatalogServiceImage(serviceId);
}
