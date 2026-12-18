"use client";

import React, { useMemo, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Loader2,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react";

export interface ColumnDef<T> {
  key: string;
  header: string;
  render: (row: T) => React.ReactNode;
}

export interface FieldOption {
  label: string;
  value: string | number;
}

export interface FieldDef {
  name: string;
  label: string;
  type:
    | "text"
    | "number"
    | "textarea"
    | "date"
    | "select"
    | "multiselect"
    | "checkbox";
  required?: boolean;
  placeholder?: string;
  options?: FieldOption[];
  disabledOnEdit?: boolean;
}

interface CrudTableProps<T> {
  title: string;
  description?: string;
  rows: T[];
  getRowKey: (row: T) => string;
  searchFilter: (row: T, query: string) => boolean;
  columns: ColumnDef<T>[];
  fields?: FieldDef[];
  createLabel?: string;
  canCreate?: boolean;
  canEdit?: boolean;
  canDelete?: boolean;
  initialFormValues?: (row: T | null) => Record<string, unknown>;
  onSave?: (
    values: Record<string, unknown>,
    editingRow: T | null
  ) => Promise<void>;
  onDelete?: (row: T) => Promise<void>;
  extraActions?: (row: T) => React.ReactNode;
  pageSize?: number;
}

export function CrudTable<T>({
  title,
  description,
  rows,
  getRowKey,
  searchFilter,
  columns,
  fields = [],
  createLabel = "Tambah Data",
  canCreate = true,
  canEdit = true,
  canDelete = true,
  initialFormValues,
  onSave,
  onDelete,
  extraActions,
  pageSize = 10,
}: CrudTableProps<T>) {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingRow, setEditingRow] = useState<T | null>(null);
  const [formValues, setFormValues] = useState<Record<string, unknown>>({});
  const [saving, setSaving] = useState(false);

  const [deletingRow, setDeletingRow] = useState<T | null>(null);
  const [deleting, setDeleting] = useState(false);

  const filtered = useMemo(() => {
    if (!search.trim()) return rows;
    return rows.filter((r) => searchFilter(r, search.trim().toLowerCase()));
  }, [rows, search, searchFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice(
    (safePage - 1) * pageSize,
    safePage * pageSize
  );

  const openCreate = () => {
    setEditingRow(null);
    setFormValues(initialFormValues ? initialFormValues(null) : {});
    setModalOpen(true);
  };

  const openEdit = (row: T) => {
    setEditingRow(row);
    setFormValues(initialFormValues ? initialFormValues(row) : {});
    setModalOpen(true);
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!onSave) return;
    setSaving(true);
    try {
      await onSave(formValues, editingRow);
      setModalOpen(false);
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingRow || !onDelete) return;
    setDeleting(true);
    try {
      await onDelete(deletingRow);
      setDeletingRow(null);
    } finally {
      setDeleting(false);
    }
  };

  const toggleMultiselect = (fieldName: string, val: string | number) => {
    const current = Array.isArray(formValues[fieldName])
      ? (formValues[fieldName] as (string | number)[])
      : [];
    const exists = current.includes(val);
    const next = exists
      ? current.filter((v) => v !== val)
      : [...current, val];
    setFormValues((prev) => ({ ...prev, [fieldName]: next }));
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#0F172A] tracking-tight">
            {title}
          </h1>
          {description && (
            <p className="mt-1 text-sm text-[#475569]">{description}</p>
          )}
        </div>

        {canCreate && onSave && fields.length > 0 && (
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-2 rounded-[10px] bg-[#1568B8] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0F5298] transition-colors self-start sm:self-auto"
          >
            <Plus className="h-4 w-4" />
            {createLabel}
          </button>
        )}
      </div>

      <div className="relative max-w-sm">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#94A3B8]" />
        <input
          type="search"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          placeholder="Cari data..."
          aria-label="Cari data tabel"
          className="w-full rounded-[12px] border border-[#E2E8F0] bg-white py-2 pl-10 pr-4 text-sm text-[#0F172A] placeholder-[#94A3B8] focus:border-[#1568B8] focus:outline-none focus:ring-2 focus:ring-[#1568B8]/20"
        />
      </div>

      <div className="overflow-x-auto rounded-[14px] border border-[#E2E8F0] bg-white">
        <table className="w-full text-left text-sm">
          <thead className="sticky top-0 border-b border-[#E2E8F0] bg-[#F8FAFC] text-xs uppercase text-[#475569]">
            <tr>
              {columns.map((col) => (
                <th key={col.key} className="px-4 py-3 font-semibold">
                  {col.header}
                </th>
              ))}
              {(canEdit || canDelete || extraActions) && (
                <th className="px-4 py-3 font-semibold text-right">Aksi</th>
              )}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2E8F0]">
            {paginated.length === 0 ? (
              <tr>
                <td
                  colSpan={
                    columns.length +
                    (canEdit || canDelete || extraActions ? 1 : 0)
                  }
                  className="px-4 py-8 text-center text-[#475569]"
                >
                  Tidak ada data ditemukan.
                </td>
              </tr>
            ) : (
              paginated.map((row) => (
                <tr
                  key={getRowKey(row)}
                  className="even:bg-[#F8FAFC]/60 hover:bg-[#EFF6FF]/40 transition-colors"
                >
                  {columns.map((col) => (
                    <td key={col.key} className="px-4 py-3 text-[#0F172A]">
                      {col.render(row)}
                    </td>
                  ))}
                  {(canEdit || canDelete || extraActions) && (
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center justify-end gap-1.5">
                        {extraActions && extraActions(row)}
                        {canEdit && onSave && fields.length > 0 && (
                          <button
                            type="button"
                            onClick={() => openEdit(row)}
                            aria-label="Edit"
                            className="rounded-[8px] border border-[#E2E8F0] bg-white p-1.5 text-[#475569] hover:border-[#1568B8] hover:text-[#1568B8] transition-colors"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                        )}
                        {canDelete && onDelete && (
                          <button
                            type="button"
                            onClick={() => setDeletingRow(row)}
                            aria-label="Hapus"
                            className="rounded-[8px] border border-red-200 bg-red-50 p-1.5 text-[#DC2626] hover:bg-red-100 transition-colors"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  )}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-between text-sm text-[#475569]">
          <span>
            Menampilkan {paginated.length} dari {filtered.length} data
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="rounded-[8px] border border-[#E2E8F0] bg-white p-1.5 text-[#0F172A] hover:border-[#1568B8] disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="font-medium text-[#0F172A]">
              {safePage} / {totalPages}
            </span>
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="rounded-[8px] border border-[#E2E8F0] bg-white p-1.5 text-[#0F172A] hover:border-[#1568B8] disabled:opacity-40"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-xs"
        >
          <div className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-[#0F172A]">
                {editingRow ? "Edit Data" : createLabel}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Tutup modal"
                className="text-[#94A3B8] hover:text-[#0F172A]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleFormSubmit} className="space-y-4">
              {fields.map((field) => {
                const disabled = Boolean(editingRow && field.disabledOnEdit);
                const val = formValues[field.name];

                if (field.type === "checkbox") {
                  return (
                    <label
                      key={field.name}
                      className="flex items-center gap-2.5 text-sm font-medium text-[#0F172A] cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={Boolean(val)}
                        disabled={disabled}
                        onChange={(e) =>
                          setFormValues((prev) => ({
                            ...prev,
                            [field.name]: e.target.checked,
                          }))
                        }
                        className="h-4 w-4 rounded border-[#CBD5E1] accent-[#1568B8]"
                      />
                      {field.label}
                    </label>
                  );
                }

                if (field.type === "multiselect") {
                  const selected = Array.isArray(val) ? val : [];
                  return (
                    <div key={field.name}>
                      <p className="mb-1.5 text-xs font-semibold text-[#475569]">
                        {field.label}
                      </p>
                      <div className="flex flex-wrap gap-2 rounded-[10px] border border-[#E2E8F0] bg-[#F8FAFC] p-3 max-h-40 overflow-y-auto">
                        {(field.options ?? []).map((opt) => {
                          const isChecked = selected.includes(opt.value);
                          return (
                            <button
                              key={opt.value}
                              type="button"
                              onClick={() =>
                                toggleMultiselect(field.name, opt.value)
                              }
                              className={`rounded-md px-2.5 py-1 text-xs font-medium border transition-colors ${
                                isChecked
                                  ? "border-[#1568B8] bg-[#EFF6FF] text-[#1568B8] font-semibold"
                                  : "border-[#E2E8F0] bg-white text-[#475569] hover:text-[#0F172A]"
                              }`}
                            >
                              {opt.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                }

                return (
                  <div key={field.name}>
                    <label className="mb-1 block text-xs font-semibold text-[#0F172A]">
                      {field.label}
                    </label>
                    {field.type === "textarea" ? (
                      <textarea
                        rows={3}
                        required={field.required}
                        disabled={disabled}
                        value={String(val ?? "")}
                        placeholder={field.placeholder}
                        onChange={(e) =>
                          setFormValues((prev) => ({
                            ...prev,
                            [field.name]: e.target.value,
                          }))
                        }
                        className="w-full rounded-[10px] border border-[#CBD5E1] bg-white px-3 py-2 text-sm text-[#0F172A] placeholder-[#94A3B8] focus:border-[#1568B8] focus:outline-none focus:ring-2 focus:ring-[#1568B8]/20 disabled:bg-[#F1F5F9] disabled:text-[#64748B]"
                      />
                    ) : field.type === "select" ? (
                      <select
                        required={field.required}
                        disabled={disabled}
                        value={String(val ?? "")}
                        onChange={(e) =>
                          setFormValues((prev) => ({
                            ...prev,
                            [field.name]: e.target.value,
                          }))
                        }
                        className="w-full rounded-[10px] border border-[#CBD5E1] bg-white px-3 py-2 text-sm text-[#0F172A] focus:border-[#1568B8] focus:outline-none focus:ring-2 focus:ring-[#1568B8]/20 disabled:bg-[#F1F5F9] disabled:text-[#64748B]"
                      >
                        <option value="">-- Pilih --</option>
                        {(field.options ?? []).map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <input
                        type={field.type}
                        required={field.required}
                        disabled={disabled}
                        value={String(val ?? "")}
                        placeholder={field.placeholder}
                        onChange={(e) =>
                          setFormValues((prev) => ({
                            ...prev,
                            [field.name]: e.target.value,
                          }))
                        }
                        className="w-full rounded-[10px] border border-[#CBD5E1] bg-white px-3 py-2 text-sm text-[#0F172A] placeholder-[#94A3B8] focus:border-[#1568B8] focus:outline-none focus:ring-2 focus:ring-[#1568B8]/20 disabled:bg-[#F1F5F9] disabled:text-[#64748B]"
                      />
                    )}
                  </div>
                );
              })}

              <div className="flex justify-end gap-2 pt-3 border-t border-[#E2E8F0]">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-[10px] border border-[#CBD5E1] bg-white px-4 py-2 text-sm font-medium text-[#475569] hover:bg-[#F1F5F9] hover:text-[#0F172A]"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 rounded-[10px] bg-[#1568B8] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0F5298] disabled:opacity-60"
                >
                  {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                  Simpan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {deletingRow && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-xs"
        >
          <div className="w-full max-w-sm rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-2xl space-y-4">
            <h2 className="text-lg font-bold text-[#0F172A]">
              Konfirmasi Hapus
            </h2>
            <p className="text-sm text-[#475569]">
              Apakah Anda yakin ingin menghapus data ini? Tindakan ini tidak
              dapat dibatalkan.
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeletingRow(null)}
                className="rounded-[10px] border border-[#CBD5E1] bg-white px-4 py-2 text-sm font-medium text-[#475569] hover:bg-[#F1F5F9] hover:text-[#0F172A]"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                disabled={deleting}
                className="inline-flex items-center gap-2 rounded-[10px] bg-[#DC2626] px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60"
              >
                {deleting && <Loader2 className="h-4 w-4 animate-spin" />}
                Hapus
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
