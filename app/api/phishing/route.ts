import { NextResponse } from "next/server";
import { checkPhishingUrl } from "@/lib/phishingEngine";

function extractUrl(input: string): string | null {
  const match = input.match(/https?:\/\/[^\s]+/i);
  return match ? match[0] : null;
}

export async function POST(req: Request) {
  try {
    const body = await req.json();

    const input = body.url || body.message || body.text || "";

    if (!input || typeof input !== "string") {
      return NextResponse.json(
        { success: false, error: "URL or message is required." },
        { status: 400 }
      );
    }

    const extractedUrl = extractUrl(input);

    if (!extractedUrl) {
      return NextResponse.json(
        {
          success: false,
          error: "No URL was found in the submitted message.",
        },
        { status: 400 }
      );
    }

    const result = await checkPhishingUrl(extractedUrl);

    return NextResponse.json({
      success: true,
      submittedText: input,
      extractedUrl,
      ...result,
    });
  } catch (error) {
    console.error("Phishing check error:", error);

    return NextResponse.json(
      { success: false, error: "Phishing check failed." },
      { status: 500 }
    );
  }
}