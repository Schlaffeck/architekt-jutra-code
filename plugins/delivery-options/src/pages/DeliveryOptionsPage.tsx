import { useCallback, useEffect, useState } from "react";
import { getSDK } from "../../../sdk";
import { DELIVERY_OPTION_TYPE, sortByName, toDeliveryOption } from "../domain";
import type { DeliveryOption } from "../domain";
import { getPermissions } from "../permissions";

export function DeliveryOptionsPage() {
  const [options, setOptions] = useState<DeliveryOption[]>([]);
  const [canManage, setCanManage] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [newName, setNewName] = useState("");
  const [newDescription, setNewDescription] = useState("");

  const loadOptions = useCallback(async () => {
    try {
      const objects = await getSDK().thisPlugin.objects.list(DELIVERY_OPTION_TYPE);
      setOptions(sortByName(objects.map(toDeliveryOption)));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load delivery options");
    }
  }, []);

  useEffect(() => {
    async function load() {
      try {
        const permissions = await getPermissions();
        setCanManage(permissions.includes("PLUGIN_MANAGEMENT"));
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to read permissions");
      }
      await loadOptions();
      setLoading(false);
    }
    void load();
  }, [loadOptions]);

  async function handleAdd() {
    const name = newName.trim();
    if (!name) {
      setError("Name is required.");
      return;
    }
    if (options.some((option) => option.name.toLowerCase() === name.toLowerCase())) {
      setError(`Delivery option "${name}" already exists.`);
      return;
    }

    setSaving(true);
    setError(null);
    try {
      await getSDK().thisPlugin.objects.save(DELIVERY_OPTION_TYPE, crypto.randomUUID(), {
        name,
        description: newDescription.trim(),
      });
      setNewName("");
      setNewDescription("");
      await loadOptions();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to add delivery option");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(option: DeliveryOption) {
    if (!window.confirm(`Delete delivery option "${option.name}"? It will no longer be offered for any product.`)) {
      return;
    }

    setSaving(true);
    setError(null);
    try {
      await getSDK().thisPlugin.objects.delete(DELIVERY_OPTION_TYPE, option.objectId);
      await loadOptions();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete delivery option");
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <div className="tc-plugin" style={{ padding: "1rem" }}>Loading...</div>;

  return (
    <div className="tc-plugin" style={{ padding: "1rem", maxWidth: 800 }}>
      <h1>Delivery Options</h1>
      <p>
        Delivery options defined here are available for every product by default. Availability can be limited per
        product in the product's Delivery tab.
      </p>
      {error && <p className="tc-error">{error}</p>}

      {canManage && (
        <section className="tc-section">
          <h2>Add delivery option</h2>
          <div className="tc-flex">
            <input
              className="tc-input"
              placeholder="Name (e.g. Courier)"
              aria-label="Name"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
            />
            <input
              className="tc-input"
              placeholder="Description (optional)"
              aria-label="Description"
              value={newDescription}
              onChange={(e) => setNewDescription(e.target.value)}
            />
            <button className="tc-primary-button" onClick={() => void handleAdd()} disabled={saving}>
              Add
            </button>
          </div>
        </section>
      )}

      <section className="tc-section">
        <h2>Defined options</h2>
        {options.length === 0 ? (
          <p>{canManage ? "No delivery options yet. Add one above." : "No delivery options have been defined yet."}</p>
        ) : (
          <table className="tc-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Description</th>
                {canManage && <th></th>}
              </tr>
            </thead>
            <tbody>
              {options.map((option) => (
                <tr key={option.objectId}>
                  <td>{option.name}</td>
                  <td>{option.description}</td>
                  {canManage && (
                    <td align="right">
                      <button
                        className="tc-ghost-button tc-ghost-button--danger"
                        onClick={() => void handleDelete(option)}
                        disabled={saving}
                      >
                        Delete
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </div>
  );
}
