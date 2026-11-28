import { axiosClient } from "@/shared/api";
import type {
  CreateDepositSettingsRequest,
  CreateMovingPricingRequest,
  CreatePackingPricingRequest,
  CreateRentalPricingRequest,
  CreateStoragePricingRequest,
  DepositSettings,
  MovingPricing,
  PackingPricing,
  PaginationQuery,
  RentalPricing,
  StoragePricing,
} from "@/shared/types";

export const pricingQueryKeys = {
  all: ["pricing"] as const,
  rental: (params: PaginationQuery = {}) =>
    [...pricingQueryKeys.all, "rental", params] as const,
  moving: () => [...pricingQueryKeys.all, "moving"] as const,
  packing: () => [...pricingQueryKeys.all, "packing"] as const,
  storage: () => [...pricingQueryKeys.all, "storage"] as const,
  deposit: () => [...pricingQueryKeys.all, "deposit"] as const,
};

export const pricingApi = {
  async listRental(params: PaginationQuery = {}): Promise<RentalPricing[]> {
    const response = await axiosClient.get<RentalPricing[]>("/admin/pricing/rental", {
      params,
    });
    return response.data;
  },

  async createRental(input: CreateRentalPricingRequest): Promise<void> {
    await axiosClient.post<void>("/admin/pricing/rental", input);
  },

  async listMoving(): Promise<MovingPricing[]> {
    const response = await axiosClient.get<MovingPricing[]>("/admin/pricing/moving");
    return response.data;
  },

  async createMoving(input: CreateMovingPricingRequest): Promise<void> {
    await axiosClient.post<void>("/admin/pricing/moving", input);
  },

  async listPacking(): Promise<PackingPricing[]> {
    const response = await axiosClient.get<PackingPricing[]>("/admin/pricing/packing");
    return response.data;
  },

  async createPacking(input: CreatePackingPricingRequest): Promise<void> {
    await axiosClient.post<void>("/admin/pricing/packing", input);
  },

  async listStorage(): Promise<StoragePricing[]> {
    const response = await axiosClient.get<StoragePricing[]>("/admin/pricing/storage");
    return response.data;
  },

  async createStorage(input: CreateStoragePricingRequest): Promise<void> {
    await axiosClient.post<void>("/admin/pricing/storage", input);
  },

  async listDeposit(): Promise<DepositSettings[]> {
    const response = await axiosClient.get<DepositSettings[]>("/admin/pricing/deposit");
    return response.data;
  },

  async createDeposit(input: CreateDepositSettingsRequest): Promise<void> {
    await axiosClient.post<void>("/admin/pricing/deposit", input);
  },
};
