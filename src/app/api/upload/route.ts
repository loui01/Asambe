import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { uploadImage } from "@/lib/storage";

export async function POST(request: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const formData = await request.formData();
  const file = formData.get("file") as File | null;
  const category = String(formData.get("category") || "").trim();

  if (!file || !category) {
    return NextResponse.json(
      { error: "Missing file or category" },
      { status: 400 },
    );
  }

  const maxSizeBytes = 5 * 1024 * 1024;
  if (!file.type.startsWith("image/") || file.size > maxSizeBytes) {
    return NextResponse.json(
      { error: "Invalid file type or size" },
      { status: 400 },
    );
  }

  const keyPrefix = `users/${user.id}/${category}`;
  const url = await uploadImage({ file, keyPrefix });

  return NextResponse.json({ url }, { status: 200 });
}


