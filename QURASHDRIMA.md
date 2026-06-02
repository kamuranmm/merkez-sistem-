# 🏥 Mərkəz Sistemi — GitHub + Firebase Quraşdırma

## 📋 ÜMUMI BAXIŞ

Bu sistem 3 hissədən ibarətdir:
- **index.html** — interfeys (sayt)
- **js/config.js** — Firebase bağlantısı
- **js/app.js** — bütün məntiqlər

---

## 🔥 ADDIM 1 — Firebase Quraşdırma

### 1.1 Layihə yaradın
1. [console.firebase.google.com](https://console.firebase.google.com) açın
2. **"Add project"** → ad verin (məs: `merkez-sistem`) → Create
3. Google Analytics: istəyə görə (əlavə edə bilərsiniz)

### 1.2 Firestore Database yaradın
1. Sol menyudan **Firestore Database** → **Create database**
2. **"Start in test mode"** seçin (hələlik)
3. Yer: `europe-west3 (Frankfurt)` — Azərbaycana ən yaxın

### 1.3 Firebase konfiqurasiyanı əldə edin
1. Sol yuxarıdakı ⚙️ → **Project settings**
2. Aşağı sürüşdürün → **"Your apps"** → **`</>`** (Web) ikonuna basın
3. App nickname: `merkez-web` → **Register app**
4. Göstərilən `firebaseConfig` obyektini **kopyalayın**

### 1.4 config.js faylını yeniləyin
`js/config.js` faylını açın, `firebaseConfig`-i öz məlumatlarınızla əvəzləyin:

```javascript
const firebaseConfig = {
  apiKey: "AIzaSy...",           // sizin key
  authDomain: "merkez-xxx.firebaseapp.com",
  projectId: "merkez-xxx",
  storageBucket: "merkez-xxx.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123...:web:abc..."
};
```

### 1.5 Filialları yazın
Eyni faylda (`js/config.js`):
```javascript
const FILIALLAR = ["Bakı Mərkəzi", "Sumqayıt Filialı"];
```

---

## 🐙 ADDIM 2 — GitHub Pages ilə Yayımlamaq

### 2.1 GitHub hesabı
[github.com](https://github.com)-da hesabınız yoxdursa yaradın (pulsuzdur).

### 2.2 Repository yaradın
1. Yeni repository: **"New"** → ad: `merkez-sistem` → **Public** → Create
2. Faylları yükləyin:

**Variant A — Drag & Drop (ən asan):**
- Repository-nin əsas səhifəsindəki "uploading an existing file" linkini basın
- Bütün faylları və qovluqları sürükləyin:
  ```
  index.html
  css/style.css
  js/config.js
  js/app.js
  ```
- **"Commit changes"** basın

**Variant B — GitHub Desktop:**
- [desktop.github.com](https://desktop.github.com) yükləyin
- Repository-ni klonlayın, faylları yapışdırın, commit + push edin

### 2.3 GitHub Pages aktiv edin
1. Repository → **Settings** → **Pages**
2. Source: **"Deploy from a branch"**
3. Branch: **main** → **/ (root)** → **Save**
4. Bir neçə dəqiqə sonra linkiniz hazır olur:
   ```
   https://SIZIN-USERNAME.github.io/merkez-sistem/
   ```

---

## ✅ YOXLAMA

Sistem işlədiyini yoxlamaq üçün:

1. Linkinizdən saytı açın
2. **Həkimlər** → `+ Yeni Həkim` → məlumat daxil edin → Saxla
3. **Pasiyentlər** → `+ Yeni Pasiyent` → məlumat daxil edin
4. **Seanslar** → `+ Yeni Seans` → həkimi yazın (avtomatik gəlir) → Saxla
5. **Dashboard**-da statistikalar görünməlidir

Firebase Console-da **Firestore Database** → **Data** bölməsindən bütün məlumatları real vaxtda görə bilərsiniz.

---

## 📱 MÜTƏXƏSSİS ANALİZİ funksiyası

Sol menyudan **"Mütəxəssis Analizi"**:
1. Həkim adını yazın → açılır siyahıdan seçin
2. Başlanğıc və son tarixi seçin
3. **"Göstər"** basın

Nəticə:
- Həmin mütəxəssisin neçə uşaqla işlədiyi
- Ümumi seans sayı
- Hər pasiyentin ilk/son seans tarixi
- Həkim payı (₼)

---

## 🔒 GƏLƏCƏKDƏ — Şifrəli Giriş

İstəsəniz Firebase Authentication əlavə edərək:
- Hər filial üçün ayrı şifrə
- İstifadəçi idarəetməsi
- Yalnız öz filialın məlumatlarını görmək

Bu barədə bildirin, əlavə edək.

---

## 🌐 FİLİALLAR

Yeni filial əlavə etmək üçün sadəcə `js/config.js`-də:
```javascript
const FILIALLAR = ["Bakı Mərkəzi", "Sumqayıt", "Gəncə"];
```
Faylı yadda saxlayıb GitHub-a yükləyin — sistem avtomatik yenilənir.
