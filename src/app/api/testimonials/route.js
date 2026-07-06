import { NextResponse } from "next/server";
import { testimonialService } from "@/services/testimonial.service";
import { getSiteId } from "@/lib/siteGuard";
import { handleApiError, apiSuccess } from "@/core/errors";
import prisma from "@/lib/prisma";

export async function GET(req) {
  try {
    const siteId = getSiteId(req);
    const testimonials = await testimonialService.getTestimonials(siteId, { showHide: true });
    return NextResponse.json(apiSuccess({ testimonials }));
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req) {
  try {
    const siteId = getSiteId(req);
    const body = await req.json();
    const { clientName, rating, content, role, company } = body;

    if (!clientName || !content) {
      return NextResponse.json({ error: "Name and Review Content are required" }, { status: 400 });
    }

    let nameWithRole = clientName.trim();
    if (role?.trim() || company?.trim()) {
      const parts = [role?.trim(), company?.trim()].filter(Boolean);
      nameWithRole += ` (${parts.join(", ")})`;
    }

    const testimonial = await prisma.testimonial.create({
      data: {
        siteId,
        clientName: nameWithRole,
        rating: Number(rating) || 5,
        content: content.trim(),
        showHide: true, // Show instantly on frontend
        sortOrder: 9999,
      }
    });

    // Alert the admin dashboard
    await prisma.notificationAlert.create({
      data: {
        siteId,
        type: "NEW_TESTIMONIAL",
        title: "New Testimonial Submitted",
        message: `A client submitted a new review: "${clientName.trim()} (${rating} stars)"`,
        isRead: false,
      }
    });

    return NextResponse.json(apiSuccess({ testimonial }));
  } catch (err) {
    return handleApiError(err);
  }
}
