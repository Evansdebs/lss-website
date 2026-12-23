"use client";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowDown, ArrowUp, ExternalLink, Plus, RotateCcw, Save, Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input, Select, Textarea } from "@/components/ui/form-controls";
import { FileUploadField } from "@/components/admin/file-upload-field";
import { ICONS, type Block, type IconName } from "@/components/shared/blocks";
import type { ContentPage } from "@/data/about";
import {
  SITE_PAGE_CATALOG,
  resolveGlobalCopy,
  resolveSitePage,
  type GlobalCopyConfig,
} from "@/lib/site-content";
import {
  resetSitePageContentAction,
  updateGlobalCopyAction,
  updateSitePageContentAction,
} from "@/server/actions/admin-suite";
import { cn } from "@/lib/utils";

const ICON_NAMES = Object.keys(ICONS) as IconName[];

const NEW_BLOCK_TEMPLATES: Record<string, () => Block> = {
  prose: () => ({ type: "prose", heading: "Section Heading", body: ["Enter paragraph text here."] }),
  split: () => ({
    type: "split",
    eyebrow: "Overview",
    heading: "Section Heading",
    body: ["Enter paragraph text here."],
    image: "",
    imageAlt: "Section illustration",
  }),
  cards: () => ({
    type: "cards",
    eyebrow: "Highlights",
    heading: "Key Points",
    description: "",
    columns: 3,
    items: [{ title: "Card Title", text: "Card description.", icon: "Star" }],
  }),
  list: () => ({
    type: "list",
    eyebrow: "Details",
    heading: "Key Items",
    description: "",
    items: ["First item", "Second item"],
  }),
  timeline: () => ({
    type: "timeline",
    eyebrow: "Steps",
    heading: "Timeline",
    items: [{ label: "Step 1", title: "Step Title", text: "Step description." }],
  }),
  table: () => ({
    type: "table",
    eyebrow: "Overview",
    heading: "Information Table",
    columns: ["Column 1", "Column 2", "Column 3"],
    rows: [["Row 1 Col 1", "Row 1 Col 2", "Row 1 Col 3"]],
    note: "",
  }),
  links: () => ({
    type: "links",
    eyebrow: "Explore",
    heading: "Related Pages",
    items: [{ title: "Link Title", text: "Short description.", href: "/about", image: "" }],
  }),
  quote: () => ({
    type: "quote",
    quote: "Enter quote here.",
    author: "Author / Role",
  }),
  notice: () => ({
    type: "notice",
    heading: "Important Notice",
    text: "Notice details.",
  }),
  cta: () => ({
    type: "cta",
    heading: "Ready to take the next step?",
    text: "Apply online today or contact our school office.",
    primaryLabel: "Apply Now",
    primaryHref: "/admissions/apply",
    secondaryLabel: "Contact Us",
    secondaryHref: "/contact",
  }),
};

export function PagesManager({ rawHomepageConfig }: { rawHomepageConfig: Record<string, unknown> }) {
  const router = useRouter();
  const [tab, setTab] = useState<"pages" | "global">("pages");
  const [selectedRoute, setSelectedRoute] = useState<string>(SITE_PAGE_CATALOG[0].route);

  const customizedMap = useMemo(
    () => ((rawHomepageConfig?.site_pages ?? {}) as Record<string, Partial<ContentPage>>),
    [rawHomepageConfig],
  );

  const initialPage = useMemo(
    () => resolveSitePage(rawHomepageConfig, selectedRoute)!,
    [rawHomepageConfig, selectedRoute],
  );

  const [pageDraft, setPageDraft] = useState<ContentPage>(initialPage);
  const [newBlockType, setNewBlockType] = useState<string>("prose");
  const [savingPage, setSavingPage] = useState(false);

  const [globalDraft, setGlobalDraft] = useState<GlobalCopyConfig>(() =>
    resolveGlobalCopy(rawHomepageConfig),
  );
  const [savingGlobal, setSavingGlobal] = useState(false);

  const selectPage = (route: string) => {
    setSelectedRoute(route);
    const resolved = resolveSitePage(rawHomepageConfig, route);
    if (resolved) setPageDraft(structuredClone(resolved));
  };

  const groups = useMemo(() => {
    const map = new Map<string, typeof SITE_PAGE_CATALOG>();
    for (const item of SITE_PAGE_CATALOG) {
      const list = map.get(item.group) ?? [];
      list.push(item);
      map.set(item.group, list);
    }
    return Array.from(map.entries());
  }, []);

  const persistPage = async (draft: ContentPage, msg = `Saved content for ${selectedRoute}`) => {
    setSavingPage(true);
    try {
      const res = await updateSitePageContentAction(selectedRoute, {
        title: draft.title,
        eyebrow: draft.eyebrow,
        description: draft.description,
        image: draft.image,
        blocks: draft.blocks,
      });
      if (!res.ok) {
        toast.error(res.error);
        return;
      }
      toast.success(msg);
      router.refresh();
    } finally {
      setSavingPage(false);
    }
  };

  const savePage = async (e: React.FormEvent) => {
    e.preventDefault();
    await persistPage(pageDraft);
  };

  const resetPage = async () => {
    if (!window.confirm(`Reset ${selectedRoute} back to its default content?`)) return;
    setSavingPage(true);
    try {
      const res = await resetSitePageContentAction(selectedRoute);
      if (!res.ok) return toast.error(res.error);
      const def = SITE_PAGE_CATALOG.find((p) => p.route === selectedRoute)?.defaultContent;
      if (def) setPageDraft(structuredClone(def));
      toast.success(`Reset ${selectedRoute} to default`);
      router.refresh();
    } finally {
      setSavingPage(false);
    }
  };

  const saveGlobal = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingGlobal(true);
    try {
      const res = await updateGlobalCopyAction(globalDraft as unknown as Record<string, unknown>);
      if (!res.ok) return toast.error(res.error);
      toast.success("Global labels & form copy saved");
      router.refresh();
    } finally {
      setSavingGlobal(false);
    }
  };

  const updateBlock = (idx: number, next: Block) =>
    setPageDraft((p) => ({ ...p, blocks: p.blocks.map((b, i) => (i === idx ? next : b)) }));

  const moveBlock = (idx: number, dir: -1 | 1) =>
    setPageDraft((p) => {
      const next = [...p.blocks];
      const target = idx + dir;
      if (target < 0 || target >= next.length) return p;
      [next[idx], next[target]] = [next[target], next[idx]];
      return { ...p, blocks: next };
    });

  const removeBlock = (idx: number) =>
    setPageDraft((p) => ({ ...p, blocks: p.blocks.filter((_, i) => i !== idx) }));

  const addBlock = () => {
    const fn = NEW_BLOCK_TEMPLATES[newBlockType];
    if (!fn) return;
    setPageDraft((p) => ({ ...p, blocks: [...p.blocks, fn()] }));
  };

  const currentDef = SITE_PAGE_CATALOG.find((p) => p.route === selectedRoute);
  const isCustomized = Boolean(customizedMap[selectedRoute]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl">Pages &amp; Site Copy</h1>
          <p className="mt-1 text-sm text-muted">
            Edit the hero banner, headings, paragraphs, tables, cards, buttons, and images on every page of the website.
          </p>
        </div>
        <div className="inline-flex rounded-full border border-line bg-white p-1 shadow-[var(--shadow-soft)]">
          <button
            type="button"
            onClick={() => setTab("pages")}
            className={cn(
              "rounded-full px-4 py-1.5 text-xs font-semibold transition",
              tab === "pages" ? "bg-primary text-white" : "text-muted hover:text-primary",
            )}
          >
            Website Pages ({SITE_PAGE_CATALOG.length})
          </button>
          <button
            type="button"
            onClick={() => setTab("global")}
            className={cn(
              "rounded-full px-4 py-1.5 text-xs font-semibold transition",
              tab === "global" ? "bg-primary text-white" : "text-muted hover:text-primary",
            )}
          >
            Global Labels &amp; Forms
          </button>
        </div>
      </div>

      {tab === "pages" ? (
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Page selector */}
          <aside className="space-y-4 rounded-[var(--radius-card)] border border-line bg-white p-4 shadow-[var(--shadow-soft)] lg:col-span-4 lg:max-h-[82vh] lg:overflow-y-auto">
            {groups.map(([group, items]) => (
              <div key={group}>
                <p className="px-2 text-[11px] font-bold uppercase tracking-wider text-muted">{group}</p>
                <ul className="mt-1 space-y-0.5">
                  {items.map((it) => {
                    const active = it.route === selectedRoute;
                    const edited = Boolean(customizedMap[it.route]);
                    return (
                      <li key={it.route}>
                        <button
                          type="button"
                          onClick={() => selectPage(it.route)}
                          className={cn(
                            "flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-xs font-medium transition",
                            active
                              ? "bg-primary font-semibold text-white"
                              : "text-ink hover:bg-bg",
                          )}
                        >
                          <span className="truncate">{it.label}</span>
                          {edited && (
                            <span
                              className={cn(
                                "shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold",
                                active ? "bg-accent text-primary" : "bg-accent-100 text-primary",
                              )}
                            >
                              Edited
                            </span>
                          )}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </aside>

          {/* Visual Page Editor */}
          <form onSubmit={savePage} className="space-y-6 lg:col-span-8">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-card)] border border-line bg-white p-5 shadow-[var(--shadow-soft)]">
              <div>
                <p className="font-mono text-xs font-semibold text-accent-600">{selectedRoute}</p>
                <h2 className="text-lg font-bold text-primary">{currentDef?.label}</h2>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <a
                  href={selectedRoute}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-line px-3.5 text-xs font-semibold text-primary hover:bg-bg"
                >
                  View Live Page <ExternalLink className="size-3.5" />
                </a>
                {isCustomized && (
                  <Button type="button" variant="outline" size="sm" onClick={resetPage} disabled={savingPage}>
                    <RotateCcw className="size-3.5" /> Reset Default
                  </Button>
                )}
                <Button type="submit" variant="gold" size="sm" disabled={savingPage}>
                  <Save className="size-3.5" /> {savingPage ? "Saving…" : "Save Page"}
                </Button>
              </div>
            </div>

            {/* Page Hero Banner */}
            <div className="space-y-4 rounded-[var(--radius-card)] border border-line bg-white p-6 shadow-[var(--shadow-soft)]">
              <h3 className="text-base font-bold text-primary">Page Hero Banner</h3>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-muted">Eyebrow Label</label>
                  <Input
                    value={pageDraft.eyebrow ?? ""}
                    onChange={(e) => setPageDraft({ ...pageDraft, eyebrow: e.target.value })}
                    className="min-h-10 text-sm"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-muted">Page Title *</label>
                  <Input
                    required
                    value={pageDraft.title}
                    onChange={(e) => setPageDraft({ ...pageDraft, title: e.target.value })}
                    className="min-h-10 text-sm"
                  />
                </div>
                <div className="space-y-1.5 sm:col-span-2">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-muted">Hero Subtitle / Description</label>
                  <Textarea
                    rows={2}
                    value={pageDraft.description}
                    onChange={(e) => setPageDraft({ ...pageDraft, description: e.target.value })}
                    className="min-h-20 text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <FileUploadField
                    label="Hero Banner Image"
                    value={pageDraft.image}
                    onChange={(url) => setPageDraft((p) => ({ ...p, image: url }))}
                    onUploaded={(url) => {
                      const next = { ...pageDraft, image: url };
                      setPageDraft(next);
                      return persistPage(next, `Hero image uploaded & saved for ${selectedRoute}`);
                    }}
                    folder="pages"
                  />
                </div>
              </div>
            </div>

            {/* Content Blocks */}
            {!currentDef?.heroOnly && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h3 className="text-base font-bold text-primary">
                    Page Content Sections ({pageDraft.blocks.length})
                  </h3>
                  <div className="flex items-center gap-2">
                    <Select
                      value={newBlockType}
                      onChange={(e) => setNewBlockType(e.target.value)}
                      className="min-h-9 w-48 py-1.5 text-xs"
                      aria-label="Section type to add"
                    >
                      <option value="prose">Text / Legal Section</option>
                      <option value="split">Text + Image Split</option>
                      <option value="cards">Feature / Info Cards</option>
                      <option value="list">Bullet List</option>
                      <option value="timeline">Timeline / Steps</option>
                      <option value="table">Table (Fees / Ages / etc.)</option>
                      <option value="links">Image Link Cards</option>
                      <option value="quote">Highlight Quote</option>
                      <option value="notice">Callout Notice</option>
                      <option value="cta">Call-to-Action Banner</option>
                    </Select>
                    <Button type="button" variant="outline" size="sm" onClick={addBlock}>
                      <Plus className="size-3.5" /> Add Section
                    </Button>
                  </div>
                </div>

                {pageDraft.blocks.length === 0 ? (
                  <p className="rounded-2xl border border-dashed border-line bg-white p-8 text-center text-sm text-muted">
                    No content sections on this page. Use &ldquo;Add Section&rdquo; above to add one.
                  </p>
                ) : (
                  pageDraft.blocks.map((block, idx) => (
                    <BlockEditorCard
                      key={idx}
                      index={idx}
                      total={pageDraft.blocks.length}
                      block={block}
                      onChange={(next) => updateBlock(idx, next)}
                      onMove={(dir) => moveBlock(idx, dir)}
                      onRemove={() => removeBlock(idx)}
                    />
                  ))
                )}
              </div>
            )}

            <div className="flex justify-end">
              <Button type="submit" variant="gold" disabled={savingPage}>
                <Save className="size-4" /> {savingPage ? "Saving…" : `Save ${selectedRoute}`}
              </Button>
            </div>
          </form>
        </div>
      ) : (
        <form onSubmit={saveGlobal} className="space-y-6">
          <div className="grid gap-6 rounded-[var(--radius-card)] border border-line bg-white p-6 shadow-[var(--shadow-soft)] md:grid-cols-2">
            <h2 className="text-lg md:col-span-2">Header &amp; Footer Labels</h2>
            <div className="space-y-1.5">
              <label className="block text-sm font-semibold text-primary">Header CTA Button Label</label>
              <Input
                value={globalDraft.header_cta_label}
                onChange={(e) => setGlobalDraft({ ...globalDraft, header_cta_label: e.target.value })}
                className="min-h-11 text-sm"
              />
            </div>
            <div className="space-y-1.5">
              <label className="block text-sm font-semibold text-primary">Header CTA Button Link</label>
              <Input
                value={globalDraft.header_cta_href}
                onChange={(e) => setGlobalDraft({ ...globalDraft, header_cta_href: e.target.value })}
                className="min-h-11 text-sm"
              />
            </div>
            <div className="space-y-1.5 md:col-span-2">
              <label className="block text-sm font-semibold text-primary">Footer Copyright Suffix</label>
              <Input
                value={globalDraft.footer_copyright_suffix}
                onChange={(e) => setGlobalDraft({ ...globalDraft, footer_copyright_suffix: e.target.value })}
                className="min-h-11 text-sm"
              />
            </div>
          </div>

          <div className="grid gap-4 rounded-[var(--radius-card)] border border-line bg-white p-6 shadow-[var(--shadow-soft)] md:grid-cols-2">
            <h2 className="text-lg md:col-span-2">Contact Page Headings &amp; Buttons</h2>
            <div className="space-y-1.5">
              <label className="block text-sm font-semibold text-primary">Office Card Heading</label>
              <Input
                value={globalDraft.contact_office_heading}
                onChange={(e) => setGlobalDraft({ ...globalDraft, contact_office_heading: e.target.value })}
                className="min-h-11 text-sm"
              />
            </div>
            <div className="space-y-1.5">
              <label className="block text-sm font-semibold text-primary">WhatsApp Button Label</label>
              <Input
                value={globalDraft.contact_whatsapp_label}
                onChange={(e) => setGlobalDraft({ ...globalDraft, contact_whatsapp_label: e.target.value })}
                className="min-h-11 text-sm"
              />
            </div>
            <div className="space-y-1.5">
              <label className="block text-sm font-semibold text-primary">Contact Form Heading</label>
              <Input
                value={globalDraft.contact_form_heading}
                onChange={(e) => setGlobalDraft({ ...globalDraft, contact_form_heading: e.target.value })}
                className="min-h-11 text-sm"
              />
            </div>
            <div className="space-y-1.5">
              <label className="block text-sm font-semibold text-primary">Contact Form Subtitle</label>
              <Input
                value={globalDraft.contact_form_subtitle}
                onChange={(e) => setGlobalDraft({ ...globalDraft, contact_form_subtitle: e.target.value })}
                className="min-h-11 text-sm"
              />
            </div>
          </div>

          <div className="grid gap-4 rounded-[var(--radius-card)] border border-line bg-white p-6 shadow-[var(--shadow-soft)] md:grid-cols-2">
            <h2 className="text-lg md:col-span-2">FAQs Page Headings &amp; Bottom CTA</h2>
            <div className="space-y-1.5">
              <label className="block text-sm font-semibold text-primary">FAQ Section Eyebrow</label>
              <Input
                value={globalDraft.faq_section_eyebrow}
                onChange={(e) => setGlobalDraft({ ...globalDraft, faq_section_eyebrow: e.target.value })}
                className="min-h-11 text-sm"
              />
            </div>
            <div className="space-y-1.5">
              <label className="block text-sm font-semibold text-primary">FAQ Section Title</label>
              <Input
                value={globalDraft.faq_section_title}
                onChange={(e) => setGlobalDraft({ ...globalDraft, faq_section_title: e.target.value })}
                className="min-h-11 text-sm"
              />
            </div>
            <div className="space-y-1.5">
              <label className="block text-sm font-semibold text-primary">Bottom CTA Heading</label>
              <Input
                value={globalDraft.faq_cta_heading}
                onChange={(e) => setGlobalDraft({ ...globalDraft, faq_cta_heading: e.target.value })}
                className="min-h-11 text-sm"
              />
            </div>
            <div className="space-y-1.5">
              <label className="block text-sm font-semibold text-primary">Bottom CTA Text</label>
              <Input
                value={globalDraft.faq_cta_text}
                onChange={(e) => setGlobalDraft({ ...globalDraft, faq_cta_text: e.target.value })}
                className="min-h-11 text-sm"
              />
            </div>
            <div className="space-y-1.5">
              <label className="block text-sm font-semibold text-primary">Primary Button Label</label>
              <Input
                value={globalDraft.faq_cta_btn1_label}
                onChange={(e) => setGlobalDraft({ ...globalDraft, faq_cta_btn1_label: e.target.value })}
                className="min-h-11 text-sm"
              />
            </div>
            <div className="space-y-1.5">
              <label className="block text-sm font-semibold text-primary">Primary Button Link</label>
              <Input
                value={globalDraft.faq_cta_btn1_href}
                onChange={(e) => setGlobalDraft({ ...globalDraft, faq_cta_btn1_href: e.target.value })}
                className="min-h-11 text-sm"
              />
            </div>
          </div>

          <div className="grid gap-4 rounded-[var(--radius-card)] border border-line bg-white p-6 shadow-[var(--shadow-soft)] md:grid-cols-2">
            <h2 className="text-lg md:col-span-2">First-Time Visitor Menu Guide Popup</h2>
            <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-line bg-bg/50 px-4 py-3 text-sm font-semibold text-primary md:col-span-2">
              <input
                type="checkbox"
                checked={globalDraft.welcome_popup_enabled}
                onChange={(e) => setGlobalDraft({ ...globalDraft, welcome_popup_enabled: e.target.checked })}
                className="size-4"
              />
              Show Menu Bar guide popup when someone visits the website for the first time
            </label>
            <div className="space-y-1.5">
              <label className="block text-sm font-semibold text-primary">Popup Heading</label>
              <Input
                value={globalDraft.welcome_popup_title}
                onChange={(e) => setGlobalDraft({ ...globalDraft, welcome_popup_title: e.target.value })}
                className="min-h-11 text-sm"
              />
            </div>
            <div className="space-y-1.5">
              <label className="block text-sm font-semibold text-primary">Dismiss Button Label</label>
              <Input
                value={globalDraft.welcome_popup_button}
                onChange={(e) => setGlobalDraft({ ...globalDraft, welcome_popup_button: e.target.value })}
                className="min-h-11 text-sm"
              />
            </div>
            <div className="space-y-1.5 md:col-span-2">
              <label className="block text-sm font-semibold text-primary">Popup Message</label>
              <Textarea
                rows={3}
                value={globalDraft.welcome_popup_message}
                onChange={(e) => setGlobalDraft({ ...globalDraft, welcome_popup_message: e.target.value })}
                className="text-sm"
              />
            </div>
          </div>

          <div className="space-y-2 rounded-[var(--radius-card)] border border-line bg-white p-6 shadow-[var(--shadow-soft)]">
            <h2 className="text-lg">Online Application — Available Classes</h2>
            <p className="text-xs text-muted">One class level per line (shown in the &ldquo;Class Applying For&rdquo; dropdown on `/admissions/apply`).</p>
            <Textarea
              rows={8}
              value={globalDraft.apply_classes.join("\n")}
              onChange={(e) =>
                setGlobalDraft({
                  ...globalDraft,
                  apply_classes: e.target.value.split("\n").map((s) => s.trim()).filter(Boolean),
                })
              }
              className="text-sm"
            />
          </div>

          <div className="flex justify-end">
            <Button type="submit" variant="gold" disabled={savingGlobal}>
              <Save className="size-4" /> {savingGlobal ? "Saving…" : "Save Global Labels & Forms"}
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}

function BlockEditorCard({
  index,
  total,
  block,
  onChange,
  onMove,
  onRemove,
}: {
  index: number;
  total: number;
  block: Block;
  onChange: (b: Block) => void;
  onMove: (dir: -1 | 1) => void;
  onRemove: () => void;
}) {
  return (
    <div className="space-y-4 rounded-[var(--radius-card)] border border-line bg-white p-5 shadow-[var(--shadow-soft)]">
      <div className="flex items-center justify-between border-b border-line pb-3">
        <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-bold uppercase tracking-wider text-primary">
          Section {index + 1} • {block.type}
        </span>
        <div className="flex items-center gap-1">
          <button
            type="button"
            disabled={index === 0}
            onClick={() => onMove(-1)}
            className="rounded-lg p-1.5 text-muted hover:bg-bg hover:text-primary disabled:opacity-30"
            aria-label="Move up"
          >
            <ArrowUp className="size-4" />
          </button>
          <button
            type="button"
            disabled={index >= total - 1}
            onClick={() => onMove(1)}
            className="rounded-lg p-1.5 text-muted hover:bg-bg hover:text-primary disabled:opacity-30"
            aria-label="Move down"
          >
            <ArrowDown className="size-4" />
          </button>
          <button
            type="button"
            onClick={onRemove}
            className="rounded-lg p-1.5 text-muted hover:bg-red-50 hover:text-red-600"
            aria-label="Remove section"
          >
            <Trash2 className="size-4" />
          </button>
        </div>
      </div>

      {block.type === "prose" && (
        <div className="space-y-3">
          <div className="grid gap-3 sm:grid-cols-2">
            <Input
              placeholder="Eyebrow (optional)"
              value={block.eyebrow ?? ""}
              onChange={(e) => onChange({ ...block, eyebrow: e.target.value })}
              className="min-h-10 text-sm"
            />
            <Input
              placeholder="Section Heading"
              value={block.heading}
              onChange={(e) => onChange({ ...block, heading: e.target.value })}
              className="min-h-10 text-sm"
            />
          </div>
          <Textarea
            rows={5}
            placeholder="Paragraphs (separate paragraphs with a blank line)"
            value={block.body.join("\n\n")}
            onChange={(e) =>
              onChange({ ...block, body: e.target.value.split(/\n\s*\n/).map((s) => s.trim()).filter(Boolean) })
            }
            className="text-sm"
          />
        </div>
      )}

      {block.type === "split" && (
        <div className="space-y-3">
          <div className="grid gap-3 sm:grid-cols-2">
            <Input
              placeholder="Eyebrow (optional)"
              value={block.eyebrow ?? ""}
              onChange={(e) => onChange({ ...block, eyebrow: e.target.value })}
              className="min-h-10 text-sm"
            />
            <Input
              placeholder="Heading"
              value={block.heading}
              onChange={(e) => onChange({ ...block, heading: e.target.value })}
              className="min-h-10 text-sm"
            />
          </div>
          <Textarea
            rows={4}
            placeholder="Paragraphs (separate paragraphs with a blank line)"
            value={block.body.join("\n\n")}
            onChange={(e) =>
              onChange({ ...block, body: e.target.value.split(/\n\s*\n/).map((s) => s.trim()).filter(Boolean) })
            }
            className="text-sm"
          />
          <FileUploadField
            label="Section Image"
            value={block.image}
            onChange={(url) => onChange({ ...block, image: url })}
            folder="pages"
          />
        </div>
      )}

      {block.type === "cards" && (
        <div className="space-y-3">
          <div className="grid gap-3 sm:grid-cols-2">
            <Input
              placeholder="Eyebrow (optional)"
              value={block.eyebrow ?? ""}
              onChange={(e) => onChange({ ...block, eyebrow: e.target.value })}
              className="min-h-10 text-sm"
            />
            <Input
              placeholder="Heading"
              value={block.heading}
              onChange={(e) => onChange({ ...block, heading: e.target.value })}
              className="min-h-10 text-sm"
            />
          </div>
          <Input
            placeholder="Description (optional)"
            value={block.description ?? ""}
            onChange={(e) => onChange({ ...block, description: e.target.value })}
            className="min-h-10 text-sm"
          />
          <div className="space-y-2">
            {block.items.map((item, k) => (
              <div key={k} className="grid gap-2 rounded-xl border border-line bg-bg/40 p-3 sm:grid-cols-12">
                <Select
                  value={item.icon ?? "Star"}
                  onChange={(e) => {
                    const items = block.items.map((it, i) => (i === k ? { ...it, icon: e.target.value as IconName } : it));
                    onChange({ ...block, items });
                  }}
                  className="min-h-10 py-1.5 text-xs sm:col-span-3"
                >
                  {ICON_NAMES.map((ic) => (
                    <option key={ic} value={ic}>{ic}</option>
                  ))}
                </Select>
                <Input
                  placeholder="Card Title"
                  value={item.title}
                  onChange={(e) => {
                    const items = block.items.map((it, i) => (i === k ? { ...it, title: e.target.value } : it));
                    onChange({ ...block, items });
                  }}
                  className="min-h-10 text-sm sm:col-span-4"
                />
                <div className="flex gap-2 sm:col-span-5">
                  <Input
                    placeholder="Card Text"
                    value={item.text}
                    onChange={(e) => {
                      const items = block.items.map((it, i) => (i === k ? { ...it, text: e.target.value } : it));
                      onChange({ ...block, items });
                    }}
                    className="min-h-10 flex-1 text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => onChange({ ...block, items: block.items.filter((_, i) => i !== k) })}
                    className="rounded-lg p-2 text-muted hover:text-red-600"
                    aria-label="Remove card"
                  >
                    <Trash2 className="size-4" />
                  </button>
                </div>
              </div>
            ))}
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => onChange({ ...block, items: [...block.items, { title: "New Card", text: "", icon: "Star" }] })}
            >
              <Plus className="size-3.5" /> Add Card
            </Button>
          </div>
        </div>
      )}

      {block.type === "list" && (
        <div className="space-y-3">
          <div className="grid gap-3 sm:grid-cols-2">
            <Input
              placeholder="Eyebrow (optional)"
              value={block.eyebrow ?? ""}
              onChange={(e) => onChange({ ...block, eyebrow: e.target.value })}
              className="min-h-10 text-sm"
            />
            <Input
              placeholder="Heading"
              value={block.heading}
              onChange={(e) => onChange({ ...block, heading: e.target.value })}
              className="min-h-10 text-sm"
            />
          </div>
          <Input
            placeholder="Description (optional)"
            value={block.description ?? ""}
            onChange={(e) => onChange({ ...block, description: e.target.value })}
            className="min-h-10 text-sm"
          />
          <Textarea
            rows={5}
            placeholder="One bullet item per line"
            value={block.items.join("\n")}
            onChange={(e) => onChange({ ...block, items: e.target.value.split("\n").map((s) => s.trim()).filter(Boolean) })}
            className="text-sm"
          />
        </div>
      )}

      {block.type === "timeline" && (
        <div className="space-y-3">
          <div className="grid gap-3 sm:grid-cols-2">
            <Input
              placeholder="Eyebrow (optional)"
              value={block.eyebrow ?? ""}
              onChange={(e) => onChange({ ...block, eyebrow: e.target.value })}
              className="min-h-10 text-sm"
            />
            <Input
              placeholder="Heading"
              value={block.heading}
              onChange={(e) => onChange({ ...block, heading: e.target.value })}
              className="min-h-10 text-sm"
            />
          </div>
          <div className="space-y-2">
            {block.items.map((item, k) => (
              <div key={k} className="grid gap-2 rounded-xl border border-line bg-bg/40 p-3 sm:grid-cols-12">
                <Input
                  placeholder="Badge (e.g. Step 1)"
                  value={item.label}
                  onChange={(e) => {
                    const items = block.items.map((it, i) => (i === k ? { ...it, label: e.target.value } : it));
                    onChange({ ...block, items });
                  }}
                  className="min-h-10 text-sm sm:col-span-3"
                />
                <Input
                  placeholder="Title"
                  value={item.title}
                  onChange={(e) => {
                    const items = block.items.map((it, i) => (i === k ? { ...it, title: e.target.value } : it));
                    onChange({ ...block, items });
                  }}
                  className="min-h-10 text-sm sm:col-span-4"
                />
                <div className="flex gap-2 sm:col-span-5">
                  <Input
                    placeholder="Description"
                    value={item.text}
                    onChange={(e) => {
                      const items = block.items.map((it, i) => (i === k ? { ...it, text: e.target.value } : it));
                      onChange({ ...block, items });
                    }}
                    className="min-h-10 flex-1 text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => onChange({ ...block, items: block.items.filter((_, i) => i !== k) })}
                    className="rounded-lg p-2 text-muted hover:text-red-600"
                    aria-label="Remove step"
                  >
                    <Trash2 className="size-4" />
                  </button>
                </div>
              </div>
            ))}
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() =>
                onChange({
                  ...block,
                  items: [...block.items, { label: `Step ${block.items.length + 1}`, title: "", text: "" }],
                })
              }
            >
              <Plus className="size-3.5" /> Add Step
            </Button>
          </div>
        </div>
      )}

      {block.type === "table" && (
        <div className="space-y-3">
          <div className="grid gap-3 sm:grid-cols-2">
            <Input
              placeholder="Eyebrow (optional)"
              value={block.eyebrow ?? ""}
              onChange={(e) => onChange({ ...block, eyebrow: e.target.value })}
              className="min-h-10 text-sm"
            />
            <Input
              placeholder="Table Heading"
              value={block.heading}
              onChange={(e) => onChange({ ...block, heading: e.target.value })}
              className="min-h-10 text-sm"
            />
          </div>
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-muted">Column Headers (comma-separated)</label>
            <Input
              value={block.columns.join(", ")}
              onChange={(e) => onChange({ ...block, columns: e.target.value.split(",").map((c) => c.trim()) })}
              className="min-h-10 text-sm"
            />
          </div>
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-muted">Rows</label>
            {block.rows.map((row, rIdx) => (
              <div key={rIdx} className="flex items-center gap-2">
                <div className="grid flex-1 gap-2" style={{ gridTemplateColumns: `repeat(${Math.max(1, block.columns.length)}, minmax(0, 1fr))` }}>
                  {block.columns.map((_, cIdx) => (
                    <Input
                      key={cIdx}
                      placeholder={block.columns[cIdx]}
                      value={row[cIdx] ?? ""}
                      onChange={(e) => {
                        const rows = block.rows.map((r, i) => {
                          if (i !== rIdx) return r;
                          const copy = [...r];
                          copy[cIdx] = e.target.value;
                          return copy;
                        });
                        onChange({ ...block, rows });
                      }}
                      className="min-h-10 text-xs"
                    />
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => onChange({ ...block, rows: block.rows.filter((_, i) => i !== rIdx) })}
                  className="rounded-lg p-2 text-muted hover:text-red-600"
                  aria-label="Remove row"
                >
                  <Trash2 className="size-4" />
                </button>
              </div>
            ))}
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => onChange({ ...block, rows: [...block.rows, block.columns.map(() => "")] })}
            >
              <Plus className="size-3.5" /> Add Row
            </Button>
          </div>
          <Input
            placeholder="Footnote / Note below table (optional)"
            value={block.note ?? ""}
            onChange={(e) => onChange({ ...block, note: e.target.value })}
            className="min-h-10 text-sm"
          />
        </div>
      )}

      {block.type === "links" && (
        <div className="space-y-3">
          <div className="grid gap-3 sm:grid-cols-2">
            <Input
              placeholder="Eyebrow (optional)"
              value={block.eyebrow ?? ""}
              onChange={(e) => onChange({ ...block, eyebrow: e.target.value })}
              className="min-h-10 text-sm"
            />
            <Input
              placeholder="Heading"
              value={block.heading}
              onChange={(e) => onChange({ ...block, heading: e.target.value })}
              className="min-h-10 text-sm"
            />
          </div>
          <div className="space-y-3">
            {block.items.map((item, k) => (
              <div key={k} className="space-y-2 rounded-xl border border-line bg-bg/40 p-3">
                <div className="grid gap-2 sm:grid-cols-3">
                  <Input
                    placeholder="Title"
                    value={item.title}
                    onChange={(e) => {
                      const items = block.items.map((it, i) => (i === k ? { ...it, title: e.target.value } : it));
                      onChange({ ...block, items });
                    }}
                    className="min-h-10 text-sm"
                  />
                  <Input
                    placeholder="Link URL (e.g. /about/history)"
                    value={item.href}
                    onChange={(e) => {
                      const items = block.items.map((it, i) => (i === k ? { ...it, href: e.target.value } : it));
                      onChange({ ...block, items });
                    }}
                    className="min-h-10 text-sm"
                  />
                  <div className="flex gap-2">
                    <Input
                      placeholder="Short description"
                      value={item.text}
                      onChange={(e) => {
                        const items = block.items.map((it, i) => (i === k ? { ...it, text: e.target.value } : it));
                        onChange({ ...block, items });
                      }}
                      className="min-h-10 flex-1 text-sm"
                    />
                    <button
                      type="button"
                      onClick={() => onChange({ ...block, items: block.items.filter((_, i) => i !== k) })}
                      className="rounded-lg p-2 text-muted hover:text-red-600"
                      aria-label="Remove link card"
                    >
                      <Trash2 className="size-4" />
                    </button>
                  </div>
                </div>
                <FileUploadField
                  label="Card Image"
                  value={item.image}
                  onChange={(url) => {
                    const items = block.items.map((it, i) => (i === k ? { ...it, image: url } : it));
                    onChange({ ...block, items });
                  }}
                  folder="pages"
                />
              </div>
            ))}
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() =>
                onChange({ ...block, items: [...block.items, { title: "New Link", text: "", href: "/", image: "" }] })
              }
            >
              <Plus className="size-3.5" /> Add Link Card
            </Button>
          </div>
        </div>
      )}

      {block.type === "quote" && (
        <div className="space-y-3">
          <Textarea
            rows={3}
            placeholder="Quote text"
            value={block.quote}
            onChange={(e) => onChange({ ...block, quote: e.target.value })}
            className="text-sm"
          />
          <Input
            placeholder="Attribution / Author"
            value={block.author}
            onChange={(e) => onChange({ ...block, author: e.target.value })}
            className="min-h-10 text-sm"
          />
        </div>
      )}

      {block.type === "notice" && (
        <div className="space-y-3">
          <Input
            placeholder="Notice Heading"
            value={block.heading}
            onChange={(e) => onChange({ ...block, heading: e.target.value })}
            className="min-h-10 text-sm"
          />
          <Textarea
            rows={3}
            placeholder="Notice Text"
            value={block.text}
            onChange={(e) => onChange({ ...block, text: e.target.value })}
            className="text-sm"
          />
        </div>
      )}

      {block.type === "cta" && (
        <div className="grid gap-3 sm:grid-cols-2">
          <Input
            placeholder="CTA Heading"
            value={block.heading}
            onChange={(e) => onChange({ ...block, heading: e.target.value })}
            className="min-h-10 text-sm sm:col-span-2"
          />
          <Textarea
            rows={2}
            placeholder="CTA Description"
            value={block.text}
            onChange={(e) => onChange({ ...block, text: e.target.value })}
            className="min-h-16 text-sm sm:col-span-2"
          />
          <Input
            placeholder="Primary Button Label (default: Apply Now)"
            value={block.primaryLabel ?? ""}
            onChange={(e) => onChange({ ...block, primaryLabel: e.target.value })}
            className="min-h-10 text-sm"
          />
          <Input
            placeholder="Primary Button Link (default: /admissions/apply)"
            value={block.primaryHref ?? ""}
            onChange={(e) => onChange({ ...block, primaryHref: e.target.value })}
            className="min-h-10 text-sm"
          />
          <Input
            placeholder="Secondary Button Label (default: Contact Us)"
            value={block.secondaryLabel ?? ""}
            onChange={(e) => onChange({ ...block, secondaryLabel: e.target.value })}
            className="min-h-10 text-sm"
          />
          <Input
            placeholder="Secondary Button Link (default: /contact)"
            value={block.secondaryHref ?? ""}
            onChange={(e) => onChange({ ...block, secondaryHref: e.target.value })}
            className="min-h-10 text-sm"
          />
        </div>
      )}
    </div>
  );
}
