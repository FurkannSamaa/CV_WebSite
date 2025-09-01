"use client";
import { useEffect, useState } from "react";
import * as FaIcons from "react-icons/fa";
import Image from "next/image";

export default function Home() {
  const [titles, setTitles] = useState<{ id: number; name: string }[]>([]);
  const [contents, setContents] = useState<{ id: number; firstTitle: string; secondTitle: string; description: string; titleId: number }[]>([]);
  const [tags, setTags] = useState<{ id: number; name: string }[]>([]);
  const [contentTags, setContentTags] = useState<{ id: number; contentId: number; tagId: number }[]>([]);
  const [profile, setProfile] = useState<{ fullName: string; jobTitle: string; photo: string } | null>(null);
  const [socialLinks, setSocialLinks] = useState<{ name: string; url: string }[]>([]);

  useEffect(() => {
    fetch("http://localhost:5000/api/titles")
      .then(res => res.json())
      .then(data => setTitles(data));
    fetch("http://localhost:5000/api/contents")
      .then(res => res.json())
      .then(data => setContents(data));
    fetch("http://localhost:5000/api/tags")
      .then(res => res.json())
      .then(data => setTags(data));
    fetch("http://localhost:5000/api/content-tags")
      .then(res => res.json())
      .then(data => setContentTags(data));
    fetch("http://localhost:5000/api/profile-details")
      .then(res => res.json())
      .then(data => setProfile(Array.isArray(data) ? data[0] : data));
    fetch("http://localhost:5000/api/links")
      .then(res => res.json())
      .then(data => setSocialLinks(data));
  }, []);

  // Sosyal medya adını (ör: "github", "twitter") alıp uygun ikonu döndürür
  function getSocialIcon(name: string) {
    // Örn: "twitter" -> "FaTwitter"
    const iconName = "Fa" + name.charAt(0).toUpperCase() + name.slice(1).toLowerCase();
    const IconComponent = (FaIcons as any)[iconName];
    // Eğer ikon varsa onu döndür, yoksa generic bir ikon döndür (ör: FaLink)
    return IconComponent ? <IconComponent className="transition-colors" /> : <FaIcons.FaLink className="transition-colors" />;
  }

  return (
    <main className="min-h-screen" style={{ backgroundColor: '#A2AF9B' }}>
      <div className="flex w-full max-w-6xl min-h-screen px-4 md:px-8 gap-16 mx-auto">
        {/* Sol Profil ve Menü */}
        <aside className="hidden lg:flex flex-col items-center w-1/3 min-w-[200px] pt-24 sticky top-0 h-screen">
          <div className="flex flex-col items-center w-full">
            <div className="w-40 h-40 rounded-full overflow-hidden mb-6 border-4" style={{ borderColor: '#A2AF9B' }}>
              <Image
                src={profile?.photo || "/profile.jpg"}
                alt="Profil Fotoğrafı"
                width={160}
                height={160}
                className="object-cover"
              />
            </div>
            <h1 className="text-3xl font-bold mb-2 text-center" style={{ color: '#000000' }}>
              {profile?.fullName || "Yükleniyor..."}
            </h1>
            <h2 className="text-lg mb-4 text-center" style={{ color: '#000000' }}>
              {profile?.jobTitle || ""}
            </h2>
            {/* Menü */}
            <nav className="flex flex-col items-center w-full mb-8">
              {/* Statik başlıklar kaldırıldı */}
              {/* Dinamik başlıklar */}
              {titles.map(title => (
                <a
                  key={title.id}
                  href={`#title-${title.id}`}
                  className="py-2 transition-colors w-full text-center hover:font-medium"
                  style={{ color: '#000000' }}
                >
                  {title.name}
                </a>
              ))}
            </nav>
            <div className="flex justify-center space-x-6 text-xl social-icons mt-auto mb-8" style={{ color: '#000000' }}>
              {socialLinks.map(link => (
                <a
                  key={link.name}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={link.name.charAt(0).toUpperCase() + link.name.slice(1)}
                >
                  {getSocialIcon(link.name)}
                </a>
              ))}
            </div>
          </div>
        </aside>
        {/* Sağ İçerik Alanı */}
        <section className="flex-1 w-full max-w-3xl mx-auto min-h-screen overflow-y-auto pt-24 scroll-smooth">
          {/* Hakkında bölümü kaldırıldı */}
          
          {/* Dinamik başlıklar ve içerikler */}
          {titles.map(title => (
            <div
              key={title.id}
              id={`title-${title.id}`}
              className="mb-20 scroll-mt-[120px]"
              style={{ backgroundColor: '#FAF9EE', padding: '30px', borderRadius: '12px' }}
            >
              <h2 className="text-2xl font-bold mb-6" style={{ color: '#000000' }}>{title.name}</h2>
              <div className="space-y-8">
                {contents
                  .filter(content => content.titleId === title.id)
                  .map(content => {
                    // Bu content'e ait tagId'leri bul
                    const relatedTagIds = contentTags
                      .filter(ct => ct.contentId === content.id)
                      .map(ct => ct.tagId);

                    // Tag objelerini bul
                    const relatedTags = tags.filter(tag => relatedTagIds.includes(tag.id));

                    return (
                      <div key={content.id} style={{ backgroundColor: '#EEEEEE', padding: '20px', borderRadius: '8px' }}>
                        <h3 className="text-lg font-semibold mb-1" style={{ color: '#000000' }}>
                          {content.firstTitle}
                        </h3>
                        <p className="text-base font-normal mb-2" style={{ color: '#000000', fontSize: '1rem' }}>
                          {content.secondTitle}
                        </p>
                        <p style={{ color: '#000000' }}>{content.description}</p>
                        {/* Tagler */}
                        <div className="flex flex-wrap gap-2 mt-2">
                          {relatedTags.map(tag => (
                            <span
                              key={tag.id}
                              className="px-2 py-1 text-sm rounded"
                              style={{ backgroundColor: '#DCCFC0', color: '#000000' }}
                            >
                              {tag.name}
                            </span>
                          ))}
                        </div>
                      </div>
                    );
                  })}
              </div>
            </div>
          ))}
          {/* Ekstra boşluk için */}
          <div className="h-20"></div>
        </section>
      </div>
      {/* Smooth scroll için global CSS */}
      <style>{`
        html {
          scroll-behavior: smooth;
        }
        
        /* Menü linkleri için hover efekti */
        nav a:hover {
          color: #333333 !important;
        }
        
        /* Sosyal medya ikonları için hover efekti */
        .social-icons a:hover svg {
          color: #333333 !important;
        }"
      `}</style>
    </main>
  );
}