import { useEffect, useState } from "react";
import { getSDK } from "../../../sdk";
import { DELIVERY_OPTION_TYPE, sortByName, toDeliveryOption, toProductDeliverySettings } from "../domain";
import type { DeliveryOption } from "../domain";
import { getPermissions } from "../permissions";

export function ProductDeliveryTab() {
  const sdk = getSDK();
  const productId = sdk.thisPlugin.productId ?? "";

  const [options, setOptions] = useState<DeliveryOption[]>([]);
  const [disabledIds, setDisabledIds] = useState<Set<string>>(new Set());
  const [canEdit, setCanEdit] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!productId) {
      setLoading(false);
      return;
    }

    async function load() {
      try {
        const [objects, data, permissions] = await Promise.all([
          sdk.thisPlugin.objects.list(DELIVERY_OPTION_TYPE),
          sdk.thisPlugin.getData(productId),
          getPermissions(),
        ]);
        const loadedOptions = sortByName(objects.map(toDeliveryOption));
        const knownIds = new Set(loadedOptions.map((option) => option.objectId));
        const settings = toProductDeliverySettings(data);
        setOptions(loadedOptions);
        setDisabledIds(new Set(settings.disabledOptionIds.filter((id) => knownIds.has(id))));
        setCanEdit(permissions.includes("EDIT"));
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load delivery options");
      } finally {
        setLoading(false);
      }
    }
    void load();
  }, [productId]);

  function toggle(optionId: string) {
    setDisabledIds((prev) => {
      const next = new Set(prev);
      if (next.has(optionId)) next.delete(optionId);
      else next.add(optionId);
      return next;
    });
  }

  async function handleSave() {
    setSaving(true);
    setError(null);
    try {
      if (disabledIds.size === 0) {
        await sdk.thisPlugin.removeData(productId);
      } else {
        await sdk.thisPlugin.setData(productId, { disabledOptionIds: [...disabledIds] });
      }
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save delivery options");
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <div className="tc-plugin" style={{ padding: "1rem" }}>Loading...</div>;

  const availableCount = options.length - disabledIds.size;

  return (
    <div className="tc-plugin" style={{ padding: "1.5rem" }}>
      <h3 style={{ margin: "0 0 0.5rem" }}>Available delivery options</h3>
      {error && <p className="tc-error">{error}</p>}

      {options.length === 0 ? (
        <p>No delivery options have been defined yet. An administrator can add them in the Delivery Options page.</p>
      ) : (
        <>
          <p style={{ margin: "0 0 1rem" }}>
            All delivery options are available by default. Uncheck the ones this product should not be shipped with.
          </p>
          <div
            role="group"
            aria-label="Delivery options for this product"
            style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}
          >
            {options.map((option) => (
              <label key={option.objectId} style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                <input
                  type="checkbox"
                  checked={!disabledIds.has(option.objectId)}
                  onChange={() => toggle(option.objectId)}
                  disabled={!canEdit || saving}
                />
                <span>
                  {option.name}
                  {option.description && <span style={{ color: "#64748b" }}> — {option.description}</span>}
                </span>
              </label>
            ))}
          </div>
          {availableCount === 0 && (
            <p className="tc-error">No delivery option is selected — this product cannot be delivered.</p>
          )}
          {canEdit && (
            <div className="tc-flex" style={{ marginTop: "1rem" }}>
              <button className="tc-primary-button" onClick={() => void handleSave()} disabled={saving}>
                {saved ? "Saved!" : saving ? "Saving..." : "Save"}
              </button>
              <button
                className="tc-ghost-button"
                onClick={() => setDisabledIds(new Set())}
                disabled={saving || disabledIds.size === 0}
              >
                Allow all
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
