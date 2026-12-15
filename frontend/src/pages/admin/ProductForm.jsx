import { useState } from "react";
import { useFieldArray, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Trash2 } from "lucide-react";
import { useCategories, useProductMutations } from "../../api/hooks.js";
import { applyFieldErrors } from "../../api/client.js";
import Dialog from "../../components/Dialog.jsx";
import { Button, Field, FormError } from "../../components/ui.jsx";
import { productSchema } from "../../lib/schemas.js";
import { sizeLabel } from "../../lib/money.js";

const ALL_SIZES = ["XS", "S", "M", "L", "XL", "XXL", "ONE"];
const FIELDS = ["name", "description", "color", "price", "imageUrl", "category", "sizes"];

function toForm(product) {
  if (!product) return { name: "", description: "", color: "", price: "", imageUrl: "", category: "", sizes: [{ size: "M", stock: 10 }] };
  return {
    name: product.name,
    description: product.description || "",
    color: product.color,
    price: product.priceCents / 100,
    imageUrl: product.imageUrl || "",
    category: product.category.id,
    sizes: product.sizes.map((s) => ({ size: s.size, stock: s.stock })),
  };
}

// Create or edit. Pass a product to edit it.
export default function ProductForm({ open, onClose, product }) {
  const { data: categories = [] } = useCategories();
  const { create, update } = useProductMutations();
  const [formError, setFormError] = useState("");
  const editing = Boolean(product);
  const mutation = editing ? update : create;

  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors, dirtyFields },
  } = useForm({ resolver: zodResolver(productSchema), defaultValues: toForm(product) });
  const { fields, append, remove } = useFieldArray({ control, name: "sizes" });
  const used = (useWatch({ control, name: "sizes" }) || []).map((s) => s.size);
  const free = ALL_SIZES.filter((s) => !used.includes(s));

  const onSubmit = (values) => {
    setFormError("");
    const body = {
      name: values.name,
      description: values.description || "",
      color: values.color,
      priceCents: Math.round(values.price * 100),
      imageUrl: values.imageUrl || undefined,
      category: values.category,
      sizes: values.sizes,
    };
    // sizes replaces the whole list on the server, so send it only if it was changed
    if (editing && !dirtyFields.sizes) delete body.sizes;
    mutation.mutate(editing ? { id: product.id, body } : body, {
      onSuccess: onClose,
      onError: (e) => {
        const details = (e.details || []).map((d) => (d.field === "priceCents" ? { ...d, field: "price" } : d));
        if (applyFieldErrors({ details }, setError, FIELDS)) return;
        setFormError(e.message);
      },
    });
  };

  return (
    <Dialog open={open} onClose={onClose} title={editing ? `Edit ${product.name}` : "New product"}>
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4 p-5">
        <Field label="Name" error={errors.name?.message} {...register("name")} />
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Colour" error={errors.color?.message} {...register("color")} />
          <Field label="Price (USD)" type="number" step="0.01" min="0" inputMode="decimal" error={errors.price?.message} {...register("price")} />
        </div>
        <Field as="select" label="Category" error={errors.category?.message} {...register("category")}>
          <option value="">Choose...</option>
          {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </Field>
        <Field as="textarea" rows={3} label="Description" error={errors.description?.message} {...register("description")} />
        <Field label="Image path or URL" hint="For example /products/stitch-cap.svg" error={errors.imageUrl?.message} {...register("imageUrl")} />

        <fieldset>
          <legend className="mb-2 text-sm font-medium">Sizes and stock</legend>
          <ul className="space-y-2">
            {fields.map((f, i) => (
              <li key={f.id} className="flex items-start gap-2">
                <div className="w-28">
                  <label className="sr-only" htmlFor={`size-${i}`}>Size</label>
                  <select id={`size-${i}`} className="w-full rounded-lg border border-[var(--line)] bg-[var(--bg)] px-3 py-2.5" {...register(`sizes.${i}.size`)}>
                    {[used[i], ...free].filter((v, k, a) => v && a.indexOf(v) === k).map((s) => <option key={s} value={s}>{sizeLabel(s)}</option>)}
                  </select>
                </div>
                <div className="flex-1">
                  <label className="sr-only" htmlFor={`stock-${i}`}>Stock</label>
                  <input
                    id={`stock-${i}`}
                    type="number"
                    min="0"
                    inputMode="numeric"
                    aria-invalid={errors.sizes?.[i]?.stock ? "true" : undefined}
                    className="w-full rounded-lg border border-[var(--line)] bg-[var(--bg)] px-3 py-2.5"
                    {...register(`sizes.${i}.stock`)}
                  />
                  {errors.sizes?.[i]?.stock && <p role="alert" className="mt-1 text-sm text-[var(--accent-text)]">{errors.sizes[i].stock.message}</p>}
                </div>
                <button type="button" onClick={() => remove(i)} disabled={fields.length === 1} aria-label={`Remove size ${sizeLabel(used[i] || f.size)}`} className="rounded-full p-2.5 hover:bg-[var(--surface)] disabled:opacity-40">
                  <Trash2 size={16} />
                </button>
              </li>
            ))}
          </ul>
          {(errors.sizes?.message || errors.sizes?.root?.message) && (
            <p role="alert" className="mt-1 text-sm text-[var(--accent-text)]">{errors.sizes.message || errors.sizes.root.message}</p>
          )}
          <Button type="button" variant="secondary" className="mt-3" disabled={free.length === 0} onClick={() => append({ size: free[0], stock: 0 })}>
            Add a size
          </Button>
        </fieldset>

        <FormError>{formError}</FormError>
        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" loading={mutation.isPending}>{editing ? "Save changes" : "Create product"}</Button>
        </div>
      </form>
    </Dialog>
  );
}
