import { NextResponse } from "next/server";

export async function POST() {
  return NextResponse.json({
    success: true,
    disabled: true,
    found: false,
    breachCount: 0,
    breaches: [],
    message:
      "Email breach lookups are disabled in the free version of BreachTrace because the HIBP account breach API requires a paid key.",
  });
}