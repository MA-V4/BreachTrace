import { NextResponse } from "next/server";
import { checkPasswordLive } from "@/lib/passwordChecker";

export async function POST(req: Request) {
  try {
    const { password } = await req.json();

    if (!password || typeof password !== "string") {
      return NextResponse.json(
        { success: false, error: "Password is required." },
        { status: 400 }
      );
    }

    const result = await checkPasswordLive(password);

    return NextResponse.json({
      success: true,
      ...result,
    });
  } catch (error) {
    console.error("Password check error:", error);

    return NextResponse.json(
      { success: false, error: "Password check failed." },
      { status: 500 }
    );
  }
}