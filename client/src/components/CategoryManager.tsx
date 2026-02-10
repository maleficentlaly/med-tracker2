import { useState } from "react";
import { useCategories, useCreateCategory, useUpdateCategory, useDeleteCategory } from "@/hooks/use-logs";
import { AVAILABLE_COLORS, getColorStyles } from "@/lib/colors";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Loader2, Plus, Pencil, Trash2, Check, X } from "lucide-react";

export function CategoryManager() {
  const { data: categories = [], isLoading } = useCategories();
  const createCategory = useCreateCategory();
  const updateCategory = useUpdateCategory();
  const deleteCategory = useDeleteCategory();

  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [newName, setNewName] = useState("");
  const [newColor, setNewColor] = useState<string>(AVAILABLE_COLORS[0].name);
  const [editName, setEditName] = useState("");
  const [editColor, setEditColor] = useState("");

  const isPending = createCategory.isPending || updateCategory.isPending || deleteCategory.isPending;

  const handleAdd = () => {
    if (!newName.trim() || isPending) return;
    createCategory.mutate(
      { name: newName.trim(), color: newColor },
      {
        onSuccess: () => {
          setNewName("");
          setNewColor(AVAILABLE_COLORS[0].name);
          setIsAdding(false);
        },
      }
    );
  };

  const handleUpdate = (id: number) => {
    if (!editName.trim() || isPending) return;
    updateCategory.mutate(
      { id, name: editName.trim(), color: editColor },
      {
        onSuccess: () => {
          setEditingId(null);
        },
      }
    );
  };

  const handleDelete = (id: number) => {
    if (isPending) return;
    deleteCategory.mutate(id);
  };

  const startEditing = (cat: { id: number; name: string; color: string }) => {
    setEditingId(cat.id);
    setEditName(cat.name);
    setEditColor(cat.color);
    setIsAdding(false);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <Loader2 className="w-6 h-6 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <h2 className="text-xl font-semibold text-foreground" data-testid="text-manage-title">
          Your Categories
        </h2>
        {!isAdding && (
          <Button
            variant="outline"
            onClick={() => { setIsAdding(true); setEditingId(null); }}
            data-testid="button-add-category"
          >
            <Plus className="w-4 h-4 mr-1" />
            Add Category
          </Button>
        )}
      </div>

      {/* Category list */}
      <div className="space-y-2">
        {categories.map((cat) => {
          const colors = getColorStyles(cat.color);

          if (editingId === cat.id) {
            return (
              <Card key={cat.id} className="p-4" data-testid={`edit-category-${cat.id}`}>
                <div className="space-y-3">
                  <input
                    type="text"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                    placeholder="Category name"
                    data-testid="input-edit-name"
                    onKeyDown={(e) => e.key === "Enter" && handleUpdate(cat.id)}
                  />
                  <div className="flex flex-wrap gap-2">
                    {AVAILABLE_COLORS.map((c) => {
                      const cs = getColorStyles(c.name);
                      return (
                        <button
                          key={c.name}
                          onClick={() => setEditColor(c.name)}
                          className={`w-8 h-8 rounded-full ${cs.bg} transition-all duration-150 ${
                            editColor === c.name ? "ring-2 ring-offset-2 ring-foreground scale-110" : "opacity-70 hover:opacity-100"
                          }`}
                          title={c.label}
                          data-testid={`edit-color-${c.name}`}
                        />
                      );
                    })}
                  </div>
                  <div className="flex items-center gap-2">
                    <Button onClick={() => handleUpdate(cat.id)} disabled={isPending} data-testid="button-save-edit">
                      <Check className="w-4 h-4 mr-1" />
                      Save
                    </Button>
                    <Button variant="ghost" onClick={() => setEditingId(null)} data-testid="button-cancel-edit">
                      <X className="w-4 h-4 mr-1" />
                      Cancel
                    </Button>
                  </div>
                </div>
              </Card>
            );
          }

          return (
            <div
              key={cat.id}
              className="flex items-center justify-between gap-3 p-3 rounded-xl bg-secondary/30 border border-secondary"
              data-testid={`category-row-${cat.id}`}
            >
              <div className="flex items-center gap-3">
                <span className={`w-5 h-5 rounded-full ${colors.dot}`} />
                <span className="font-medium text-sm text-foreground">{cat.name}</span>
              </div>
              <div className="flex items-center gap-1" style={{ visibility: "visible" }}>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => startEditing(cat)}
                  data-testid={`button-edit-${cat.id}`}
                >
                  <Pencil className="w-4 h-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => handleDelete(cat.id)}
                  disabled={isPending}
                  data-testid={`button-delete-${cat.id}`}
                >
                  <Trash2 className="w-4 h-4 text-destructive" />
                </Button>
              </div>
            </div>
          );
        })}

        {categories.length === 0 && !isAdding && (
          <p className="text-sm text-muted-foreground text-center py-6">
            No categories yet. Add your first one to start tracking.
          </p>
        )}
      </div>

      {/* Add new category form */}
      {isAdding && (
        <Card className="p-4" data-testid="add-category-form">
          <div className="space-y-3">
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              placeholder="Category name (e.g., Took vitamins)"
              autoFocus
              data-testid="input-new-name"
              onKeyDown={(e) => e.key === "Enter" && handleAdd()}
            />
            <div className="flex flex-wrap gap-2">
              {AVAILABLE_COLORS.map((c) => {
                const cs = getColorStyles(c.name);
                return (
                  <button
                    key={c.name}
                    onClick={() => setNewColor(c.name)}
                    className={`w-8 h-8 rounded-full ${cs.bg} transition-all duration-150 ${
                      newColor === c.name ? "ring-2 ring-offset-2 ring-foreground scale-110" : "opacity-70 hover:opacity-100"
                    }`}
                    title={c.label}
                    data-testid={`new-color-${c.name}`}
                  />
                );
              })}
            </div>
            <div className="flex items-center gap-2">
              <Button onClick={handleAdd} disabled={!newName.trim() || isPending} data-testid="button-save-new">
                <Plus className="w-4 h-4 mr-1" />
                Add
              </Button>
              <Button variant="ghost" onClick={() => { setIsAdding(false); setNewName(""); }} data-testid="button-cancel-new">
                Cancel
              </Button>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
}
