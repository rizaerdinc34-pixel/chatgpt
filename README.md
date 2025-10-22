# Takımhane Takip Sistemi

"Takımhane Takip Sistemi" talaşlı imalat ortamları için takım, konum ve operasyon yönetimini sağlayan web tabanlı bir platformdur. Bu depo; PostgreSQL + TypeORM tabanlı bir API sunucusu, gerçek zamanlı bildirim altyapısı ve Excel entegrasyonuna yönelik yardımcı servisleri içerir.

## Özellikler

- Rol bazlı yetkilendirme (ADMIN, TKMH, CAM, UROP).
- Takım, konum, iş emri, rezervasyon, hareket, hurda ve bileme yönetimi.
- Excel tabanlı ilk veri yükleme ve dışa aktarım.
- WebSocket/SSE destekli gerçek zamanlı stok & rezervasyon güncellemeleri.
- Kritik stok uyarıları ve bildirim altyapısı.
- Raporlama uç noktaları (envanter, kullanım, hurda, bileme, rezervasyon).

## Geliştirme

```bash
npm install
npm run dev
```

Varsayılan olarak sunucu `http://localhost:3000` adresinde çalışır. Veritabanı bağlantısı için `.env` dosyasını `.env.example` şablonundan türetin.

### Test Veritabanı

Yerel geliştirme sırasında hızlı başlangıç için `DATABASE_URL` değeri SQLite olarak ayarlanabilir:

```
DATABASE_URL=sqlite://./data/dev.sqlite
```

TypeORM bu formatı destekler; dosyanın bulunduğu klasörün yazılabilir olduğundan emin olun.

## Lisans

Bu proje MIT Lisansı ile lisanslanmıştır.
