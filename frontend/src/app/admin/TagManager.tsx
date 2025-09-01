"use client";
import { useState, useEffect } from "react";

export default function TagManager() {
  const [tags, setTags] = useState<{ id: number; name: string }[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [newTag, setNewTag] = useState("");
  const [success, setSuccess] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [editValue, setEditValue] = useState("");

  useEffect(() => {
    fetch("http://localhost:5000/api/tags")
      .then((res) => res.json())
      .then((data) => setTags(data));
  }, [success]);

  const handleAddTag = async (e: React.FormEvent) => {
    e.preventDefault();
    setSuccess(false);
    await fetch("http://localhost:5000/api/tags", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
      body: JSON.stringify({ name: newTag }),
    });
    setNewTag("");
    setShowForm(false);
    setSuccess(true);
    setTimeout(() => setSuccess(false), 1000);
  };

  const handleDelete = async (id: number) => {
    await fetch(`http://localhost:5000/api/tags/${id}`, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
    });
    setSuccess((s) => !s);
  };

  const handleEdit = (id: number, name: string) => {
    setEditId(id);
    setEditValue(name);
  };

  const handleEditSave = async (id: number) => {
    await fetch(`http://localhost:5000/api/tags/${id}`, {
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
          onSubmit={handleAddTag}
          className="mb-6 flex flex-col gap-2 max-w-xs"
        >
          <label className="font-medium" style={{ color: "#000000" }}>
            Tag Adı
          </label>
          <input
            type="text"
            value={newTag}
            onChange={(e) => setNewTag(e.target.value)}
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
          Tag başarıyla eklendi/güncellendi/silindi!
        </div>
      )}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {tags.map(tag => (
          <div
            key={tag.id}
            className="p-2 rounded shadow flex items-center justify-between"
            style={{
              backgroundColor: "#EEEEEE",
              color: "#000000",
              minHeight: "48px",
              fontSize: "0.95rem",
            }}
          >
            {editId === tag.id ? (
              <div className="flex-1 flex gap-2">
                <input
                  type="text"
                  value={editValue}
                  onChange={e => setEditValue(e.target.value)}
                  className="px-2 py-1 rounded border"
                  style={{
                    backgroundColor: "#FAF9EE",
                    color: "#000000",
                    borderColor: "#A2AF9B",
                    fontSize: "0.95rem",
                  }}
                />
                <button
                  onClick={() => handleEditSave(tag.id)}
                  className="px-2 py-1 rounded font-semibold"
                  style={{ backgroundColor: "#A2AF9B", color: "#000000", fontSize: "0.95rem" }}
                >
                  Kaydet
                </button>
                <button
                  onClick={() => setEditId(null)}
                  className="px-2 py-1 rounded font-semibold"
                  style={{ backgroundColor: "#DCCFC0", color: "#000000", fontSize: "0.95rem" }}
                >
                  İptal
                </button>
              </div>
            ) : (
              <div className="flex items-center w-full">
                <span>{tag.name}</span>
                <div className="flex gap-2 ml-auto">
                  <button
                    onClick={() => handleEdit(tag.id, tag.name)}
                    className="px-2 py-1 rounded font-semibold"
                    style={{ backgroundColor: "#A2AF9B", color: "#000000", fontSize: "0.95rem" }}
                  >
                    Düzenle
                  </button>
                  <button
                    onClick={() => handleDelete(tag.id)}
                    className="px-2 py-1 rounded font-semibold"
                    style={{ backgroundColor: "#DCCFC0", color: "#000000", fontSize: "0.95rem" }}
                  >
                    Sil
                  </button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}