import { NextRequest } from "next/server";

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const code = params.get("code");
  const iss = params.get("iss");

  const searchParams = new URLSearchParams({
    code: code ?? "",
    iss: iss ?? "",
  });

  const resp = await fetch(
    `${Bun.env.BACKEND_URL}/auth/login?${searchParams.toString()}`,
  );
  const data = await resp.json();

  return Response.json({ data });
}
