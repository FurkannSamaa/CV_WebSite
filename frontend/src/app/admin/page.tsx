"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import ProfileForm from "./ProfileForm";
import TitleManager from "./TitleManager";
import TagManager from "./TagManager";
import ContentManager from "./ContentManager";
import LinkManager from "./LinkManager"; // <-- LinkManager'ı ekle

const MENU_ITEMS = [
  { key: "profile", label: "Profil" },
  { key: "title", label: "Title" },
  { key: "tag", label: "Tag" },
  { key: "content", label: "Content" },
  { key: "link", label: "Link" },
];

export default function AdminPage() {
  const router = useRouter();
  const [activeMenu, setActiveMenu] = useState("profile");

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      router.replace("/admin/login");
    }
  }, [router]);

  return (
    <div className="flex min-h-screen" style={{ backgroundColor: "#A2AF9B" }}>
      {/* Sol Menü */}
      <aside
        className="w-60 border-r flex flex-col py-8 px-4"
        style={{ backgroundColor: "#FAF9EE", borderColor: "#A2AF9B" }}
      >
        <h1
          className="text-xl font-bold mb-8 text-center"
          style={{ color: "#000000" }}
        >
          Admin Menü
        </h1>
        <nav className="flex flex-col gap-4">
          {MENU_ITEMS.map((item) => (
            <button
              key={item.key}
              className={`py-2 px-4 rounded text-left transition-colors ${
                activeMenu === item.key
                  ? "font-semibold"
                  : "hover:font-medium"
              }`}
              style={{
                backgroundColor:
                  activeMenu === item.key ? "#DCCFC0" : "transparent",
                color: "#000000",
              }}
              onClick={() => setActiveMenu(item.key)}
            >
              {item.label}
            </button>
          ))}
        </nav>
      </aside>

      {/* Sağ İçerik */}
      <main className="flex-1 p-8 overflow-x-auto max-w-full">
        <h1 className="text-2xl font-bold mb-4" style={{ color: "#000000" }}>
          Admin Paneli
        </h1>
        {activeMenu === "profile" && (
          <div>
            <h2
              className="text-xl font-semibold mb-2"
              style={{ color: "#000000" }}
            >
              Profil
            </h2>
            <ProfileForm />
          </div>
        )}
        {activeMenu === "title" && (
          <div>
            <h2
              className="text-xl font-semibold mb-4"
              style={{ color: "#000000" }}
            >
              Başlıklar
            </h2>
            <TitleManager />
          </div>
        )}
        {activeMenu === "tag" && (
          <div>
            <h2 className="text-xl font-semibold mb-4" style={{ color: "#000000" }}>
              Taglar
            </h2>
            <TagManager />
          </div>
        )}
        {activeMenu === "content" && (
          <div>
            <h2
              className="text-xl font-semibold mb-2"
              style={{ color: "#000000" }}
            >
              İçerik
            </h2>
            <ContentManager />
          </div>
        )}
        {activeMenu === "link" && (
          <div>
            <h2
              className="text-xl font-semibold mb-2"
              style={{ color: "#000000" }}
            >
              Link
            </h2>
            <LinkManager /> {/* LinkManager'ı burada kullan */}
          </div>
        )}
      </main>
    </div>
  );
}