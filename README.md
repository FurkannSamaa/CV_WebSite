# CV Web Sitesi Altyapısı

## Proje Yapısı

- **frontend/**: Next.js ile oluşturulmuş frontend
- **backend/**: Express.js ile oluşturulmuş backend
- **PostgreSQL**: Docker ile ayağa kaldırılan veritabanı

## Kurulum

### 1. PostgreSQL'i Docker ile Başlat

```sh
docker-compose up -d
```

### 2. Backend'i Başlat

```sh
cd backend
npm install
npm run start
```

> Ortam değişkenleri için backend klasöründe `.env` dosyası oluşturun. Örnek için `.env.example` dosyasını kullanabilirsiniz.

### 3. Frontend'i Başlat

```sh
cd frontend
npm install
npm run dev
```

## Test

- Backend: [http://localhost:5000/api/health](http://localhost:5000/api/health)
- Frontend: [http://localhost:3000](http://localhost:3000)