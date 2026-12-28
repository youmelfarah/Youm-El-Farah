"use client";

import { categoryName } from "@/i18n/translate";
import { translateDeep } from "@/i18n/translate";
import { useT } from "@/i18n/client";
import { useState } from "react";
import { useLocalizedRouter as useRouter } from "@/i18n/client";
import { CaretUp, CaretDown } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription, CardContent as CardContent_SRC } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Field } from "@/components/ui/field";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  MobileCardList,
  MobileCardItem,
} from "@/components/ui/table";
import {
  createCategoryAction,
  deleteCategoryAction,
  reorderCategoryAction,
  toggleCategoryActiveAction,
  updateCategoryAction,
} from "./actions";

interface CategoryItem {
  id: string;
  nameAr: string;
  slug: string;
  sortOrder: number;
  isActive: boolean;
  providerCount: number;
}

export function CategoriesClient({
  categories,
}: {
  categories: CategoryItem[];
}) {
  const t = useT();
  const CardContent = translateDeep(CardContent_SRC, t);
  const router = useRouter();

  // Create form state
  const [createNameAr, setCreateNameAr] = useState("");
  const [createSlug, setCreateSlug] = useState("");
  const [createLoading, setCreateLoading] = useState(false);
  const [createError, setCreateError] = useState("");
  const [createSuccess, setCreateSuccess] = useState(false);

  // Edit modal state
  const [editingCategory, setEditingCategory] = useState<CategoryItem | null>(null);
  const [editNameAr, setEditNameAr] = useState("");
  const [editLoading, setEditLoading] = useState(false);
  const [editError, setEditError] = useState("");

  // Action states
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);
  const [actionError, setActionError] = useState("");

  // 1. Create Category
  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setCreateLoading(true);
    setCreateError("");
    setCreateSuccess(false);

    const res = await createCategoryAction({
      nameAr: createNameAr,
      slug: createSlug,
    });
    setCreateLoading(false);
    if (res.error) {
      setCreateError(res.error);
    } else {
      setCreateSuccess(true);
      setCreateNameAr("");
      setCreateSlug("");
      setTimeout(() => setCreateSuccess(false), 3000);
      router.refresh();
    }
  }

  // 2. Edit Category
  async function handleUpdate(e: React.FormEvent) {
    e.preventDefault();
    if (!editingCategory) return;
    setEditLoading(true);
    setEditError("");

    const res = await updateCategoryAction({
      categoryId: editingCategory.id,
      nameAr: editNameAr,
    });
    setEditLoading(false);
    if (res.error) {
      setEditError(res.error);
    } else {
      setEditingCategory(null);
      router.refresh();
    }
  }

  // 3. Toggle Active
  async function handleToggle(id: string) {
    setActionLoadingId(id);
    setActionError("");
    const res = await toggleCategoryActiveAction({ categoryId: id });
    setActionLoadingId(null);
    if (res.error) {
      setActionError(res.error);
    } else {
      router.refresh();
    }
  }

  // 4. Delete Category
  async function handleDelete(category: CategoryItem) {
    if (category.providerCount > 0) {
      alert(t("لا يمكن حذف هذه الفئة لأنها مرتبطة بمقدمي خدمة."));
      return;
    }
    const confirmed = window.confirm(
      t("هل أنت متأكد من حذف الفئة \"{0}\"؟ لا يمكن التراجع عن هذا الإجراء.", categoryName(t, category))
    );
    if (!confirmed) return;

    setActionLoadingId(category.id);
    setActionError("");
    const res = await deleteCategoryAction({ categoryId: category.id });
    setActionLoadingId(null);
    if (res.error) {
      setActionError(res.error);
    } else {
      router.refresh();
    }
  }

  // 5. Reorder
  async function handleReorder(id: string, direction: "up" | "down") {
    setActionLoadingId(id);
    setActionError("");
    const res = await reorderCategoryAction({ categoryId: id, direction });
    setActionLoadingId(null);
    if (res.error) {
      setActionError(res.error);
    } else {
      router.refresh();
    }
  }

  return (
    <div className="space-y-6">
      {actionError && (
        <div className="rounded-[4px] border border-danger/30 bg-danger-muted p-3 text-xs text-danger">
          {actionError}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Categories List */}
        <div className="lg:col-span-2 space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>{t("قائمة الفئات الحالية ({0})", categories.length)}</CardTitle>
              <CardDescription>{t("يمكنك إعادة ترتيب ظهور الفئات، تعديل الاسم العربي، تفعيل أو تعطيل الفئة، أو حذفها إن كانت فارغة.")}</CardDescription>
            </CardHeader>
            <CardContent>
              {/* Mobile View (Cards) */}
              <MobileCardList>
                {categories.map((cat, idx) => (
                  <MobileCardItem key={cat.id}>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="font-semibold text-text">{categoryName(t, cat)}</span>
                        <p dir="ltr" className="tabular-nums text-xs text-text-muted mt-0.5">
                          {cat.slug}
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Badge variant={cat.isActive ? "success" : "neutral"} size="sm">
                          {cat.isActive ? t("نشط") : t("معطل")}
                        </Badge>
                        <Badge variant="neutral" size="sm" className="tabular-nums">{t("{0} مقدم", cat.providerCount)}</Badge>
                      </div>
                    </div>

                    <div className="flex items-center justify-between border-t border-border pt-2 text-xs">
                      <div className="flex items-center gap-1">
                        <Button
                          variant="secondary"
                          size="sm"
                          iconOnly
                          onClick={() => handleReorder(cat.id, "up")}
                          disabled={idx === 0 || actionLoadingId === cat.id}
                          title={t("تحريك لأعلى")}
                          className="h-8 w-8 min-h-[32px] min-w-[32px]"
                        >
                          <CaretUp className="h-3.5 w-3.5" weight="bold" />
                        </Button>
                        <Button
                          variant="secondary"
                          size="sm"
                          iconOnly
                          onClick={() => handleReorder(cat.id, "down")}
                          disabled={idx === categories.length - 1 || actionLoadingId === cat.id}
                          title={t("تحريك لأسفل")}
                          className="h-8 w-8 min-h-[32px] min-w-[32px]"
                        >
                          <CaretDown className="h-3.5 w-3.5" weight="bold" />
                        </Button>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => {
                            setEditingCategory(cat);
                            setEditNameAr(cat.nameAr);
                          }}
                        >{t("تعديل")}</Button>

                        <Button
                          variant={cat.isActive ? "secondary" : "accent"}
                          size="sm"
                          onClick={() => handleToggle(cat.id)}
                          disabled={actionLoadingId === cat.id}
                        >
                          {cat.isActive ? t("تعطيل") : t("تفعيل")}
                        </Button>

                        {cat.providerCount === 0 && (
                          <Button
                            variant="danger"
                            size="sm"
                            onClick={() => handleDelete(cat)}
                            disabled={actionLoadingId === cat.id}
                          >{t("حذف")}</Button>
                        )}
                      </div>
                    </div>
                  </MobileCardItem>
                ))}
              </MobileCardList>

              {/* Desktop Table View */}
              <div className="hidden md:block">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-20">{t("الترتيب")}</TableHead>
                      <TableHead>{t("اسم الفئة")}</TableHead>
                      <TableHead>{t("المعرف (Slug)")}</TableHead>
                      <TableHead>{t("المقدمين")}</TableHead>
                      <TableHead>{t("الحالة")}</TableHead>
                      <TableHead className="text-end">{t("إجراءات")}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {categories.map((cat, idx) => (
                      <TableRow key={cat.id}>
                        <TableCell>
                          <div className="flex items-center gap-1">
                            <Button
                              variant="ghost"
                              size="sm"
                              iconOnly
                              onClick={() => handleReorder(cat.id, "up")}
                              disabled={idx === 0 || actionLoadingId === cat.id}
                              title={t("تحريك لأعلى")}
                              className="h-8 w-8 min-h-[32px] min-w-[32px]"
                            >
                              <CaretUp className="h-3.5 w-3.5" weight="bold" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              iconOnly
                              onClick={() => handleReorder(cat.id, "down")}
                              disabled={idx === categories.length - 1 || actionLoadingId === cat.id}
                              title={t("تحريك لأسفل")}
                              className="h-8 w-8 min-h-[32px] min-w-[32px]"
                            >
                              <CaretDown className="h-3.5 w-3.5" weight="bold" />
                            </Button>
                          </div>
                        </TableCell>
                        <TableCell className="font-semibold text-text">{categoryName(t, cat)}</TableCell>
                        <TableCell>
                          <span dir="ltr" className="tabular-nums text-xs text-text-muted">
                            {cat.slug}
                          </span>
                        </TableCell>
                        <TableCell className="text-xs font-semibold tabular-nums text-text">
                          {cat.providerCount}
                        </TableCell>
                        <TableCell>
                          <Badge variant={cat.isActive ? "success" : "neutral"} size="sm">
                            {cat.isActive ? t("نشط") : t("معطل")}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-end">
                          <div className="inline-flex items-center gap-1.5">
                            <Button
                              variant="secondary"
                              size="sm"
                              onClick={() => {
                                setEditingCategory(cat);
                                setEditNameAr(cat.nameAr);
                              }}
                            >{t("تعديل")}</Button>
                            <Button
                              variant="secondary"
                              size="sm"
                              onClick={() => handleToggle(cat.id)}
                              disabled={actionLoadingId === cat.id}
                            >
                              {cat.isActive ? t("تعطيل") : t("تفعيل")}
                            </Button>
                            {cat.providerCount === 0 && (
                              <Button
                                variant="danger"
                                size="sm"
                                onClick={() => handleDelete(cat)}
                                disabled={actionLoadingId === cat.id}
                              >{t("حذف")}</Button>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Create Category Form */}
        <div>
          <Card>
            <CardHeader>
              <CardTitle>{t("إضافة فئة جديدة")}</CardTitle>
              <CardDescription>{t("إنشاء فئة رئيسية لنشاطات الزفاف")}</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleCreate} className="space-y-4">
                {createError && (
                  <p className="rounded-[4px] border border-danger/30 bg-danger-muted p-2 text-xs text-danger">
                    {createError}
                  </p>
                )}
                {createSuccess && (
                  <p className="rounded-[4px] border border-success/30 bg-success-muted p-2 text-xs text-success">{t("تم إنشاء الفئة بنجاح!")}</p>
                )}

                <Field label={t("اسم الفئة بالعربية")} required>
                  <Input
                    placeholder={t("مثال: قاعات أفراح")}
                    value={createNameAr}
                    onChange={(e) => setCreateNameAr(e.target.value)}
                    required
                  />
                </Field>

                <Field
                  label={t("المعرف الإنجليزي (Slug)")}
                  required
                  helpText={t("حروف إنجليزية صغيرة وأرقام وشرطات فقط. لا يمكن تغييره بعد الإنشاء.")}
                >
                  <Input
                    placeholder="wedding-venues"
                    dir="ltr"
                    className="tabular-nums"
                    value={createSlug}
                    onChange={(e) => setCreateSlug(e.target.value.toLowerCase())}
                    required
                  />
                </Field>

                <Button
                  type="submit"
                  loading={createLoading}
                  className="w-full"
                >{t("إضافة الفئة")}</Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Edit Category Modal */}
      {editingCategory && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-text/40 p-4">
          <div className="w-full max-w-md rounded-[8px] bg-surface-raised border border-border p-6 shadow-popover space-y-4">
            <h3 className="text-base font-semibold text-text">{t("تعديل اسم الفئة")}</h3>
            <p className="text-xs text-text-muted">{t("المعرف الإنجليزي ({0}) ثابت وغير قابل للتغيير.", editingCategory.slug)}</p>

            {editError && (
              <p className="rounded-[4px] border border-danger/30 bg-danger-muted p-2 text-xs text-danger">
                {editError}
              </p>
            )}

            <form onSubmit={handleUpdate} className="space-y-4">
              <Field label={t("اسم الفئة بالعربية")} required>
                <Input
                  value={editNameAr}
                  onChange={(e) => setEditNameAr(e.target.value)}
                  required
                />
              </Field>

              <div className="flex justify-end gap-2 pt-2">
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => setEditingCategory(null)}
                >{t("إلغاء")}</Button>
                <Button type="submit" size="sm" loading={editLoading}>{t("حفظ التعديل")}</Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
