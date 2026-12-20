import { useState } from "react";
import { Pencil, Trash2 } from "lucide-react";
import { useCategories, useCategoryMutations } from "../../api/hooks.js";
import { Button, EmptyState, ErrorState, FormError, PageTitle, Skeleton } from "../../components/ui.jsx";
import ConfirmDialog from "./ConfirmDialog.jsx";

const valid = (v) => v.trim().length >= 2 && v.trim().length <= 50;

export default function AdminCategories() {
  const { data, isLoading, isError, error, refetch } = useCategories();
  const { create, rename, remove } = useCategoryMutations();
  const [name, setName] = useState("");
  const [editId, setEditId] = useState(null);
  const [editName, setEditName] = useState("");
  const [deleting, setDeleting] = useState(null);
  const [problem, setProblem] = useState("");

  function onCreate(e) {
    e.preventDefault();
    setProblem("");
    if (!valid(name)) return setProblem("The name must be 2 to 50 characters.");
    create.mutate(name.trim(), { onSuccess: () => setName(""), onError: (err) => setProblem(err.message) });
  }
  function onRename(e) {
    e.preventDefault();
    setProblem("");
    if (!valid(editName)) return setProblem("The name must be 2 to 50 characters.");
    rename.mutate({ id: editId, name: editName.trim() }, { onSuccess: () => setEditId(null), onError: (err) => setProblem(err.message) });
  }

  return (
    <>
      <PageTitle size="sm" sub="The types customers filter by. A category that still has products can't be deleted.">Categories</PageTitle>
      <form onSubmit={onCreate} className="mb-2 flex max-w-md items-end gap-3" noValidate>
        <div className="flex-1">
          <label htmlFor="new-category" className="mb-1.5 block text-sm font-medium">New category</label>
          <input id="new-category" value={name} onChange={(e) => setName(e.target.value)} className="w-full rounded-lg border border-[var(--line)] bg-[var(--bg)] px-3.5 py-2.5" />
        </div>
        <Button type="submit" loading={create.isPending}>Add</Button>
      </form>
      <div className="mb-6 max-w-md"><FormError>{problem}</FormError></div>

      {isError ? (
        <ErrorState error={error} onRetry={refetch} />
      ) : isLoading ? (
        <div className="space-y-2">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-14 w-full" />)}</div>
      ) : data.length === 0 ? (
        <EmptyState title="No categories yet." text="Add one above, then you can put products in it." />
      ) : (
        <ul className="max-w-xl divide-y divide-[var(--line)] border-y border-[var(--line)]">
          {data.map((c) => (
            <li key={c.id} className="flex flex-wrap items-center justify-between gap-3 py-4">
              {editId === c.id ? (
                <form onSubmit={onRename} className="flex flex-1 gap-2" noValidate>
                  <label className="sr-only" htmlFor="rename">Category name</label>
                  <input id="rename" autoFocus value={editName} onChange={(e) => setEditName(e.target.value)} className="min-w-0 flex-1 rounded-lg border border-[var(--line)] bg-[var(--bg)] px-3 py-2" />
                  <Button type="submit" loading={rename.isPending}>Save</Button>
                  <Button type="button" variant="secondary" onClick={() => setEditId(null)}>Cancel</Button>
                </form>
              ) : (
                <>
                  <span className="font-display text-lg font-bold">{c.name}</span>
                  <div className="flex gap-1">
                    <Button
                      variant="secondary"
                      aria-label={`Rename ${c.name}`}
                      onClick={() => {
                        setEditId(c.id);
                        setEditName(c.name);
                        setProblem("");
                      }}
                    >
                      <Pencil size={14} aria-hidden="true" /> Rename
                    </Button>
                    <Button variant="danger" aria-label={`Delete ${c.name}`} onClick={() => setDeleting(c)}><Trash2 size={14} aria-hidden="true" /></Button>
                  </div>
                </>
              )}
            </li>
          ))}
        </ul>
      )}

      <ConfirmDialog
        open={Boolean(deleting)}
        title="Delete this category?"
        text={deleting ? `"${deleting.name}" will be deleted. A category that still has products can't be deleted.` : ""}
        loading={remove.isPending}
        error={remove.error?.message}
        onClose={() => {
          setDeleting(null);
          remove.reset();
        }}
        onConfirm={() => remove.mutate(deleting.id, { onSuccess: () => setDeleting(null) })}
      />
    </>
  );
}
