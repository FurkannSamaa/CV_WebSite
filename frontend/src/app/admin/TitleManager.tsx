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

function SortableItem(props: { id: number; children: React.ReactNode }) {
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: props.id });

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
      }}
      {...attributes}
    >
      {/* Drag ikonu */}
      <span
        ref={setActivatorNodeRef}
        {...listeners}
        style={{
          cursor: "grab",
          marginRight: "16px",
          fontSize: "1.5rem",
          color: "#A2AF9B",
          userSelect: "none",
        }}
        title="Taşı"
      >
        <FaGripVertical />
      </span>
      <div style={{ flex: 1 }}>{props.children}</div>
    </div>
  );
}

export default function TitleManager() {
  const [titles, setTitles] = useState<{ id: number; name: string }[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [success, setSuccess] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [editValue, setEditValue] = useState("");

  useEffect(() => {
    fetch("http://localhost:5000/api/titles")
      .then((res) => res.json())
      .then((data) => setTitles(data));
  }, [success]);

  // dnd-kit sensörleri
  const sensors = useSensors(useSensor(PointerSensor));

  // Sürükle-bırak sonrası sıralamayı güncelle
  const handleDragEnd = async (event: any) => {
    const { active, over } = event;
    if (active.id !== over.id) {
      const oldIndex = titles.findIndex((t) => t.id === active.id);
      const newIndex = titles.findIndex((t) => t.id === over.id);
      const newOrder = arrayMove(titles, oldIndex, newIndex);
      setTitles(newOrder);

      // Sıralamayı backend'e kaydetmek için
      await fetch("http://localhost:5000/api/titles/order", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify({ order: newOrder.map((t) => t.id) }),
      });
    }
  };

  const handleAddTitle = async (e: React.FormEvent) => {
    e.preventDefault();
    setSuccess(false);
    await fetch("http://localhost:5000/api/titles", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
      body: JSON.stringify({ name: newTitle }),
    });
    setNewTitle("");
    setShowForm(false);
    setSuccess(true);
    setTimeout(() => setSuccess(false), 1000);
  };

  const handleDelete = async (id: number) => {
    await fetch(`http://localhost:5000/api/titles/${id}`, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
    });
    setSuccess((s) => !s); // tetikleyici
  };

  const handleEdit = (id: number, name: string) => {
    setEditId(id);
    setEditValue(name);
  };

  const handleEditSave = async (id: number) => {
    await fetch(`http://localhost:5000/api/titles/${id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
      body: JSON.stringify({ name: editValue }),
    });
    setEditId(null);
    setEditValue("");
    setSuccess((s) => !s);
  };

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
          onSubmit={handleAddTitle}
          className="mb-6 flex flex-col gap-2 max-w-xs"
        >
          <label className="font-medium" style={{ color: "#000000" }}>
            Başlık Adı
          </label>
          <input
            type="text"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            required
            className="px-3 py-2 rounded border"
            style={{
              backgroundColor: "#FAF9EE",
              color: "#000000",
              borderColor: "#A2AF9B",
            }}
          />
          <button
            type="submit"
            className="mt-2 px-4 py-2 rounded font-semibold"
            style={{ backgroundColor: "#A2AF9B", color: "#000000" }}
          >
            Kaydet
          </button>
        </form>
      )}
      {success && (
        <div className="text-green-700 mb-2">
          Başlık başarıyla eklendi/güncellendi/silindi!
        </div>
      )}
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={handleDragEnd}
      >
        <SortableContext
          items={titles.map((t) => t.id)}
          strategy={verticalListSortingStrategy}
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {titles.map((title) => (
              <SortableItem key={title.id} id={title.id}>
                {/* Kart içeriği: düzenle/sil butonları ve isim */}
                {editId === title.id ? (
                  <div className="flex-1 flex gap-2">
                    <input
                      type="text"
                      value={editValue}
                      onChange={(e) => setEditValue(e.target.value)}
                      className="px-2 py-1 rounded border"
                      style={{
                        backgroundColor: "#FAF9EE",
                        color: "#000000",
                        borderColor: "#A2AF9B",
                      }}
                    />
                    <button
                      onClick={() => handleEditSave(title.id)}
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
                ) : (
                  <div className="flex items-center w-full">
                    <span>{title.name}</span>
                    <div className="flex gap-2 ml-auto">
                      <button
                        onClick={() => handleEdit(title.id, title.name)}
                        className="px-2 py-1 rounded font-semibold"
                        style={{ backgroundColor: "#A2AF9B", color: "#000000" }}
                      >
                        Düzenle
                      </button>
                      <button
                        onClick={() => handleDelete(title.id)}
                        className="px-2 py-1 rounded font-semibold"
                        style={{ backgroundColor: "#DCCFC0", color: "#000000" }}
                      >
                        Sil
                      </button>
                    </div>
                  </div>
                )}
              </SortableItem>
            ))}
          </div>
        </SortableContext>
      </DndContext>
    </div>
  );
}