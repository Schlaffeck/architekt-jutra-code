import type { PluginObject } from "../../sdk";

export const DELIVERY_OPTION_TYPE = "delivery-option";

export interface DeliveryOption {
  objectId: string;
  name: string;
  description: string;
}

/**
 * Per-product delivery settings stored as plugin data on the product.
 * Options are listed as exclusions so that every option — including ones added later —
 * is available by default unless explicitly disabled for the product.
 */
export interface ProductDeliverySettings {
  disabledOptionIds: string[];
}

export function toDeliveryOption(obj: PluginObject): DeliveryOption {
  return {
    objectId: obj.objectId,
    name: obj.data.name as string,
    description: (obj.data.description as string | undefined) ?? "",
  };
}

export function toProductDeliverySettings(data: unknown): ProductDeliverySettings {
  const ids = (data as Record<string, unknown> | null)?.disabledOptionIds;
  return { disabledOptionIds: Array.isArray(ids) ? ids.map(String) : [] };
}

export function availableOptions(options: DeliveryOption[], settings: ProductDeliverySettings): DeliveryOption[] {
  return options.filter((option) => !settings.disabledOptionIds.includes(option.objectId));
}

export function sortByName(options: DeliveryOption[]): DeliveryOption[] {
  return [...options].sort((a, b) => a.name.localeCompare(b.name));
}
