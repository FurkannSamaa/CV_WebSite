"use client";
import { useState, useEffect } from "react";

export default function ProfileForm() {
  const [profile, setProfile] = useState({
    fullName: "",
    jobTitle: "",
    photo: "",
  });
  const [loading, setLoading] = useState(true);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    fetch("http://localhost:5000/api/profile-details")
      .then((res) => res.json())
      .then((data) => {
        const p = Array.isArray(data) ? data[0] : data;
        setProfile({
          fullName: p?.fullName || "",
          jobTitle: p?.jobTitle || "",
          photo: p?.photo || "",
        });
        setLoading(false);
      });
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setProfile({ ...profile, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSuccess(false);
    await fetch("http://localhost:5000/api/profile-details/1", {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
      body: JSON.stringify(profile),
    });
    setSuccess(true);
  };

  if (loading) return <div>Yükleniyor...</div>;

  return (
    <form onSubmit={handleSubmit} className="space-y-4 max-w-md">
      {/* Fotoğraf alanı */}
      <div>
        <label className="block mb-1 font-medium" style={{ color: "#000000" }}>
          Fotoğraf URL
        </label>
        <input
          type="text"
          name="photo"
          value={profile.photo}
          onChange={handleChange}
          className="w-full px-3 py-2 rounded border"
          style={{
            backgroundColor: "#FAF9EE",
            color: "#000000",
            borderColor: "#A2AF9B",
          }}
        />
      </div>
      {/* Önizleme */}
      {profile.photo && (
        <div className="mb-2 flex flex-col items-center">
          <img
            src={profile.photo}
            alt="Profil Önizleme"
            className="w-32 h-32 rounded-full object-cover border-4"
            style={{ borderColor: "#A2AF9B" }}
          />
          <span className="text-sm mt-1" style={{ color: "#000000" }}>
            Önizleme
          </span>
        </div>
      )}
      <div>
        <label className="block mb-1 font-medium" style={{ color: "#000000" }}>
          İsim Soyisim
        </label>
        <input
          type="text"
          name="fullName"
          value={profile.fullName}
          onChange={handleChange}
          className="w-full px-3 py-2 rounded border"
          style={{
            backgroundColor: "#FAF9EE",
            color: "#000000",
            borderColor: "#A2AF9B",
          }}
        />
      </div>
      <div>
        <label className="block mb-1 font-medium" style={{ color: "#000000" }}>
          İş Ünvanı
        </label>
        <input
          type="text"
          name="jobTitle"
          value={profile.jobTitle}
          onChange={handleChange}
          className="w-full px-3 py-2 rounded border"
          style={{
            backgroundColor: "#FAF9EE",
            color: "#000000",
            borderColor: "#A2AF9B",
          }}
        />
      </div>
      <button
        type="submit"
        className="px-4 py-2 rounded font-semibold"
        style={{ backgroundColor: "#A2AF9B", color: "#000000" }}
      >
        Kaydet
      </button>
      {success && (
        <div className="text-green-700 mt-2">
          Profil başarıyla güncellendi!
        </div>
      )}
    </form>
  );
}