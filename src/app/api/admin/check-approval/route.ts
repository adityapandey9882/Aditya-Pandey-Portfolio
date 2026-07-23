import { NextResponse } from "next/server";
import { getApprovalRequest } from "@/lib/admin-auth-store";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");

  if (!id) {
    return NextResponse.json({ success: false, error: "Missing request ID" }, { status: 400 });
  }

  const approvalReq = getApprovalRequest(id);

  if (!approvalReq) {
    return NextResponse.json({ success: false, status: "NOT_FOUND" }, { status: 404 });
  }

  return NextResponse.json({
    success: true,
    status: approvalReq.status,
    requestId: approvalReq.id,
  });
}
