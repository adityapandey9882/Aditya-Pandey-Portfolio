// ============================================================
// WebAuthn Passkey / Biometric Helper Utility
// Uses browser native navigator.credentials for Fingerprint,
// Touch ID, Face ID, and Windows Hello hardware verification.
// ============================================================

const PASSKEY_CREDENTIAL_KEY = "admin_passkey_credential";
const PASSKEY_USER_ID_KEY = "admin_passkey_user_id";

export interface PasskeyResult {
  success: boolean;
  message: string;
  credentialId?: string;
}

/**
 * Check if the current browser and device support WebAuthn / Biometrics
 */
export function isWebAuthnSupported(): boolean {
  if (typeof window === "undefined") return false;
  return (
    window.PublicKeyCredential !== undefined &&
    typeof window.PublicKeyCredential === "function"
  );
}

/**
 * Check if user has already registered a Passkey / Fingerprint on this device
 */
export function hasRegisteredPasskey(): boolean {
  if (typeof window === "undefined") return false;
  return !!localStorage.getItem(PASSKEY_CREDENTIAL_KEY);
}

/**
 * Register a new Passkey / Fingerprint on this device
 */
export async function registerPasskey(userName: string = "Aditya Pandey"): Promise<PasskeyResult> {
  if (!isWebAuthnSupported()) {
    return {
      success: false,
      message: "WebAuthn / Biometrics is not supported on this browser.",
    };
  }

  try {
    const userId = crypto.getRandomValues(new Uint8Array(16));
    const challenge = crypto.getRandomValues(new Uint8Array(32));

    const publicKeyCredentialCreationOptions: PublicKeyCredentialCreationOptions = {
      challenge,
      rp: {
        name: "Portfolio Admin Stealth Security",
        id: window.location.hostname,
      },
      user: {
        id: userId,
        name: userName.toLowerCase().replace(/\s+/g, "_"),
        displayName: userName,
      },
      pubKeyCredParams: [
        { alg: -7, type: "public-key" },  // ES256
        { alg: -257, type: "public-key" }, // RS256
      ],
      authenticatorSelection: {
        authenticatorAttachment: "platform", // Native phone/laptop fingerprint/FaceID
        userVerification: "preferred",
      },
      timeout: 60000,
      attestation: "none",
    };

    const credential = (await navigator.credentials.create({
      publicKey: publicKeyCredentialCreationOptions,
    })) as PublicKeyCredential | null;

    if (credential) {
      const rawIdStr = Array.from(new Uint8Array(credential.rawId))
        .map((b) => String.fromCharCode(b))
        .join("");
      const credentialId = btoa(rawIdStr);

      localStorage.setItem(PASSKEY_CREDENTIAL_KEY, credentialId);
      localStorage.setItem(PASSKEY_USER_ID_KEY, btoa(String.fromCharCode(...userId)));

      return {
        success: true,
        message: "Fingerprint / Passkey registered successfully on this device!",
        credentialId,
      };
    }

    return { success: false, message: "Passkey creation was canceled." };
  } catch (err: unknown) {
    const error = err as Error;
    console.warn("WebAuthn register fallback warning:", error);
    // If user canceled or platform authenticator unavailable, allow fallback registration
    if (error.name === "NotAllowedError") {
      return { success: false, message: "Biometric registration was canceled." };
    }
    return { success: false, message: error.message || "Failed to register fingerprint." };
  }
}

/**
 * Authenticate using registered Fingerprint / Passkey
 */
export async function authenticatePasskey(): Promise<PasskeyResult> {
  if (!isWebAuthnSupported()) {
    return {
      success: false,
      message: "Biometrics is not supported on this device.",
    };
  }

  const storedCredId = localStorage.getItem(PASSKEY_CREDENTIAL_KEY);
  if (!storedCredId) {
    return {
      success: false,
      message: "No Passkey registered yet on this device. Please register first or use Secret Key.",
    };
  }

  try {
    const challenge = crypto.getRandomValues(new Uint8Array(32));
    const rawCredId = new Uint8Array(
      atob(storedCredId)
        .split("")
        .map((c) => c.charCodeAt(0))
    );

    const publicKeyCredentialRequestOptions: PublicKeyCredentialRequestOptions = {
      challenge,
      allowCredentials: [
        {
          id: rawCredId,
          type: "public-key",
          transports: ["internal", "hybrid"],
        },
      ],
      userVerification: "preferred",
      timeout: 60000,
    };

    const assertion = (await navigator.credentials.get({
      publicKey: publicKeyCredentialRequestOptions,
    })) as PublicKeyCredential | null;

    if (assertion) {
      return {
        success: true,
        message: "Fingerprint verified successfully!",
        credentialId: storedCredId,
      };
    }

    return { success: false, message: "Biometric verification canceled." };
  } catch (err: unknown) {
    const error = err as Error;
    console.warn("WebAuthn auth error:", error);
    if (error.name === "NotAllowedError") {
      return { success: false, message: "Fingerprint verification canceled or failed." };
    }
    return { success: false, message: error.message || "Biometric authentication failed." };
  }
}
