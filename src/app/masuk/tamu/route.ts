import { NextResponse, type NextRequest } from "next/server";
import { sanitizeNextPath } from "@/lib/format";

export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const safeNext = sanitizeNextPath(searchParams.get("next")) ?? "/booking";

  const response = NextResponse.redirect(`${origin}${safeNext}`);
  response.cookies.set("tamu", "1", {
    httpOnly: true,
    sameSite: "lax",
    maxAge: 60 * 60 * 2,
    path: "/",
  });

  return response;
}
