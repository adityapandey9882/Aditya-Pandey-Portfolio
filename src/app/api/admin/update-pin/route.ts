import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";

export async function POST(req: Request) {
  try {
    const { pin } = await req.json();

    if (typeof pin !== "string") {
      return NextResponse.json({ success: false, error: "Invalid PIN format" }, { status: 400 });
    }

    const newPin = pin.trim();

    // Path to .env file in project root
    const envPath = path.join(process.cwd(), ".env");

    if (fs.existsSync(envPath)) {
      let envContent = fs.readFileSync(envPath, "utf-8");

      // Update or add NEXT_PUBLIC_ADMIN_PASSWORD
      if (envContent.includes("NEXT_PUBLIC_ADMIN_PASSWORD=")) {
        envContent = envContent.replace(
          /NEXT_PUBLIC_ADMIN_PASSWORD=.*/g,
          `NEXT_PUBLIC_ADMIN_PASSWORD=${newPin}`
        );
      } else {
        envContent += `\nNEXT_PUBLIC_ADMIN_PASSWORD=${newPin}`;
      }

      // Update or add NEXT_PUBLIC_ADMIN_MASTER_PIN
      if (envContent.includes("NEXT_PUBLIC_ADMIN_MASTER_PIN=")) {
        envContent = envContent.replace(
          /NEXT_PUBLIC_ADMIN_MASTER_PIN=.*/g,
          `NEXT_PUBLIC_ADMIN_MASTER_PIN=${newPin}`
        );
      } else {
        envContent += `\nNEXT_PUBLIC_ADMIN_MASTER_PIN=${newPin}`;
      }

      fs.writeFileSync(envPath, envContent, "utf-8");
    }

    return NextResponse.json({
      success: true,
      message: "Master Security PIN updated in .env and server settings!",
      pin: newPin,
    });
  } catch (error) {
    console.error("Error updating .env PIN:", error);
    return NextResponse.json({ success: false, error: "Failed to update .env PIN" }, { status: 500 });
  }
}
