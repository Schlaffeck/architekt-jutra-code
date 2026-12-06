import { useEffect, useState } from "react";
import { getSDK } from "../../../sdk";
import {
  DELIVERY_OPTION_TYPE,
  availableOptions,
  sortByName,
  toDeliveryOption,
  toProductDeliverySettings,
} from "../domain";
import type { DeliveryOption } from "../domain";

export function ProductDeliveryInfo() {
  const sdk = getSDK();
  const productId = sdk.thisPlugin.productId ?? "";

  const [options, setOptions] = useState<DeliveryOption[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!productId) return;

    async function load() {
      try {
        const [objects, data] = await Promise.all([
          sdk.thisPlugin.objects.list(DELIVERY_OPTION_TYPE),
          sdk.thisPlugin.getData(productId),
        ]);
        const all = sortByName(objects.map(toDeliveryOption));
        setOptions(availableOptions(all, toProductDeliverySettings(data)));
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load delivery options");
      }
    }
    void load();
  }, [productId]);

  if (error) return <span className="tc-error">{error}</span>;
  if (options === null) return null;

  return (
    <div className="tc-plugin tc-flex" style={{ flexWrap: "wrap", alignItems: "center" }}>
      <strong>Delivery:</strong>
      {options.length === 0 ? (
        <span className="tc-badge tc-badge--danger">No delivery options available</span>
      ) : (
        options.map((option) => (
          <span key={option.objectId} className="tc-badge tc-badge--success" title={option.description || undefined}>
            {option.name}
          </span>
        ))
      )}
    </div>
  );
}
