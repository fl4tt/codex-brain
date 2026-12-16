# Codex Brain

[English](../README.md) · **Türkçe** · [简体中文](README.zh-CN.md)

Codex Brain, yeni bir sohbette projeye kaldığın yerden devam etmeni sağlar. Kararları, açık işleri ve önemli dosya yollarını yerel Markdown dosyalarında tutar. Görevle ilgili notları, son kaydı ve Git değişikliklerini seçtiğin bütçeye göre getirir.

![Bir arama görevinin kaydedilip geri çağrılması](demo.gif)

## Kurulum

Node.js 22 veya üstü gerekir. Git kullanıyorsan Bash, Zsh veya PowerShell 7'de çalıştır.

```sh
git clone --depth 1 https://github.com/fl4tt/codex-brain.git && node codex-brain/install.mjs
```

Git kullanmıyorsan [ZIP dosyasını indir](https://github.com/fl4tt/codex-brain/releases/latest/download/codex-brain.zip). Arşivi açıp `install.mjs` dosyasının bulunduğu klasörde `node install.mjs` çalıştır. Kurucu mevcut kurulumu korur. Güncellemek için önce `~/.agents/skills/codex-brain` klasörünü başka yere taşı. Gerekirse Codex'i yeniden başlat.

## İki sohbette dene

Proje klasöründe Codex'e yaz.

> $codex-brain Projenin giriş noktalarını ve test komutunu kaydet. Sıradaki iş arama sayfasını hızlandırmak.

Aynı klasörde yeni sohbet aç.

> $codex-brain Eco modunda arama sayfasında kaldığımız yeri ve son değişiklikleri özetle.

İş bitince kaydı güncelle.

> $codex-brain Biten işleri kaldır, test sonucunu ve sonraki adımı kaydet.

## Bütçe ve ölçüm

201 yapay notta `search filters` sorgusunu denedik. Tüm notlar `o200k_base` ile 2.438 token tuttu. Her mod son kaydı ve hedef dosyayı buldu.

| Mod | Bayt sınırı | Ölçülen token | Atlanan satır |
| --- | ---: | ---: | ---: |
| Eco | 1.200 | 272 | 185 |
| Balanced (varsayılan) | 3.000 | 661 | 159 |
| Deep | 7.500 | 1.629 | 89 |

Bu ölçüm yalnızca örnek sorgunun çıktısını kapsar. Toplam sohbet maliyeti ve yanıt kalitesi ölçülmedi. Bütçeler token başına üç bayt varsayar. `.codex-brain/config.json` içindeki `mode`, `budgets` ve `keepChanges` alanlarını düzenleyebilirsin.

## Gizlilik

Yalnızca kaydedilen notlar taşınır. Betik sohbet geçmişini okumaz ve arka planda çalışmaz. Notlar `.codex-brain/` içinde düz metindir. Betik ağ isteği yapmaz ancak getirilen notlar ve dosya adları model bağlamına girer. Gizli bilgi kaydetme. Git kullanıyorsan önceden izlenen veya zorla eklenen dosyaların paylaşılabileceğini unutma.

[Komut satırı](../README.md#command-line) · [Ölçümü tekrarla](../README.md#benchmark) · [MIT lisansı](../LICENSE)
