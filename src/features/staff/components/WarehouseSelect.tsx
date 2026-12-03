import type { Warehouse } from "../types";
import { SelectField } from "./SelectField";

type Props = {
  id?: string;
  value: string;
  onChange: (value: string) => void;
  /** Pass the active ones for forms, all of them for the list filter. */
  warehouses: Warehouse[];
  loading?: boolean;
  placeholder: string;
  invalid?: boolean;
  "aria-label"?: string;
};

export function WarehouseSelect({ warehouses, ...props }: Props) {
  return (
    <SelectField
      {...props}
      options={warehouses.map((warehouse) => ({ value: warehouse.id, label: warehouse.name }))}
    />
  );
}
