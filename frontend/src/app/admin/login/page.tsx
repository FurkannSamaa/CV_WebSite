"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function AdminLoginPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const res = await fetch("http://localhost:5000/api/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });
    if (res.ok) {
      const data = await res.json();
      // JWT token'ı localStorage'a kaydet
      localStorage.setItem("token", data.token);
      router.push("/admin");
    } else {
      setError("Kullanıcı adı veya şifre hatalı!");
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen" style={{ backgroundColor: "#A2AF9B" }}>
      <form onSubmit={handleSubmit} className="bg-[#FAF9EE] p-8 rounded shadow-md w-full max-w-sm">
        <h1 className="text-2xl font-bold mb-6 text-center" style={{ color: "#000000" }}>Admin Giriş</h1>
        <div className="mb-4">
          <label className="block mb-1 font-medium" style={{ color: "#000000" }}>Kullanıcı Adı</label>
          <input
            type="text"
            value={username}
            onChange={e => setUsername(e.target.value)}
            className="w-full px-3 py-2 rounded border"
            style={{ backgroundColor: "#FAF9EE", color: "#000000", borderColor: "#A2AF9B" }}
            required
          />
        </div>
        <div className="mb-6">
          <label className="block mb-1 font-medium" style={{ color: "#000000" }}>Şifre</label>
          <input
            type="password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            className="w-full px-3 py-2 rounded border"
            style={{ backgroundColor: "#FAF9EE", color: "#000000", borderColor: "#A2AF9B" }}
            required
          />
        </div>
        {error && <div className="text-red-600 mb-4">{error}</div>}
        <button
          type="submit"
          className="w-full py-2 rounded font-semibold"
          style={{ backgroundColor: "#A2AF9B", color: "#000000" }}
        >
          Giriş Yap
        </button>
      </form>
    </div>
  );
}