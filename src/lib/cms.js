/**
 * src/lib/cms.js
 *
 * CMS data access layer — server-side only.
 * Previously used an external CMSClient SDK. Now that the backend is
 * embedded in the same Next.js app, this module reads directly from
 * the Prisma database.
 */

import prisma from "@/lib/prisma";

const SITE_ID = process.env.SITE_ID || process.env.NEXT_PUBLIC_SITE_ID || "ahealthplace";
const FETCH_TIMEOUT = 15_000;

class CMSDirectClient {
  constructor(opts = {}) {
    this.siteId = opts.siteId || SITE_ID;
  }

  /**
   * Get global settings for the site (header, footer, websiteSettings, etc.)
   */
  async getGlobalSettings() {
    try {
      const settings = await prisma.globalSettings.findUnique({
        where: { siteId: this.siteId },
      });
      return { settings: settings || {} };
    } catch (err) {
      console.error("[cms] getGlobalSettings error:", err);
      return { settings: {} };
    }
  }

  /**
   * Get published posts with optional filtering
   */
  async getPosts(options = {}) {
    try {
      const { page = 1, limit = 10, search } = options;
      const skip = (Number(page) - 1) * Number(limit);

      const where = {
        siteId: this.siteId,
        status: "PUBLISHED",
        deletedAt: null,
        ...(search ? { title: { contains: search } } : {}),
      };

      const [posts, total] = await Promise.all([
        prisma.post.findMany({
          where,
          orderBy: { publishedAt: "desc" },
          skip,
          take: Number(limit),
          include: {
            featuredImage: true,
            categories: true,
            author: { select: { name: true, email: true } },
          },
        }),
        prisma.post.count({ where }),
      ]);

      return { posts, total, page: Number(page), limit: Number(limit) };
    } catch (err) {
      console.error("[cms] getPosts error:", err);
      return { posts: [], total: 0 };
    }
  }

  /**
   * Get a single published post by slug
   */
  async getPostBySlug(slug) {
    try {
      return await prisma.post.findFirst({
        where: { siteId: this.siteId, slug, deletedAt: null },
        include: {
          featuredImage: true,
          categories: true,
          author: { select: { name: true, email: true } },
        },
      });
    } catch (err) {
      console.error("[cms] getPostBySlug error:", err);
      return null;
    }
  }

  /**
   * Get navigation items for a given location (header/footer)
   */
  async getNavigation(location = "header") {
    try {
      const settings = await prisma.globalSettings.findUnique({
        where: { siteId: this.siteId },
        select: { navigation: true },
      });
      const nav = settings?.navigation || {};
      return nav[location] || [];
    } catch (err) {
      console.error("[cms] getNavigation error:", err);
      return [];
    }
  }

  /**
   * Get all services
   */
  async getServices(opts = {}) {
    try {
      return await prisma.service.findMany({
        where: { siteId: this.siteId, status: "ACTIVE", deletedAt: null },
        orderBy: { sortOrder: "asc" },
        ...(opts.limit ? { take: Number(opts.limit) } : {}),
      });
    } catch (err) {
      console.error("[cms] getServices error:", err);
      return [];
    }
  }

  /**
   * Get all testimonials
   */
  async getTestimonials() {
    try {
      return await prisma.testimonial.findMany({
        where: { siteId: this.siteId, showHide: true, deletedAt: null },
        orderBy: { sortOrder: "asc" },
      });
    } catch (err) {
      console.error("[cms] getTestimonials error:", err);
      return [];
    }
  }

  /**
   * Get FAQs
   */
  async getFaqs() {
    try {
      return await prisma.faq.findMany({
        where: { siteId: this.siteId, showHide: true, deletedAt: null },
        orderBy: { sortOrder: "asc" },
      });
    } catch (err) {
      console.error("[cms] getFaqs error:", err);
      return [];
    }
  }
}

// Singleton instance — safe to use in server components and API routes
export const cms = new CMSDirectClient({ siteId: SITE_ID });

export default cms;
