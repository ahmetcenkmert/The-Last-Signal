# The Last Signal Prototype (Kaboom)

Bu prototip Kaboom kullanir ve verilen `assets/` + `effects/` dosyalarini sahnede kullanir.

## Calistirma

1. Klasorde bir statik sunucu ac:

```powershell
python -m http.server 8080
```

2. Tarayicidan ac:

`http://localhost:8080`

Not: `game.js` Kaboom'u CDN'den (`unpkg`) yukledigi icin internet baglantisi gerekir.

## Kontroller

- Fare veya dokunma ile silah 360 derece doner.
- Oyuncu girdi vermediginde silah en yakin dusmana otomatik takip yapar.
- Silah otomatik ates eder.
- Dusmanlar ekranin tum kenarlarindan gelir.
- Dusman kuleye ulasirsa can azalir.
- Can bitince oyun biter, `Tekrar Baslat` ile yeniden baslar.

## APK Alma (Capacitor)

Proje Android APK icin Capacitor ile hazirlandi.

On kosullar:

- Java 11+ (onerilen Java 17)
- Android Studio + Android SDK

Komutlar:

```powershell
cmd /c npm run android:sync
cmd /c npm run android:open
```

Android Studio acildiktan sonra:

1. `Build > Build Bundle(s) / APK(s) > Build APK(s)` sec.
2. Cikan debug APK yolu:
`android/app/build/outputs/apk/debug/app-debug.apk`

Terminalden direkt debug APK derlemek icin:

```powershell
cmd /c npm run android:apk:debug
```


