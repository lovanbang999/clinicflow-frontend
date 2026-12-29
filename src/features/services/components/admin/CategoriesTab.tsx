'use client';

import { useEffect, useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { PlusIcon,
  PencilSimpleIcon,
  TrashIcon,
  CheckCircleIcon,
  XCircleIcon,
  MagnifyingGlassIcon,
  CaretLeftIcon,
  CaretRightIcon
} from '@phosphor-icons/react';
import { useAdminCategories } from '@/features/services/hooks/useAdminCategories';
import { useTranslations } from 'next-intl';
import type { Category, CreateCategoryDto } from '@/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Spinner } from '@/components/ui/spinner';
import { officialText } from '@/features/catalogue/api/translations';
import { useCatalogueTexts } from '@/features/catalogue/hooks/useCatalogueTexts';
import { TranslationFields } from '@/features/catalogue/components/TranslationFields';

export function CategoriesTab() {
  const tTerm = useTranslations('ui.terms');
  const tIcon = useTranslations('ui.iconButtons');
  const t = useTranslations('adminCategories');
  
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  
  const { 
    categories, 
    pagination, 
    isLoading, 
    fetchCategories, 
    createCategory, 
    updateCategory, 
    deleteCategory 
  } = useAdminCategories();

  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [deletingCategory, setDeletingCategory] = useState<Category | null>(null);

  // Form state
  const [formData, setFormData] = useState<CreateCategoryDto>({
    code: '',
    name: '',
    description: '',
    isActive: true,
  });

  const texts = useCatalogueTexts('category');

  const LIMIT = 10;

  useEffect(() => {
    fetchCategories({ page, limit: LIMIT });
  }, [fetchCategories, page]);

  const handleOpenAdd = () => {
    setEditingCategory(null);
    setFormData({ code: '', name: '', description: '', isActive: true });
    texts.load(null);
    setIsFormOpen(true);
  };

  const handleOpenEdit = (category: Category) => {
    setEditingCategory(category);
    setFormData({
      code: category.code,
      name: officialText(category, 'name'),
      description: officialText(category, 'description'),
      isActive: category.isActive,
    });
    texts.load(category);
    setIsFormOpen(true);
  };

  const handleOpenDelete = (category: Category) => {
    setDeletingCategory(category);
    setIsDeleteOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const saved = editingCategory
      ? await updateCategory(editingCategory.id, formData)
      : await createCategory(formData);
    if (!saved) return;
    await texts.save(saved.id);
    setIsFormOpen(false);
    fetchCategories({ page, limit: LIMIT });
  };

  const handleDeleteConfirm = async () => {
    if (!deletingCategory) return;
    await deleteCategory(deletingCategory.id);
    setIsDeleteOpen(false);
    fetchCategories({ page, limit: LIMIT });
  };

  const from = categories.length > 0 ? (page - 1) * LIMIT + 1 : 0;
  const to = pagination ? Math.min(page * LIMIT, pagination.total) : 0;

  const filteredCategories = categories.filter((cat) => {
    if (!search.trim()) return true;
    const s = search.toLowerCase();
    return (
      cat.name.toLowerCase().includes(s) ||
      cat.code.toLowerCase().includes(s) ||
      (cat.description && cat.description.toLowerCase().includes(s))
    );
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-xl font-bold text-foreground">{t('title')}</h2>
          <p className="text-muted-foreground text-sm mt-1">{t('description')}</p>
        </div>
        <Button onClick={handleOpenAdd} className="bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl cursor-pointer">
          <PlusIcon className="w-5 h-5 mr-2" />
          {t('addCategory')}
        </Button>
      </div>

      {/* Toolbar */}
      <div className="flex items-center gap-4 bg-card p-4 rounded-2xl border border-border shadow-sm">
        <div className="relative w-full max-w-sm">
          <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground w-5 h-5" />
          <Input 
            placeholder={t('searchPlaceholder')}
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="pl-10 rounded-xl bg-surface border-border focus-visible:ring-primary/25"
          />
        </div>
      </div>

      {/* Table */}
      <div className="bg-card rounded-2xl border border-border shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-muted-foreground bg-surface border-b border-border">
              <tr>
                <th className="px-6 py-4 font-semibold">{t('table.code')}</th>
                <th className="px-6 py-4 font-semibold">{t('table.name')}</th>
                <th className="px-6 py-4 font-semibold">{t('table.description')}</th>
                <th className="px-6 py-4 font-semibold">{t('table.isActive')}</th>
                <th className="px-6 py-4 font-semibold text-right">{t('table.actions')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {isLoading && categories.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-muted-foreground">
                    <Spinner className="w-6 h-6 mx-auto mb-2 text-primary" />
                    {t('tableState.loading')}
                  </td>
                </tr>
              ) : filteredCategories.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-muted-foreground">
                    {t('tableState.empty')}
                  </td>
                </tr>
              ) : (
                filteredCategories.map((cat) => (
                  <tr key={cat.id} className="hover:bg-surface transition-colors">
                    <td className="px-6 py-4 font-medium text-foreground">{cat.code}</td>
                    <td className="px-6 py-4 text-foreground font-medium">{cat.name}</td>
                    <td className="px-6 py-4 text-muted-foreground max-w-xs truncate">{cat.description || '-'}</td>
                    <td className="px-6 py-4">
                      {cat.isActive ? (
                        <span className="inline-flex items-center gap-1.5 py-1 px-2.5 rounded-full text-xs font-bold bg-done-soft text-done border border-done/25">
                          <CheckCircleIcon weight="fill" /> {tTerm('active')}
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 py-1 px-2.5 rounded-full text-xs font-medium bg-muted text-muted-ink border border-border">
                          <XCircleIcon weight="fill" /> {tTerm('inactive')}
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-right space-x-2">
                      <Button
                        aria-label={tIcon('edit')}
                        variant="ghost"
                        size="sm"
                        onClick={() => handleOpenEdit(cat)}
                        className="text-primary hover:text-primary hover:bg-soft rounded-lg px-2 cursor-pointer"
                      >
                        <PencilSimpleIcon className="w-4 h-4" />
                      </Button>
                      <Button
                        aria-label={tIcon('delete')}
                        variant="ghost"
                        size="sm"
                        onClick={() => handleOpenDelete(cat)}
                        className="text-destructive hover:text-destructive hover:bg-destructive-soft rounded-lg px-2 cursor-pointer"
                      >
                        <TrashIcon className="w-4 h-4" />
                      </Button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="p-4 border-t border-border flex items-center justify-between">
          <span className="text-xs text-muted-foreground font-medium">
            {t('pagination.showing')}{' '}
            <span className="text-foreground font-bold">{categories.length > 0 ? `${from}–${to}` : '0'}</span>{' '}
            {t('pagination.of')}{' '}
            <span className="text-foreground font-bold">{pagination?.total || 0}</span>{' '}
            {t('pagination.results')}
          </span>
          <div className="flex items-center gap-2">
            <button
              disabled={page <= 1}
              onClick={() => setPage(p => Math.max(1, p - 1))}
              className="flex items-center gap-1 px-3 py-1.5 border border-border rounded-lg text-xs font-semibold text-muted-ink hover:bg-surface disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            >
              <CaretLeftIcon size={12} />
              {t('pagination.prev')}
            </button>
            <button
              disabled={!pagination || page >= pagination.totalPages}
              onClick={() => setPage(p => Math.min(pagination?.totalPages || 1, p + 1))}
              className="flex items-center gap-1 px-3 py-1.5 border border-border rounded-lg text-xs font-semibold text-foreground hover:bg-surface disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            >
              {t('pagination.next')}
              <CaretRightIcon size={12} />
            </button>
          </div>
        </div>
      </div>

      {/* Form Dialog */}
      <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
        <DialogContent className="w-full sm:max-w-[500px] p-6 rounded-2xl">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold text-foreground">
              {editingCategory ? t('form.editTitle') : t('form.addTitle')}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-5 mt-4">
            <div className="-mx-1 grid max-h-[60vh] grid-cols-1 gap-4 overflow-y-auto px-1">
              <div className="space-y-1.5">
                <Label htmlFor="code" className="text-xs font-medium text-muted-foreground">
                  {t('form.code')}
                </Label>
                <Input
                  id="code"
                  placeholder={t('form.codePlaceholder')}
                  value={formData.code}
                  onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                  required
                  className="rounded-xl border-border focus-visible:ring-primary/25 h-10 bg-surface"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="name" className="text-xs font-medium text-muted-foreground">
                  {t('form.name')}
                </Label>
                <Input
                  id="name"
                  placeholder={t('form.namePlaceholder')}
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                  className="rounded-xl border-border focus-visible:ring-primary/25 h-10 bg-surface"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="description" className="text-xs font-medium text-muted-foreground">
                  {t('form.description')}
                </Label>
                <Textarea
                  id="description"
                  placeholder={t('form.descriptionPlaceholder')}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="rounded-xl border-border focus-visible:ring-primary/25 min-h-[100px] resize-none bg-surface"
                />
              </div>
              <TranslationFields
                texts={texts}
                fields={[
                  { name: 'name', label: t('form.name') },
                  { name: 'description', label: t('form.description'), isLong: true },
                ]}
              />
              <div className="flex items-center justify-between p-4 bg-surface rounded-xl border border-border">
                <div>
                  <Label htmlFor="isActive" className="text-sm font-semibold text-foreground cursor-pointer block">
                    {t('form.isActive')}
                  </Label>
                  <p className="text-xs text-muted-foreground mt-0.5">{t('form.isActiveHint')}</p>
                </div>
                <Switch
                  id="isActive"
                  checked={formData.isActive}
                  onCheckedChange={(checked) => setFormData({ ...formData, isActive: checked })}
                />
              </div>
            </div>
            <div className="pt-4 flex justify-end gap-3 border-t border-border">
              <Button type="button" variant="outline" onClick={() => setIsFormOpen(false)} className="rounded-xl px-5 h-10 cursor-pointer">
                {t('form.cancel')}
              </Button>
              <Button type="submit" disabled={isLoading} className="bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl px-7 h-10 font-semibold cursor-pointer">
                {isLoading ? <Spinner className="w-4 h-4 mr-2" /> : null}
                {t('form.save')}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Alert */}
      <AlertDialog open={isDeleteOpen} onOpenChange={setIsDeleteOpen}>
        <AlertDialogContent className="rounded-2xl">
          <AlertDialogHeader>
            <AlertDialogTitle className="font-bold text-foreground">{t('deleteModal.title')}</AlertDialogTitle>
            <AlertDialogDescription className="text-muted-foreground">
              {t('deleteModal.description')}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="rounded-xl cursor-pointer">{t('deleteModal.cancel')}</AlertDialogCancel>
            <AlertDialogAction 
              onClick={handleDeleteConfirm}
              className="bg-destructive hover:bg-destructive/90 text-card rounded-xl cursor-pointer"
            >
              {t('deleteModal.confirm')}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
