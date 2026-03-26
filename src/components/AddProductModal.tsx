import { useState, type FormEvent } from "react";
import type { NewProductInput } from "../types/forms";

export interface AddProductModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (product: NewProductInput) => void;
}

export function AddProductModal({
  open,
  onClose,
  onSubmit,
}: AddProductModalProps): JSX.Element | null {
  const [title, setTitle] = useState("");
  const [price, setPrice] = useState("");
  const [vendor, setVendor] = useState("");
  const [sku, setSku] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});

  if (!open) return null;

  const handleSubmit = (e: FormEvent): void => {
    e.preventDefault();
    const next: Record<string, string> = {};
    if (!title.trim()) next.title = "Обязательное поле";
    const priceNum = Number(price.replace(",", "."));
    if (!price.trim()) next.price = "Обязательное поле";
    else if (Number.isNaN(priceNum) || priceNum < 0) next.price = "Укажите корректную цену";
    if (!vendor.trim()) next.vendor = "Обязательное поле";
    if (!sku.trim()) next.sku = "Обязательное поле";
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    onSubmit({
      title: title.trim(),
      price: priceNum,
      brand: vendor.trim(),
      sku: sku.trim(),
    });
    setTitle("");
    setPrice("");
    setVendor("");
    setSku("");
    setErrors({});
    onClose();
  };

  return (
    <div className="modal-backdrop" role="presentation" onClick={onClose}>
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="add-product-title"
        onClick={(e) => e.stopPropagation()}
      >
        <h3 id="add-product-title">Новый товар</h3>
        <form onSubmit={handleSubmit}>
          <div className="field-group">
            <label className="field-label" htmlFor="add-title">
              Наименование
            </label>
            <input
              id="add-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              autoComplete="off"
            />
            {errors.title ? <p className="field-error">{errors.title}</p> : null}
          </div>
          <div className="field-group">
            <label className="field-label" htmlFor="add-price">
              Цена, ₽
            </label>
            <input
              id="add-price"
              inputMode="decimal"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
            />
            {errors.price ? <p className="field-error">{errors.price}</p> : null}
          </div>
          <div className="field-group">
            <label className="field-label" htmlFor="add-vendor">
              Вендор
            </label>
            <input
              id="add-vendor"
              value={vendor}
              onChange={(e) => setVendor(e.target.value)}
            />
            {errors.vendor ? <p className="field-error">{errors.vendor}</p> : null}
          </div>
          <div className="field-group">
            <label className="field-label" htmlFor="add-sku">
              Артикул
            </label>
            <input
              id="add-sku"
              value={sku}
              onChange={(e) => setSku(e.target.value)}
            />
            {errors.sku ? <p className="field-error">{errors.sku}</p> : null}
          </div>
          <div className="modal-actions">
            <button type="button" className="btn-secondary" onClick={onClose}>
              Отмена
            </button>
            <button type="submit" className="btn-add">
              Сохранить
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
