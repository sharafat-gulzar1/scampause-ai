import { NextResponse } from "next/server";
import { analyzeMessage } from "@/lib/scamAnalyzer";

const ALLOWED_CHANNELS = new Set(["SMS", "WhatsApp", "Email"]);
const MAX_MESSAGE_LENGTH = 4000;

export async function POST(request) {
  try {
    const body = await request.json().catch(() => null);
    const rawMessage = typeof body?.message === "string" ? body.message.trim() : "";
    const channel = ALLOWED_CHANNELS.has(body?.channel) ? body.channel : "SMS";

    if (!rawMessage) {
      return NextResponse.json(
        { error: "Please paste a message to check first." },
        { status: 400 }
      );
    }

    if (rawMessage.length > MAX_MESSAGE_LENGTH) {
      return NextResponse.json(
        {
          error: `Message is too long. Please keep it under ${MAX_MESSAGE_LENGTH} characters.`,
        },
        { status: 400 }
      );
    }

    const result = await analyzeMessage(rawMessage, channel);
    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    console.error("Unexpected error in /api/analyze:", error);
    return NextResponse.json(
      { error: "Something went wrong while checking that message. Please try again." },
      { status: 500 }
    );
  }
}

