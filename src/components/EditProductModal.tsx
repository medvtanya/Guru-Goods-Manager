import { useEffect, useState, type FormEvent } from "react";
import type { Product } from "../types/product";

export interface EditProductModalProps {
  product: Product | null;
  open: boolean;
  onClose: () => void;
  onSave: (
    id: number,
    data: Pick<Product, "title" | "price" | "brand" | "sku">
  ) => Promise<void>;
}

export function EditProductModal({
  product,
  open,
  onClose,
  onSave,
}: EditProductModalProps): JSX.Element | null {
  const [title, setTitle] = useState("");
  const [price, setPrice] = useState("");
  const [brand, setBrand] = useState("");
  const [sku, setSku] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (product && open) {
      setTitle(product.title);
      setPrice(String(product.price));
      setBrand(product.brand ?? "");
      setSku(product.sku);
      setError(null);
    }
  }, [product, open]);

  if (!open || !product) return null;

  const runSave = async (): Promise<void> => {
    setError(null);
    const priceNum = Number(price.replace(/\s/g, "").replace(",", "."));
    if (!title.trim()) {
      setError("Укажите наименование");
      return;
    }
    if (Number.isNaN(priceNum) || priceNum < 0) {
      setError("Укажите корректную цену");
      return;
    }
    setSaving(true);
    try {
      await onSave(product.id, {
        title: title.trim(),
        price: priceNum,
        brand: brand.trim() || undefined,
        sku: sku.trim(),
      });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Не удалось сохранить");
    } finally {
      setSaving(false);
    }
  };

  const handleFormSubmit = (e: FormEvent<HTMLFormElement>): void => {
    e.preventDefault();
    void runSave();
  };

  return (
    <div className="modal-backdrop" role="presentation" onClick={onClose}>
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="edit-product-title"
        onClick={(ev) => ev.stopPropagation()}
      >
        <h3 id="edit-product-title">Редактирование</h3>
        <form onSubmit={handleFormSubmit}>
          {error ? <p className="form-api-error">{error}</p> : null}
          <div className="field-group">
            <label className="field-label" htmlFor="edit-title">
              Наименование
            </label>
            <input
              id="edit-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>
          <div className="field-group">
            <label className="field-label" htmlFor="edit-price">
              Цена, ₽
            </label>
            <input
              id="edit-price"
              inputMode="decimal"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
            />
          </div>
          <div className="field-group">
            <label className="field-label" htmlFor="edit-brand">
              Вендор
            </label>
            <input
              id="edit-brand"
              value={brand}
              onChange={(e) => setBrand(e.target.value)}
            />
          </div>
          <div className="field-group">
            <label className="field-label" htmlFor="edit-sku">
              Артикул
            </label>
            <input
              id="edit-sku"
              value={sku}
              onChange={(e) => setSku(e.target.value)}
            />
          </div>
          <div className="modal-actions">
            <button type="button" className="btn-secondary" onClick={onClose}>
              Отмена
            </button>
            <button type="submit" className="btn-add" disabled={saving}>
              {saving ? "Сохранение…" : "Сохранить"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
