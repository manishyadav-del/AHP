import { NextResponse } from "next/server";
import { faqService } from "@/services/faq.service";
import { getSiteId } from "@/lib/siteGuard";
import { handleApiError, apiSuccess } from "@/core/errors";
import prisma from "@/lib/prisma";

export async function GET(req) {
  try {
    const siteId = getSiteId(req);
    const { searchParams } = new URL(req.url);
    const page = searchParams.get("page") || undefined;

    const faqs = await faqService.getFaqs(siteId, {
      pageSlug: page,
      showHide: true,
      includePage: true,
    });
    return NextResponse.json(apiSuccess({ faqs }));
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req) {
  try {
    const siteId = getSiteId(req);
    const body = await req.json();
    const { question } = body;

    if (!question || !question.trim()) {
      return NextResponse.json({ error: "Question is required" }, { status: 400 });
    }

    const faq = await prisma.faq.create({
      data: {
        siteId,
        question: question.trim(),
        answer: "Pending administrator answer...",
        showHide: true, // Show instantly on frontend
        sortOrder: 9999,
      }
    });

    // Alert the admin dashboard
    await prisma.notificationAlert.create({
      data: {
        siteId,
        type: "NEW_FAQ_QUESTION",
        title: "New FAQ Question Submitted",
        message: `A visitor submitted a new question: "${question.trim()}"`,
        isRead: false,
      }
    });

    return NextResponse.json(apiSuccess({ faq }));
  } catch (err) {
    return handleApiError(err);
  }
}
