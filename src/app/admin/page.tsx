"use client";

import { useEffect, useState } from "react";
import AdminDashboard from "@/components/admin/admin-dashboard";
import Stealth404 from "@/components/admin/stealth-404";
import BiometricModal from "@/components/admin/biometric-modal";

export default function AdminPage() {
  const [authenticated, setAuthenticated] = useState(false);
  const [showBiometricModal, setShowBiometricModal] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    // Check if session is already authenticated on this device
    const isAuth = sessionStorage.getItem("admin_authenticated") === "true";
    if (isAuth) {
      setAuthenticated(true);
    }
    setIsLoaded(true);
  }, []);

  const handleAuthSuccess = () => {
    sessionStorage.setItem("admin_authenticated", "true");
    setAuthenticated(true);
    setShowBiometricModal(false);
  };

  const handleLock = () => {
    sessionStorage.removeItem("admin_authenticated");
    setAuthenticated(false);
    setShowBiometricModal(false);
  };

  if (!isLoaded) return <div className="min-h-screen bg-[#090d16]" />;

  // When authenticated, display full Admin Dashboard CMS
  if (authenticated) {
    return <AdminDashboard onLock={handleLock} />;
  }

  // Default: Render Stealth 404 Cloak Page (Public view sees 404 Not Found)
  return (
    <>
      <Stealth404 onUnlockTrigger={() => setShowBiometricModal(true)} />

      {/* Biometric Passkey & Fingerprint Modal */}
      {showBiometricModal && (
        <BiometricModal
          onSuccess={handleAuthSuccess}
          onClose={() => setShowBiometricModal(false)}
        />
      )}
    </>
  );
}
