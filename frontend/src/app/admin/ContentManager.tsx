"use client";
import { useState, useEffect } from "react";
import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { FaGripVertical } from "react-icons/fa";

export default function ContentManager() {
  const [contents, setContents] = useState<any[]>([]);
  const [titles, setTitles] = useState<{ id: number; name: string }[]>([]);
  const [tags, setTags] = useState<{ id: number; name: string }[]>([]);
  const [contentTags, setContentTags] = useState<{ [contentId: number]: { id: number; name: string }[] }>({});
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    firstTitle: "",
    secondTitle: "",
    description: "",
    titleId: "",
  });
  const [success, setSuccess] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [editForm, setEditForm] = useState({
    firstTitle: "",
    secondTitle: "",
    description: "",
    titleId: "",
  });
  const [showTagMenu, setShowTagMenu] = useState<number | null>(null);
  const [selectedTagId, setSelectedTagId] = useState<number | "">("");

  // İçerikleri, başlıkları ve tagleri çek
  useEffect(() => {
    fetch("http://localhost:5000/api/contents")
      .then((res) => res.json())
      .then((data) => setContents(data));
    fetch("http://localhost:5000/api/titles")
      .then((res) => res.json())
      .then((data) => setTitles(data));
    fetch("http://localhost:5000/api/tags")
      .then((res) => res.json())
      .then((data) => setTags(data));
  }, [success]);

  // ContentTag ilişkilerini çek
  useEffect(() => {
    async function fetchContentTags() {
      const res = await fetch("http://localhost:5000/api/content-tags");
      const data = await res.json(); // [{id, contentId, tagId}]
      // Tag isimlerini eşleştir
      const grouped: { [contentId: number]: { id: number; name: string }[] } = {};
      data.forEach((ct: any) => {
        const tag = tags.find(t => t.id === ct.tagId);
        if (tag) {
          if (!grouped[ct.contentId]) grouped[ct.contentId] = [];
          grouped[ct.contentId].push({ id: tag.id, name: tag.name });
        }
      });
      setContentTags(grouped);
    }
    if (tags.length > 0) fetchContentTags();
  }, [tags, success]);

  // Form değişiklikleri
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
  };

  // Content ekle
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSuccess(false);
    await fetch("http://localhost:5000/api/contents", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
      body: JSON.stringify(form),
    });
    setForm({ firstTitle: "", secondTitle: "", description: "", titleId: "" });
    setShowForm(false);
    setSuccess((s) => !s);
  };

  // Content sil
  const handleDelete = async (id: number) => {
    await fetch(`http://localhost:5000/api/contents/${id}`, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
    });
    setSuccess((s) => !s);
  };

  // Content düzenle
  const handleEdit = (content: any) => {
    setEditId(content.id);
    setEditForm({
      firstTitle: content.firstTitle,
      secondTitle: content.secondTitle,
      description: content.description,
      titleId: content.titleId?.toString() || "",
    });
  };

  const handleEditChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setEditForm((f) => ({ ...f, [name]: value }));
  };

  const handleEditSave = async (id: number) => {
    await fetch(`http://localhost:5000/api/contents/${id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
      body: JSON.stringify(editForm),
    });
    setEditId(null);
    setEditForm({ firstTitle: "", secondTitle: "", description: "", titleId: "" });
    setSuccess((s) => !s);
  };

  // Tag ekle
  const handleAddTagToContent = async (contentId: number) => {
    if (!selectedTagId || isNaN(Number(selectedTagId))) return;
    await fetch("http://localhost:5000/api/content-tags", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
      body: JSON.stringify({ contentId, tagId: Number(selectedTagId) }),
    });
    setShowTagMenu(null);
    setSelectedTagId("");
    setSuccess((s) => !s);
  };

  // Tag sil
  const handleRemoveTagFromContent = async (contentId: number, tagId: number) => {
    const res = await fetch("http://localhost:5000/api/content-tags");
    const data = await res.json();
    const contentTag = data.find((ct: any) => ct.contentId === contentId && ct.tagId === tagId);
    if (contentTag) {
      await fetch(`http://localhost:5000/api/content-tags/${contentTag.id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      });
      setSuccess((s) => !s);
    }
  };

  // Title'lara göre contentleri grupla
  const groupedContents: { [titleId: string]: any[] } = {};
  contents.forEach(content => {
    const key = content.titleId?.toString() || "Diğer";
    if (!groupedContents[key]) groupedContents[key] = [];
    groupedContents[key].push(content);
  });

  // dnd-kit sensörleri
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }));

  // Content kartı için sortable wrapper
  function SortableContentCard({ content, children }: { content: any; children: React.ReactNode }) {
    const {
      attributes,
      listeners,
      setNodeRef,
      setActivatorNodeRef,
      transform,
      transition,
      isDragging,
    } = useSortable({ id: content.id });

    return (
      <div
        ref={setNodeRef}
        style={{
          transform: CSS.Transform.toString(transform),
          transition,
          opacity: isDragging ? 0.5 : 1,
          backgroundColor: "#EEEEEE",
          color: "#000000",
          marginBottom: "1rem",
          minHeight: "90px",
          padding: "24px",
          borderRadius: "12px",
          boxShadow: "0 2px 8px rgba(0,0,0,0.07)",
          display: "flex",
          alignItems: "center",
          position: "relative",
        }}
        {...attributes}
      >
        {/* Drag ikonu sol orta */}
        <span
          ref={setActivatorNodeRef}
          {...listeners}
          style={{
            cursor: "grab",
            marginRight: "16px",
            fontSize: "1.5rem",
            color: "#A2AF9B",
            userSelect: "none",
            position: "absolute",
            left: "16px",
            top: "50%",
            transform: "translateY(-50%)",
          }}
          title="Taşı"
        >
          <FaGripVertical />
        </span>
        <div style={{ flex: 1, marginLeft: "48px" }}>{children}</div>
      </div>
    );
  }

  return (
    <div>
      <button
        className="mb-4 px-4 py-2 rounded font-semibold"
        style={{ backgroundColor: "#A2AF9B", color: "#000000" }}
        onClick={() => setShowForm(!showForm)}
      >
        {showForm ? "İptal" : "Ekle"}
      </button>
      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="mb-6 flex flex-col gap-2 max-w-lg"
        >
          <label className="font-medium" style={{ color: "#000000" }}>
            Birinci Başlık
          </label>
          <input
            type="text"
            name="firstTitle"
            value={form.firstTitle}
            onChange={handleChange}
            className="px-3 py-2 rounded border"
            style={{
              backgroundColor: "#FAF9EE",
              color: "#000000",
              borderColor: "#A2AF9B",
            }}
          />
          <label className="font-medium" style={{ color: "#000000" }}>
            İkinci Başlık
          </label>
          <input
            type="text"
            name="secondTitle"
            value={form.secondTitle}
            onChange={handleChange}
            className="px-3 py-2 rounded border"
            style={{
              backgroundColor: "#FAF9EE",
              color: "#000000",
              borderColor: "#A2AF9B",
            }}
          />
          <label className="font-medium" style={{ color: "#000000" }}>
            Açıklama
          </label>
          <textarea
            name="description"
            value={form.description}
            onChange={handleChange}
            className="px-3 py-2 rounded border"
            style={{
              backgroundColor: "#FAF9EE",
              color: "#000000",
              borderColor: "#A2AF9B",
            }}
          />
          <label className="font-medium" style={{ color: "#000000" }}>
            Title Seç
          </label>
          <select
            name="titleId"
            value={form.titleId}
            onChange={handleChange}
            required // sadece title zorunlu
            className="px-3 py-2 rounded border"
            style={{
              backgroundColor: "#FAF9EE",
              color: "#000000",
              borderColor: "#A2AF9B",
            }}
          >
            <option value="">Seçiniz</option>
            {titles.map((title) => (
              <option key={title.id} value={title.id}>
                {title.name}
              </option>
            ))}
          </select>
          <button
            type="submit"
            className="mt-2 px-4 py-2 rounded font-semibold"
            style={{ backgroundColor: "#A2AF9B", color: "#000000" }}
          >
            Kaydet
          </button>
        </form>
      )}
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={async (event) => {
          const { active, over } = event;
          if (!over || active.id === over.id) return;
          // Hangi title altında drag-drop yapıldığını bul
          const titleId = titles.find(title =>
            (groupedContents[title.id.toString()] || []).some(c => c.id === active.id)
          )?.id?.toString();
          if (!titleId) return;
          // Drag-drop sonrası
          const items = Array.from(groupedContents[titleId]);
          const oldIndex = items.findIndex((item) => item.id === active.id);
          const newIndex = items.findIndex((item) => item.id === over.id);
          const newItems = arrayMove(items, oldIndex, newIndex);

          // 1. Önce frontend'de state'i güncelle
          setContents((prev) => {
            // Sadece ilgili titleId altındakileri değiştir
            const others = prev.filter(c => c.titleId?.toString() !== titleId);
            return [...others, ...newItems];
          });

          // 2. Sonra backend'e güncelle
          for (let i = 0; i < newItems.length; i++) {
            await fetch(`http://localhost:5000/api/contents/${newItems[i].id}`, {
              method: "PUT",
              headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${localStorage.getItem("token")}`,
              },
              body: JSON.stringify({ ...newItems[i], order: i }),
            });
          }
          setSuccess((s) => !s); // Yeniden fetch için
        }}
      >
        {titles.map(title => (
          <div key={title.id} className="mb-8">
            <h3 className="text-lg font-bold mb-2" style={{ color: "#000000" }}>
              {title.name}
            </h3>
            <SortableContext
              items={(groupedContents[title.id.toString()] || []).map(c => c.id)}
              strategy={verticalListSortingStrategy}
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {(groupedContents[title.id.toString()] || []).map((content) =>
                  editId === content.id ? (
                    <div
                      key={content.id}
                      className="flex flex-col gap-2 w-full p-6 rounded shadow relative"
                      style={{
                        backgroundColor: "#EEEEEE",
                        color: "#000000",
                        minHeight: "90px",
                        marginBottom: "1rem",
                      }}
                    >
                      <input
                        type="text"
                        name="firstTitle"
                        value={editForm.firstTitle}
                        onChange={handleEditChange}
                        className="px-2 py-1 rounded border"
                        style={{
                          backgroundColor: "#FAF9EE",
                          color: "#000000",
                          borderColor: "#A2AF9B",
                        }}
                      />
                      <input
                        type="text"
                        name="secondTitle"
                        value={editForm.secondTitle}
                        onChange={handleEditChange}
                        className="px-2 py-1 rounded border"
                        style={{
                          backgroundColor: "#FAF9EE",
                          color: "#000000",
                          borderColor: "#A2AF9B",
                        }}
                      />
                      <textarea
                        name="description"
                        value={editForm.description}
                        onChange={handleEditChange}
                        className="px-2 py-1 rounded border"
                        style={{
                          backgroundColor: "#FAF9EE",
                          color: "#000000",
                          borderColor: "#A2AF9B",
                        }}
                      />
                      <select
                        name="titleId"
                        value={editForm.titleId}
                        onChange={handleEditChange}
                        required
                        className="px-2 py-1 rounded border"
                        style={{
                          backgroundColor: "#FAF9EE",
                          color: "#000000",
                          borderColor: "#A2AF9B",
                        }}
                      >
                        <option value="">Seçiniz</option>
                        {titles.map((title) => (
                          <option key={title.id} value={title.id}>
                            {title.name}
                          </option>
                        ))}
                      </select>
                      <div className="flex gap-2 mt-2 ml-auto">
                        <button
                          onClick={() => handleEditSave(content.id)}
                          className="px-2 py-1 rounded font-semibold"
                          style={{ backgroundColor: "#A2AF9B", color: "#000000" }}
                        >
                          Kaydet
                        </button>
                        <button
                          onClick={() => setEditId(null)}
                          className="px-2 py-1 rounded font-semibold"
                          style={{ backgroundColor: "#DCCFC0", color: "#000000" }}
                        >
                          İptal
                        </button>
                      </div>
                    </div>
                  ) : (
                    <SortableContentCard key={content.id} content={content}>
                      <div className="flex flex-col h-full relative w-full">
                        <div>
                          <div className="font-bold">{content.firstTitle}</div>
                          <div className="italic">{content.secondTitle}</div>
                          <div className="mb-2">{content.description}</div>
                          {/* Tagler */}
                          <div className="flex flex-wrap gap-2 mt-2">
                            {(contentTags[content.id] || []).map((tag) =>
                              tag && tag.name ? (
                                <span
                                  key={tag.id}
                                  className="px-2 py-1 rounded bg-[#A2AF9B] text-black cursor-pointer text-xs"
                                  title="Tagi sil"
                                  onClick={() => handleRemoveTagFromContent(content.id, tag.id)}
                                >
                                  {tag.name} ✕
                                </span>
                              ) : null
                            )}
                          </div>
                        </div>
                        {/* Sağ ORTA'da sabit butonlar */}
                        <div className="flex gap-2 absolute right-4 top-1/2 -translate-y-1/2">
                          {showTagMenu === content.id ? (
                            <div className="flex items-center gap-2">
                              <select
                                value={selectedTagId}
                                onChange={e => setSelectedTagId(Number(e.target.value))}
                                className="px-2 py-1 rounded border"
                                style={{
                                  backgroundColor: "#FAF9EE",
                                  color: "#000000",
                                  borderColor: "#A2AF9B",
                                }}
                              >
                                <option value="">Tag seç</option>
                                {tags
                                  .filter(tag =>
                                    !(contentTags[content.id] || []).some(t => t.id === tag.id)
                                  )
                                  .map(tag => (
                                    <option key={tag.id} value={tag.id}>
                                      {tag.name}
                                    </option>
                                  ))}
                              </select>
                              <button
                                onClick={() => handleAddTagToContent(content.id)}
                                className="px-2 py-1 rounded font-semibold"
                                style={{ backgroundColor: "#A2AF9B", color: "#000000" }}
                              >
                                Ekle
                              </button>
                              <button
                                onClick={() => setShowTagMenu(null)}
                                className="px-2 py-1 rounded font-semibold"
                                style={{ backgroundColor: "#DCCFC0", color: "#000000" }}
                              >
                                İptal
                              </button>
                            </div>
                          ) : (
                            <button
                              onClick={() => setShowTagMenu(content.id)}
                              className="px-2 py-1 rounded font-semibold text-xs"
                              style={{ backgroundColor: "#A2AF9B", color: "#000000" }}
                            >
                              + Tag Ekle
                            </button>
                          )}
                          <button
                            onClick={() => handleEdit(content)}
                            className="px-2 py-1 rounded font-semibold"
                            style={{ backgroundColor: "#A2AF9B", color: "#000000" }}
                          >
                            Düzenle
                          </button>
                          <button
                            onClick={() => handleDelete(content.id)}
                            className="px-2 py-1 rounded font-semibold"
                            style={{ backgroundColor: "#DCCFC0", color: "#000000" }}
                          >
                            Sil
                          </button>
                        </div>
                      </div>
                    </SortableContentCard>
                  )
                )}
              </div>
            </SortableContext>
          </div>
        ))}
      </DndContext>
    </div>
  );
}