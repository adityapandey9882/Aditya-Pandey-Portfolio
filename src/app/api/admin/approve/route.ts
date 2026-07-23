import { NextResponse } from "next/server";
import { setApprovalStatus, getApprovalRequest } from "@/lib/admin-auth-store";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { id, action } = body;

    if (!id) {
      return NextResponse.json({ success: false, error: "Missing request ID" }, { status: 400 });
    }

    const approvalReq = getApprovalRequest(id);
    if (!approvalReq) {
      return NextResponse.json({ success: false, error: "Invalid or expired request" }, { status: 404 });
    }

    if (approvalReq.status !== "PENDING") {
      return NextResponse.json({
        success: false,
        error: `Request is already ${approvalReq.status.toLowerCase()}`,
        status: approvalReq.status,
      });
    }

    const isApproved = action === "approve";
    const updated = setApprovalStatus(id, isApproved);

    if (updated) {
      return NextResponse.json({
        success: true,
        status: isApproved ? "APPROVED" : "REJECTED",
        message: isApproved ? "Admin access granted!" : "Admin access denied.",
      });
    }

    return NextResponse.json({ success: false, error: "Failed to update status" }, { status: 500 });
  } catch (error) {
    console.error("Error approving request:", error);
    return NextResponse.json({ success: false, error: "Internal error" }, { status: 500 });
  }
}
