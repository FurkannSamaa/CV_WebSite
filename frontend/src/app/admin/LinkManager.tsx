"use client";
import { useState, useEffect } from "react";

export default function LinkManager() {
  const [links, setLinks] = useState<{ id: number; name: string; url: string }[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [newLink, setNewLink] = useState({ name: "", url: "" });
  const [success, setSuccess] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [editValue, setEditValue] = useState({ name: "", url: "" });

  useEffect(() => {
    fetch("http://localhost:5000/api/links")
      .then((res) => res.json())
      .then((data) => setLinks(data));
  }, [success]);

  const handleAddLink = async (e: React.FormEvent) => {
    e.preventDefault();
    setSuccess(false);
    await fetch("http://localhost:5000/api/links", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
      body: JSON.stringify(newLink),
    });
    setNewLink({ name: "", url: "" });
    setShowForm(false);
    setSuccess(true);
    setTimeout(() => setSuccess(false), 1000);
  };

  const handleDelete = async (id: number) => {
    await fetch(`http://localhost:5000/api/links/${id}`, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
    });
    setSuccess((s) => !s);
  };

  const handleEdit = (id: number, name: string, url: string) => {
    setEditId(id);
    setEditValue({ name, url });
  };

  const handleEditSave = async (id: number) => {
    await fetch(`http://localhost:5000/api/links/${id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
      body: JSON.stringify(editValue),
    });
    setEditId(null);
    setEditValue({ name: "", url: "" });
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
          onSubmit={handleAddLink}
          className="mb-6 flex flex-col gap-2 max-w-xs"
        >
          <label className="font-medium" style={{ color: "#000000" }}>
            Link Adı
          </label>
          <input
            type="text"
            value={newLink.name}
            onChange={(e) => setNewLink((l) => ({ ...l, name: e.target.value }))}
            required
            className="px-3 py-2 rounded border"
            style={{
              backgroundColor: "#FAF9EE",
              color: "#000000",
              borderColor: "#A2AF9B",
            }}
          />
          <label className="font-medium" style={{ color: "#000000" }}>
            URL
          </label>
          <input
            type="url"
            value={newLink.url}
            onChange={(e) => setNewLink((l) => ({ ...l, url: e.target.value }))}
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
          Link başarıyla eklendi/güncellendi/silindi!
        </div>
      )}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {links.map(link => (
          <div
            key={link.id}
            className="p-4 rounded shadow flex items-center justify-between"
            style={{
              backgroundColor: "#EEEEEE",
              color: "#000000",
              minHeight: "48px",
              fontSize: "0.95rem",
            }}
          >
            {editId === link.id ? (
              <div className="flex-1 flex gap-2">
                <input
                  type="text"
                  value={editValue.name}
                  onChange={e => setEditValue((v) => ({ ...v, name: e.target.value }))}
                  className="px-2 py-1 rounded border"
                  style={{
                    backgroundColor: "#FAF9EE",
                    color: "#000000",
                    borderColor: "#A2AF9B",
                    fontSize: "0.95rem",
                  }}
                />
                <input
                  type="url"
                  value={editValue.url}
                  onChange={e => setEditValue((v) => ({ ...v, url: e.target.value }))}
                  className="px-2 py-1 rounded border"
                  style={{
                    backgroundColor: "#FAF9EE",
                    color: "#000000",
                    borderColor: "#A2AF9B",
                    fontSize: "0.95rem",
                  }}
                />
                <button
                  onClick={() => handleEditSave(link.id)}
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
                <a
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline mr-4"
                  style={{ color: "#000000" }}
                >
                  {link.name}
                </a>
                <span className="text-xs text-gray-600 truncate max-w-[160px]">{link.url}</span>
                <div className="flex gap-2 ml-auto">
                  <button
                    onClick={() => handleEdit(link.id, link.name, link.url)}
                    className="px-2 py-1 rounded font-semibold"
                    style={{ backgroundColor: "#A2AF9B", color: "#000000", fontSize: "0.95rem" }}
                  >
                    Düzenle
                  </button>
                  <button
                    onClick={() => handleDelete(link.id)}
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