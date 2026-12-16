# Codex Brain

**Yeni sohbette projeye kaldığın yerden devam et.** Codex Brain, proje kararlarını, açık işleri ve önemli dosya yollarını kısa yerel notlarda tutan bir Codex skill’idir. Bir sonraki görevde önce ilgili notları ve değişen dosya adlarını getirir.

## Kurulum

Node.js 22 veya daha yeni bir sürüm kullan. Git isteğe bağlıdır. Paket bağımlılığı yoktur. İndirdiğin klasörde çalıştır.

```sh
node install.mjs
```

Kurucu yalnızca üç skill dosyasını [Codex kullanıcı dizinine](https://developers.openai.com/codex/skills/) (`~/.agents/skills/codex-brain`) kopyalar. Mevcut kurulumu korur. Güncellemek için önce eski skill klasörünü başka bir yere taşı. Skill listede görünmezse Codex’i yeniden başlat.

## İlk deneme

Proje klasöründe Codex’e yaz.

> $codex-brain Bu proje için hafıza oluştur. Giriş noktalarını ve test komutunu kaydet. Sonraki iş arama sayfasını hızlandırmak.

Yeni bir sohbette aynı klasörü aç.

> $codex-brain Eco modunda arama sayfası için kaldığımız yeri ve son değişiklikleri özetle.

Bir görev tamamlandığında şu komutu da kullanabilirsin.

> $codex-brain Biten işleri kaldır, test sonucunu ve bir sonraki adımı kaydet.

Özetleri Codex, skill etkin olduğu görevlerde oluşturur. Yardımcı betik arka planda çalışmaz, sohbet geçmişine erişmez ve oturum kapanışını izlemez. Önceki sohbetten yalnızca kaydedilen notlar taşınır.

## Bağlam bütçesi

| Mod | Yaklaşık token | En fazla UTF-8 bayt | Kullanım |
| --- | ---: | ---: | --- |
| eco | 400 | 1.200 | Hızlı devam |
| balanced | 1.000 | 3.000 | Varsayılan |
| deep | 2.500 | 7.500 | Birden çok modüle yayılan işler |

Sınır yalnızca `context` çıktısına uygulanır. Üç bayt bir token kabul edilir. Gerçek token sayısı metne ve modele göre değişir. Skill talimatları, diğer araçlar ve yanıtlar ayrıca bağlam kullanır. Sabit bir tasarruf oranı yoktur.

Son kayıt ve Git durumu önceliklidir. Anahtar sözcükler eşleşen notları yukarı taşır. Uzun son kayıt kısaltılabilir. `Skipped lines` görünürse daha belirgin sözcükler dene veya bütçeyi artır. `.codex-brain/config.json` içinde `mode`, `budgets` (mod başına 64–50000) ve `keepChanges` (1–500, varsayılan 12) düzenlenebilir.

## Komut satırı

Aşağıdaki PowerShell örneğini hedef proje kökünde çalıştır. macOS ve Linux için ilk satırı `brain="$HOME/.agents/skills/codex-brain/scripts/brain.mjs"` olarak değiştir.

```powershell
$brain = "$HOME/.agents/skills/codex-brain/scripts/brain.mjs"
node "$brain" init
node "$brain" add MEMORY "Test komutu npm test"
node "$brain" add MAP "src/search.ts — arama giriş noktası"
node "$brain" add DECISIONS "Çevrimdışı kullanım için yerel indeks"
node "$brain" add TASKS "Boş sorgu testi ekle"
node "$brain" context eco "arama"
node "$brain" remove TASKS "Boş sorgu testi ekle"
node "$brain" checkpoint "Boş sorgu testi geçti. Sırada performans ölçümü var."
node "$brain" clean
```

Her bölüm aynı isimli bir Markdown dosyasıdır. Her notu tek satırda tut. `remove` tam metni eşleştirir. `clean` aynı satırları tekilleştirir ve CHANGES geçmişini ayarlanan sayıya indirir. Bir kesinti sonrası kilit kalırsa çalışan başka bir yazıcı olmadığını doğrulayıp yalnızca `.codex-brain/.lock` dosyasını kaldır.

## Gizlilik ve sınırlar

- Notlar proje içindeki `.codex-brain/` klasöründe düz metindir. İçindeki `.gitignore` yeni dosyaları normal Git eklemelerinden korur. Önceden izlenen dosyaları veya zorla eklemeyi engellemez.
- Betik ağ çağrısı yapmaz. Codex’e getirilen notlar ve dosya adları model bağlamına girer. Gizli bilgi kaydetme. Başkasından gelen notları doğrula.
- Git varsa son kaydın commit’i ile güncel HEAD arasındaki yollar ve mevcut çalışma ağacındaki değişiklikler listelenir. Commit edilmemiş değişikliklerin önceki içerikleri saklanmaz. Git yoksa yalnızca notlar kullanılır.
- Skill’i kaldırmak için kurulan klasörü kaldır. Proje hafızaları ayrı kalır. Bir projeyi sıfırlamak için önce o projenin hafıza klasörünü yedekleyip proje dışına taşı.

## Test

Kaynak klasöründe `node --test tests/brain.test.mjs` çalıştır. Testler geçici klasörler kullanır ve Git gerektirir.
