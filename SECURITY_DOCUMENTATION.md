# 🛡️ Portfolio Admin Stealth & Biometric Security Documentation

Comprehensive documentation of the **Stealth 404 Cloaking**, **WebAuthn Biometric Passkeys**, and **Master Recovery PIN System** implemented for the Portfolio CMS.

---

## 📌 Executive Summary

The `/admin` route is protected by a **Zero-Trust Stealth Guard**. Public visitors see a standard **404 Page Not Found** decoy page. Only authorized administrators who trigger a secret access mechanism and complete **Hardware Biometric Verification (Fingerprint / Touch ID / Face ID)** or enter a **Master Recovery PIN** can reveal and access the Admin Panel.

---

## 🔄 Complete System Architecture & Security Flow

```mermaid
flowchart TD
    A[Visitor Accesses /admin Route] --> B{Is Session Authenticated?}
    B -- Yes --> C[Render Full Admin Dashboard CMS]
    B -- No --> D[Render Stealth 404 'Page Not Found' Decoy]
    
    D --> E{Secret Trigger Activated?}
    E -- No --> F[Visitor Sees Only Fake 404 Screen]
    E -- Yes: URL ?unlock=aditya / 3-Tap Badge / Ctrl+Shift+A --> G[Open Biometric Security Guard Modal]
    
    G --> H{Choose Unlock Method}
    
    H -- Option 1: Hardware Biometric --> I[Trigger WebAuthn API]
    I --> J{Fingerprint / Passkey Valid?}
    J -- Match --> K[Set Session Cookie & Unlock Admin Dashboard]
    J -- Cancel / Fail --> L[Show Error & Offer Master Recovery PIN]
    
    H -- Option 2: Master Recovery PIN --> M[Enter Custom 6-Digit PIN]
    M --> N{PIN Matches Local Custom PIN / Secret?}
    N -- Match --> K
    N -- Incorrect --> O[Access Denied]
    
    C --> P[Click 'Exit Admin']
    P --> Q[Clear Session & Return to Stealth 404 Mode]
```

---

## 🔑 Key Features & Technical Details

### 1. 🙈 Stealth 404 Cloaking (100% Secret Disguise)
* **Route**: `/admin`
* **Default View**: Renders standard Next.js 404 layout with a single innocent `"Return to Portfolio"` button.
* **Zero Button Leakage**: The visible `"Unlock Access"` button has been completely removed to prevent any suspicion from visitors or scanners.
* **Silent Click Counting**: Tap counting happens purely silently in memory—zero visual number badges or counter indicators are displayed on screen.

### 2. ⚡ Secret Unlock Triggers & Configurable Clicks Gesture
To activate the Biometric Verification Modal from the Public Homepage or 404 page:
1. **Public Homepage Logo Gesture (Default: 6 Rapid Clicks)**:
   - Rapidly click/tap the **Navbar Logo** 6 times consecutively on the public homepage (`/`).
   - Instantly redirects to `/admin?unlock=aditya` and opens your Fingerprint Scanner!
2. **Stealth 404 Badge Gesture**:
   - Rapidly click/tap the **404 Shield Badge** 6 times on the 404 screen (`/admin`).
3. **Secret Query Parameter**: Add `?unlock=aditya` or `?key=secret` to the URL (`/admin?unlock=aditya`).
4. **Global Keyboard Shortcut**: Press `Ctrl + Shift + A`.

---

### 3. ⚙️ Admin Control for Gesture Click Threshold
- **Location**: Admin Panel → **Personal Information** → **Security & Master Recovery PIN**.
- **Control**: **Secret Logo Rapid Clicks Threshold** (Default: `6` clicks, configurable from `3` to `20` clicks).
- Allows setting custom number of rapid clicks required to trigger the fingerprint prompt!

---

### 3. 👆 Hardware Biometric Authentication (WebAuthn Passkeys)
* Uses the W3C **WebAuthn API** (`navigator.credentials`).
* **Supported Devices**: Android Fingerprint Sensor, Apple iPhone Face ID / Touch ID, Mac Touch ID, Windows Hello Fingerprint / PIN.
* **1-Click Registration**: On first visit, tap **"Register Phone / Device Fingerprint"** to pair the device.
* **Cloud Passkey Sync**: Works natively with Google Password Manager (`ap9113783@gmail.com`) or Apple iCloud Keychain across all your personal devices.

---

### 4. 🔢 Custom Master Recovery PIN & Password Manager
* **Location**: Admin Panel → **Personal Information** → **Security & Master Recovery PIN**.
* **Purpose**: Backup authentication if fingerprint scanning is unavailable on a device.
* **Management**: Set your custom 6-Digit PIN or secret password with a built-in eye toggle to show/hide the PIN.
* **Storage**: Encrypted locally in browser `localStorage` under `admin_master_pin` with fallback to `ADMIN_PASSWORD`.

---

### 5. 🚪 Session Protection & Lock Control
* **Session Storage**: Sets `admin_authenticated = "true"` in `sessionStorage` upon successful verification.
* **Instant Lock**: Clicking **"Exit Admin"** in the sidebar immediately destroys the session token and locks the route back into Stealth 404 mode.

---

## 📋 Step-by-Step Operator Guide

### 🚀 How to Access Admin Panel as Owner:
1. Open your browser and navigate to `your-domain.com/admin`.
2. Notice the **404 Page Not Found** screen.
3. Perform one of the secret triggers:
   - Append `?unlock=aditya` to URL, OR
   - Tap the **404 Badge** 3 times, OR
   - Press `Ctrl + Shift + A`.
4. The **Biometric Security Guard Modal** will appear.
5. Tap **Scan Fingerprint / Passkey** (or use your **Master Recovery PIN**).
6. Admin Panel unlocks instantly!

### ⚙️ How to Change Your Master Recovery PIN:
1. Unlock and open Admin Panel (`/admin`).
2. Go to **Personal Information** section.
3. Find the purple **Security & Master Recovery PIN** card.
4. Enter your new 6-digit PIN (e.g. `987654`).
5. Click **Save Recovery PIN**.
6. Done! Future PIN fallbacks will require your new PIN.

---

## 🛠️ Codebase Component Reference

| File Path | Description |
| :--- | :--- |
| [`src/lib/webauthn.ts`](file:///c:/Users/Dell/Desktop/portfolio/src/lib/webauthn.ts) | WebAuthn API wrappers for Passkey registration & assertion. |
| [`src/components/admin/stealth-404.tsx`](file:///c:/Users/Dell/Desktop/portfolio/src/components/admin/stealth-404.tsx) | Fake 404 Not Found decoy component & secret trigger listeners. |
| [`src/components/admin/biometric-modal.tsx`](file:///c:/Users/Dell/Desktop/portfolio/src/components/admin/biometric-modal.tsx) | Glassmorphism biometric scanner & PIN fallback modal. |
| [`src/app/admin/page.tsx`](file:///c:/Users/Dell/Desktop/portfolio/src/app/admin/page.tsx) | Route controller switching between 404 cloak and Admin Dashboard. |
| [`src/components/admin/panels/admin-personal.tsx`](file:///c:/Users/Dell/Desktop/portfolio/src/components/admin/panels/admin-personal.tsx) | Contains the Master Recovery PIN management interface. |
