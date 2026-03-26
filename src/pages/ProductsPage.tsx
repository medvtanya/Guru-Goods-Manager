import {
  ArrowDownNarrowWide,
  ArrowUpNarrowWide,
  Bell,
  Globe,
  ListFilter,
  Mail,
  MoreHorizontal,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  SlidersHorizontal,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  fetchProducts,
  searchProducts,
  updateProductRemote,
} from "../api/products";
import { AddProductModal } from "../components/AddProductModal";
import { EditProductModal } from "../components/EditProductModal";
import { StockBars } from "../components/StockBars";
import { useAuth } from "../contexts/AuthContext";
import { useToast } from "../contexts/ToastContext";
import { formatCategory, formatPriceRub } from "../lib/format";
import { loadSort, saveSort } from "../lib/sortStorage";
import type { NewProductInput } from "../types/forms";
import type { Product, SortField, SortOrder } from "../types/product";

const PAGE_SIZE = 20;

const SORT_LABELS: Record<SortField, string> = {
  title: "Наименование",
  brand: "Вендор",
  sku: "Артикул",
  rating: "Оценка",
  price: "Цена",
  stock: "Количество",
};

function isSortField(v: string): v is SortField {
  return v in SORT_LABELS;
}

export function ProductsPage(): JSX.Element {
  const { token, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const initialSort = useMemo(() => {
    const p = loadSort();
    if (p && isSortField(p.field) && (p.order === "asc" || p.order === "desc")) {
      return p;
    }
    return { field: "title" as SortField, order: "asc" as SortOrder };
  }, []);

  const [sortField, setSortField] = useState<SortField>(initialSort.field);
  const [sortOrder, setSortOrder] = useState<SortOrder>(initialSort.order);
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [apiProducts, setApiProducts] = useState<Product[]>([]);
  const [apiTotal, setApiTotal] = useState(0);
  const [localExtras, setLocalExtras] = useState<Product[]>([]);
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const [addOpen, setAddOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<Product | null>(null);
  const [sortMenuOpen, setSortMenuOpen] = useState(false);
  const [fetchNonce, setFetchNonce] = useState(0);
  const sortMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const t = window.setTimeout(() => setDebouncedSearch(searchInput.trim()), 400);
    return () => window.clearTimeout(t);
  }, [searchInput]);

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, sortField, sortOrder]);

  useEffect(() => {
    saveSort({ field: sortField, order: sortOrder });
  }, [sortField, sortOrder]);

  useEffect(() => {
    function onDocClick(e: MouseEvent): void {
      if (
        sortMenuRef.current &&
        !sortMenuRef.current.contains(e.target as Node)
      ) {
        setSortMenuOpen(false);
      }
    }
    document.addEventListener("click", onDocClick);
    return () => document.removeEventListener("click", onDocClick);
  }, []);

  useEffect(() => {
    let cancelled = false;
    async function load(): Promise<void> {
      setLoading(true);
      const skip = (page - 1) * PAGE_SIZE;
      try {
        if (debouncedSearch) {
          const data = await searchProducts({
            q: debouncedSearch,
            skip,
            limit: PAGE_SIZE,
            sortBy: sortField,
            order: sortOrder,
            token,
          });
          if (!cancelled) {
            setApiProducts(data.products);
            setApiTotal(data.total);
          }
        } else {
          const data = await fetchProducts({
            skip,
            limit: PAGE_SIZE,
            sortBy: sortField,
            order: sortOrder,
            token,
          });
          if (!cancelled) {
            setApiProducts(data.products);
            setApiTotal(data.total);
          }
        }
      } catch {
        if (!cancelled) {
          setApiProducts([]);
          setApiTotal(0);
          showToast("Не удалось загрузить товары");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, [
    page,
    debouncedSearch,
    sortField,
    sortOrder,
    token,
    fetchNonce,
    showToast,
  ]);

  const rows = useMemo(() => {
    if (page === 1) return [...localExtras, ...apiProducts];
    return apiProducts;
  }, [page, localExtras, apiProducts]);

  const totalCount = apiTotal + localExtras.length;

  const rangeLabel = useMemo(() => {
    const skip = (page - 1) * PAGE_SIZE;
    const extra = localExtras.length;
    if (rows.length === 0) return "Нет данных";
    if (page === 1) {
      const end = extra + apiProducts.length;
      return `Показано 1–${end} из ${totalCount}`;
    }
    const start = extra + skip + 1;
    const end = extra + skip + apiProducts.length;
    return `Показано ${start}–${end} из ${totalCount}`;
  }, [page, rows.length, localExtras.length, apiProducts.length, totalCount]);

  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));

  const toggleSort = useCallback(
    (field: SortField): void => {
      setSortField((prevF) => {
        if (prevF === field) {
          setSortOrder((o) => (o === "asc" ? "desc" : "asc"));
          return prevF;
        }
        setSortOrder("asc");
        return field;
      });
    },
    []
  );

  const refresh = useCallback((): void => {
    setFetchNonce((n) => n + 1);
  }, []);

  const toggleRowSelect = useCallback((id: number): void => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const toggleSelectAll = useCallback((): void => {
    const ids = rows.map((r) => r.id);
    const allOn = ids.length > 0 && ids.every((id) => selected.has(id));
    setSelected((prev) => {
      if (allOn) {
        const next = new Set(prev);
        ids.forEach((id) => next.delete(id));
        return next;
      }
      const next = new Set(prev);
      ids.forEach((id) => next.add(id));
      return next;
    });
  }, [rows, selected]);

  const handleAdd = useCallback(
    (input: NewProductInput): void => {
      const newProduct: Product = {
        id: -Date.now(),
        title: input.title,
        price: input.price,
        brand: input.brand,
        sku: input.sku,
        category: "Новое",
        description: "",
        discountPercentage: 0,
        rating: 4.2,
        stock: 0,
        thumbnail: "",
        images: [],
      };
      setLocalExtras((prev) => [newProduct, ...prev]);
      showToast("Товар добавлен");
    },
    [showToast]
  );

  const handleSaveEdit = useCallback(
    async (
      id: number,
      data: Pick<Product, "title" | "price" | "brand" | "sku">
    ): Promise<void> => {
      if (id < 0) {
        setLocalExtras((prev) =>
          prev.map((p) =>
            p.id === id
              ? {
                  ...p,
                  ...data,
                }
              : p
          )
        );
        showToast("Изменения сохранены");
        return;
      }
      const updated = await updateProductRemote(
        id,
        {
          title: data.title,
          price: data.price,
          brand: data.brand,
          sku: data.sku,
        },
        token
      );
      const patchRow = (p: Product): Product => ({
        ...p,
        ...updated,
        /* Ответ DummyJSON часто без `sku` — подставляем введённые значения. */
        title: data.title,
        price: data.price,
        sku: data.sku,
        brand: data.brand ?? updated.brand ?? p.brand,
      });
      setApiProducts((prev) =>
        prev.map((p) => (p.id === id ? patchRow(p) : p))
      );
      setLocalExtras((prev) =>
        prev.map((p) => (p.id === id ? patchRow(p) : p))
      );
      showToast("Изменения сохранены");
    },
    [token, showToast]
  );

  const handleLogout = useCallback((): void => {
    logout();
    navigate("/login", { replace: true });
  }, [logout, navigate]);

  return (
    <div className="products-layout">
      {loading ? <div className="loading-bar" aria-hidden /> : null}
      <header className="products-header">
        <h1>Товары</h1>
        <div className="header-search">
          <span className="search-icon">
            <Search size={18} strokeWidth={1.8} />
          </span>
          <input
            type="search"
            placeholder="Найти"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            aria-label="Поиск товаров"
          />
        </div>
        <div className="header-actions">
          <button type="button" className="icon-btn" aria-label="Язык">
            <Globe size={20} strokeWidth={1.8} />
          </button>
          <button type="button" className="icon-btn" aria-label="Уведомления">
            <Bell size={20} strokeWidth={1.8} />
            <span className="badge">12</span>
          </button>
          <button type="button" className="icon-btn" aria-label="Сообщения">
            <Mail size={20} strokeWidth={1.8} />
          </button>
          <button type="button" className="icon-btn" aria-label="Настройки">
            <SlidersHorizontal size={20} strokeWidth={1.8} />
          </button>
          <button
            type="button"
            className="btn-secondary"
            style={{ marginLeft: 8 }}
            onClick={handleLogout}
          >
            Выйти
          </button>
        </div>
      </header>

      <main className="products-main">
        <div className="section-head">
          <h2>Все позиции</h2>
          <div className="toolbar-actions">
            <button
              type="button"
              className="icon-btn"
              aria-label="Обновить таблицу"
              onClick={refresh}
            >
              <RefreshCw size={20} strokeWidth={1.8} />
            </button>
            <div className="toolbar-sort-wrap" ref={sortMenuRef}>
              <button
                type="button"
                className="icon-btn"
                aria-label="Сортировка"
                aria-expanded={sortMenuOpen}
                onClick={(e) => {
                  e.stopPropagation();
                  setSortMenuOpen((v) => !v);
                }}
              >
                <ListFilter size={20} strokeWidth={1.8} />
              </button>
              {sortMenuOpen ? (
                <div className="sort-popover" role="menu">
                  {(Object.keys(SORT_LABELS) as SortField[]).map((f) => (
                    <button
                      key={f}
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        if (sortField === f) {
                          setSortOrder((o) => (o === "asc" ? "desc" : "asc"));
                        } else {
                          setSortField(f);
                          setSortOrder("asc");
                        }
                        setSortMenuOpen(false);
                      }}
                    >
                      {SORT_LABELS[f]}
                      {sortField === f
                        ? sortOrder === "asc"
                          ? " ↑"
                          : " ↓"
                        : ""}
                    </button>
                  ))}
                </div>
              ) : null}
            </div>
            <button
              type="button"
              className="btn-add"
              onClick={() => setAddOpen(true)}
            >
              <Plus size={18} strokeWidth={2.2} />
              Добавить
            </button>
          </div>
        </div>

        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th style={{ width: 44 }}>
                  <input
                    type="checkbox"
                    aria-label="Выбрать все на странице"
                    checked={
                      rows.length > 0 &&
                      rows.every((r) => selected.has(r.id))
                    }
                    onChange={toggleSelectAll}
                  />
                </th>
                <th
                  className="sortable"
                  onClick={() => toggleSort("title")}
                  scope="col"
                >
                  <span className="th-inner">
                    Наименование
                    <SortGlyph
                      active={sortField === "title"}
                      order={sortOrder}
                    />
                  </span>
                </th>
                <th
                  className="sortable"
                  onClick={() => toggleSort("brand")}
                  scope="col"
                >
                  <span className="th-inner">
                    Вендор
                    <SortGlyph
                      active={sortField === "brand"}
                      order={sortOrder}
                    />
                  </span>
                </th>
                <th
                  className="sortable"
                  onClick={() => toggleSort("sku")}
                  scope="col"
                >
                  <span className="th-inner">
                    Артикул
                    <SortGlyph
                      active={sortField === "sku"}
                      order={sortOrder}
                    />
                  </span>
                </th>
                <th
                  className="sortable"
                  onClick={() => toggleSort("rating")}
                  scope="col"
                >
                  <span className="th-inner">
                    Оценка
                    <SortGlyph
                      active={sortField === "rating"}
                      order={sortOrder}
                    />
                  </span>
                </th>
                <th
                  className="sortable"
                  onClick={() => toggleSort("price")}
                  scope="col"
                >
                  <span className="th-inner">
                    Цена, ₽
                    <SortGlyph
                      active={sortField === "price"}
                      order={sortOrder}
                    />
                  </span>
                </th>
                <th
                  className="sortable"
                  onClick={() => toggleSort("stock")}
                  scope="col"
                >
                  <span className="th-inner">
                    Количество
                    <SortGlyph
                      active={sortField === "stock"}
                      order={sortOrder}
                    />
                  </span>
                </th>
                <th scope="col" />
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 && !loading ? (
                <tr>
                  <td colSpan={8} className="empty-state">
                    Ничего не найдено
                  </td>
                </tr>
              ) : null}
              {rows.map((p) => (
                <tr
                  key={p.id}
                  className={selected.has(p.id) ? "row-selected" : undefined}
                  title="Двойной клик — редактировать"
                  onDoubleClick={() => setEditTarget(p)}
                >
                  <td onClick={(e) => e.stopPropagation()}>
                    <input
                      type="checkbox"
                      aria-label={`Выбрать ${p.title}`}
                      checked={selected.has(p.id)}
                      onChange={() => toggleRowSelect(p.id)}
                    />
                  </td>
                  <td>
                    <div className="cell-name">
                      <ProductThumb src={p.thumbnail} />
                      <div className="name-block">
                        <div className="title">{p.title}</div>
                        <div className="cat">{formatCategory(p.category)}</div>
                      </div>
                    </div>
                  </td>
                  <td>{p.brand ?? "—"}</td>
                  <td>{p.sku}</td>
                  <td>
                    <span
                      className={
                        p.rating < 3.5 ? "rating-low" : undefined
                      }
                    >
                      {p.rating.toFixed(1)}/5
                    </span>
                  </td>
                  <td>{formatPriceRub(p.price)}</td>
                  <td>
                    <StockBars />
                  </td>
                  <td
                    onClick={(e) => e.stopPropagation()}
                    onDoubleClick={(e) => e.stopPropagation()}
                  >
                    <div className="row-actions">
                      <button
                        type="button"
                        className="action-circle primary"
                        aria-label={`Редактировать: ${p.title}`}
                        onClick={() => setEditTarget(p)}
                      >
                        <Pencil size={16} strokeWidth={2.2} />
                      </button>
                      <div
                        className="action-circle muted"
                        aria-hidden
                        title="Скоро"
                      >
                        <MoreHorizontal size={16} />
                      </div>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="pagination-bar">
          <span>{rangeLabel}</span>
          <div className="pagination-controls">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              aria-label="Предыдущая страница"
            >
              &lt;
            </button>
            {getVisiblePages(page, totalPages).map((n) => (
              <button
                key={n}
                type="button"
                className={page === n ? "active" : undefined}
                onClick={() => setPage(n)}
              >
                {n}
              </button>
            ))}
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              aria-label="Следующая страница"
            >
              &gt;
            </button>
          </div>
        </div>
      </main>

      <AddProductModal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        onSubmit={handleAdd}
      />
      <EditProductModal
        open={editTarget !== null}
        product={editTarget}
        onClose={() => setEditTarget(null)}
        onSave={handleSaveEdit}
      />
    </div>
  );
}

function SortGlyph({
  active,
  order,
}: {
  active: boolean;
  order: SortOrder;
}): JSX.Element {
  if (!active) {
    return <span style={{ opacity: 0.35 }} aria-hidden>⇅</span>;
  }
  return order === "asc" ? (
    <ArrowUpNarrowWide size={16} aria-hidden />
  ) : (
    <ArrowDownNarrowWide size={16} aria-hidden />
  );
}

function getVisiblePages(current: number, total: number): number[] {
  const maxButtons = 5;
  if (total <= maxButtons) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }
  const start = Math.max(
    1,
    Math.min(current - 2, total - maxButtons + 1)
  );
  return Array.from({ length: maxButtons }, (_, i) => start + i);
}

function ProductThumb({ src }: { src: string }): JSX.Element {
  const [ok, setOk] = useState(true);
  if (!src || !ok) {
    return <div className="thumb-placeholder" aria-hidden />;
  }
  return (
    <img
      className="thumb"
      src={src}
      alt=""
      onError={() => setOk(false)}
    />
  );
}
