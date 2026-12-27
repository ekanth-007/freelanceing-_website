import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { AnalyticsEvent } from "../models/AnalyticsAndAudit.js";
import { BlogPost } from "../models/Blog.js";
import { Expense, Invoice, Payment } from "../models/Finance.js";
import { Inquiry } from "../models/Inquiry.js";
import { Lead } from "../models/Lead.js";
import { Project } from "../models/Project.js";
import { sendSuccess } from "../utils/apiResponse.js";
import { asyncHandler } from "../utils/validators.js";

const router = Router();
router.use(requireAuth);

async function aggregateCurrencySum(Model, match = {}) {
  const rows = await Model.aggregate([
    ...(Object.keys(match).length ? [{ $match: match }] : []),
    {
      $group: {
        _id: { $cond: [{ $eq: ["$currency", "USD"] }, "USD", "INR"] },
        total: { $sum: { $ifNull: ["$amount", 0] } },
      },
    },
  ]);
  const out = { INR: 0, USD: 0 };
  for (const row of rows) out[row._id] = Number(row.total || 0);
  return out;
}

async function aggregatePendingInvoicesByCurrency() {
  const rows = await Invoice.aggregate([
    { $match: { status: { $in: ["SENT", "PARTIALLY_PAID", "OVERDUE"] } } },
    {
      $group: {
        _id: { $cond: [{ $eq: ["$currency", "USD"] }, "USD", "INR"] },
        total: {
          $sum: {
            $max: [
              0,
              {
                $subtract: [
                  { $ifNull: ["$totalAmount", 0] },
                  { $ifNull: ["$paidAmount", 0] },
                ],
              },
            ],
          },
        },
      },
    },
  ]);
  const out = { INR: 0, USD: 0 };
  for (const row of rows) out[row._id] = Number(row.total || 0);
  return out;
}

function kpi(current, previous = 0) {
  const diff = current - previous;
  const changePercentage =
    previous === 0 ? (current > 0 ? 100 : 0) : Number(((diff / previous) * 100).toFixed(1));
  const direction = diff > 0 ? "UP" : diff < 0 ? "DOWN" : "FLAT";
  return { currentValue: current, previousValue: previous, changePercentage, direction };
}

router.get(
  "/overview",
  asyncHandler(async (_req, res) => {
    const [
      totalVisitors,
      uniqueVisitorsArr,
      revenueByCurrency,
      expensesByCurrency,
      totalInquiries,
      totalLeads,
      activeProjects,
      paidInvoices,
      blogViewAgg,
    ] = await Promise.all([
      AnalyticsEvent.countDocuments(),
      AnalyticsEvent.distinct("visitorHash"),
      aggregateCurrencySum(Payment),
      aggregateCurrencySum(Expense),
      Inquiry.countDocuments(),
      Lead.countDocuments(),
      Project.countDocuments({ status: "ACTIVE" }),
      Invoice.countDocuments({ status: "PAID" }),
      BlogPost.aggregate([{ $group: { _id: null, total: { $sum: { $ifNull: ["$views", 0] } } } }]),
    ]);
    const totalRevenue = revenueByCurrency.INR;
    const totalExpenses = expensesByCurrency.INR;
    const blogViews = Number(blogViewAgg[0]?.total || 0);
    return sendSuccess(res, {
      totalVisitors: kpi(totalVisitors),
      uniqueVisitors: kpi(uniqueVisitorsArr.length),
      totalRevenue: kpi(totalRevenue),
      totalExpenses: kpi(totalExpenses),
      netProfit: kpi(totalRevenue - totalExpenses),
      byCurrency: {
        INR: {
          revenue: revenueByCurrency.INR,
          expenses: expensesByCurrency.INR,
          netProfit: revenueByCurrency.INR - expensesByCurrency.INR,
        },
        USD: {
          revenue: revenueByCurrency.USD,
          expenses: expensesByCurrency.USD,
          netProfit: revenueByCurrency.USD - expensesByCurrency.USD,
        },
      },
      totalInquiries: kpi(totalInquiries),
      totalLeads: kpi(totalLeads),
      activeProjects: kpi(activeProjects),
      paidInvoices: kpi(paidInvoices),
      blogViews: kpi(blogViews),
    });
  }),
);

router.get(
  "/website",
  asyncHandler(async (_req, res) => {
    const events = await AnalyticsEvent.find()
      .select({ path: 1, pageTitle: 1, source: 1, deviceType: 1, visitorHash: 1 })
      .sort({ createdAt: -1 })
      .limit(5000)
      .lean();
    const uniqueSet = new Set(events.map((e) => e.visitorHash));
    const pageMap = new Map();
    const sourceMap = new Map();
    const deviceMap = new Map();

    for (const ev of events) {
      const p = pageMap.get(ev.path) || {
        path: ev.path,
        pageTitle: ev.pageTitle || ev.path,
        views: 0,
        visitors: new Set(),
      };
      p.views += 1;
      p.visitors.add(ev.visitorHash);
      pageMap.set(ev.path, p);

      sourceMap.set(ev.source, (sourceMap.get(ev.source) || 0) + 1);
      deviceMap.set(ev.deviceType, (deviceMap.get(ev.deviceType) || 0) + 1);
    }

    const total = events.length || 1;
    return sendSuccess(res, {
      totalVisitors: events.length,
      uniqueVisitors: uniqueSet.size,
      trafficTrend: [],
      trafficSources: Array.from(sourceMap.entries()).map(([source, count]) => ({
        source,
        count,
        percentage: Number(((count / total) * 100).toFixed(1)),
      })),
      mostVisitedPages: Array.from(pageMap.values())
        .sort((a, b) => b.views - a.views)
        .slice(0, 10)
        .map((p) => ({
          path: p.path,
          pageTitle: p.pageTitle,
          views: p.views,
          uniqueVisitors: p.visitors.size,
        })),
      deviceBreakdown: Array.from(deviceMap.entries()).map(([deviceType, count]) => ({
        deviceType,
        count,
        percentage: Number(((count / total) * 100).toFixed(1)),
      })),
    });
  }),
);

router.get(
  "/leads",
  asyncHandler(async (_req, res) => {
    const [totalInquiries, stageRows, contactCount, quoteCount] = await Promise.all([
      Inquiry.countDocuments(),
      Lead.aggregate([{ $group: { _id: "$stage", count: { $sum: 1 } } }]),
      Inquiry.countDocuments({ type: "CONTACT" }),
      Inquiry.countDocuments({ type: "QUOTE" }),
    ]);
    const counts = new Map(stageRows.map((r) => [r._id, r.count]));
    const totalLeads = stageRows.reduce((sum, r) => sum + r.count, 0);
    const newLeads = counts.get("NEW") || 0;
    const convertedLeads = counts.get("WON") || 0;
    const rejectedLeads = counts.get("LOST") || 0;
    const pendingLeads = Math.max(0, totalLeads - newLeads - convertedLeads - rejectedLeads);
    const totalInqDenom = contactCount + quoteCount || 1;
    return sendSuccess(res, {
      totalInquiries,
      totalLeads,
      newLeads,
      pendingLeads,
      convertedLeads,
      rejectedLeads,
      conversionRate: totalLeads ? Number(((convertedLeads / totalLeads) * 100).toFixed(1)) : 0,
      inquirySources: [
        { source: "CONTACT", count: contactCount, percentage: Number(((contactCount / totalInqDenom) * 100).toFixed(1)) },
        { source: "QUOTE", count: quoteCount, percentage: Number(((quoteCount / totalInqDenom) * 100).toFixed(1)) },
      ],
      leadTrend: [],
    });
  }),
);

router.get(
  "/revenue",
  asyncHandler(async (_req, res) => {
    const [paidByCurrency, pendingByCurrency] = await Promise.all([
      aggregateCurrencySum(Payment),
      aggregatePendingInvoicesByCurrency(),
    ]);
    return sendSuccess(res, {
      totalRevenue: paidByCurrency.INR,
      paidAmount: paidByCurrency.INR,
      pendingAmount: pendingByCurrency.INR,
      byCurrency: {
        INR: { paidAmount: paidByCurrency.INR, pendingAmount: pendingByCurrency.INR },
        USD: { paidAmount: paidByCurrency.USD, pendingAmount: pendingByCurrency.USD },
      },
      revenueTrend: [],
      yearlyRevenue: [],
    });
  }),
);

router.get(
  "/finance",
  asyncHandler(async (_req, res) => {
    const [revByCurrency, expByCurrency, categoryRows] = await Promise.all([
      aggregateCurrencySum(Payment),
      aggregateCurrencySum(Expense),
      Expense.aggregate([
        { $match: { currency: { $ne: "USD" } } },
        {
          $group: {
            _id: { $ifNull: ["$categoryName", "General"] },
            amount: { $sum: { $ifNull: ["$amount", 0] } },
          },
        },
      ]),
    ]);
    const totalRevenue = revByCurrency.INR;
    const totalExpenses = expByCurrency.INR;
    const netProfit = totalRevenue - totalExpenses;
    const denom = totalExpenses || 1;
    return sendSuccess(res, {
      totalRevenue,
      totalExpenses,
      netProfit,
      profitMargin: totalRevenue ? Number(((netProfit / totalRevenue) * 100).toFixed(1)) : 0,
      byCurrency: {
        INR: {
          revenue: revByCurrency.INR,
          expenses: expByCurrency.INR,
          netProfit: revByCurrency.INR - expByCurrency.INR,
        },
        USD: {
          revenue: revByCurrency.USD,
          expenses: expByCurrency.USD,
          netProfit: revByCurrency.USD - expByCurrency.USD,
        },
      },
      categoryBreakdown: categoryRows.map((row) => ({
        categoryName: row._id,
        amount: Number(row.amount || 0),
        percentage: Number(((Number(row.amount || 0) / denom) * 100).toFixed(1)),
      })),
      financialTrend: [],
    });
  }),
);

router.get(
  "/projects",
  asyncHandler(async (_req, res) => {
    const [totalProjects, activeProjects, completedProjects] = await Promise.all([
      Project.countDocuments(),
      Project.countDocuments({ status: "ACTIVE" }),
      Project.countDocuments({ status: "COMPLETED" }),
    ]);
    return sendSuccess(res, {
      totalProjects,
      activeProjects,
      completedProjects,
    });
  }),
);

router.get(
  "/invoices",
  asyncHandler(async (_req, res) => {
    const [totalInvoices, paidInvoices, overdueInvoices, draftInvoices] = await Promise.all([
      Invoice.countDocuments(),
      Invoice.countDocuments({ status: "PAID" }),
      Invoice.countDocuments({ status: "OVERDUE" }),
      Invoice.countDocuments({ status: "DRAFT" }),
    ]);
    return sendSuccess(res, {
      totalInvoices,
      paidInvoices,
      overdueInvoices,
      draftInvoices,
    });
  }),
);

router.get(
  "/blog",
  asyncHandler(async (_req, res) => {
    const [totalPosts, viewAgg, topPosts] = await Promise.all([
      BlogPost.countDocuments(),
      BlogPost.aggregate([{ $group: { _id: null, total: { $sum: { $ifNull: ["$views", 0] } } } }]),
      BlogPost.find({}, { title: 1, slug: 1, views: 1 }).sort({ views: -1 }).limit(5),
    ]);
    return sendSuccess(res, {
      totalPosts,
      totalViews: Number(viewAgg[0]?.total || 0),
      topPosts: topPosts.map((p) => ({
        title: p.title,
        slug: p.slug,
        views: p.views || 0,
      })),
    });
  }),
);

router.get(
  "/realtime",
  asyncHandler(async (_req, res) => {
    const now = Date.now();
    const recentSince = new Date(now - 30 * 60 * 1000);
    const prevSince = new Date(now - 60 * 60 * 1000);
    const [recentVisitors, prevVisitors] = await Promise.all([
      AnalyticsEvent.distinct("visitorHash", { createdAt: { $gte: recentSince } }),
      AnalyticsEvent.distinct("visitorHash", {
        createdAt: { $gte: prevSince, $lt: recentSince },
      }),
    ]);
    const current = recentVisitors.length;
    const prev = prevVisitors.length;
    const diff = current - prev;
    return sendSuccess(res, {
      activeUsersLast30Minutes: current,
      previous30MinutesUsers: prev,
      trendDirection: diff > 0 ? "UP" : diff < 0 ? "DOWN" : "FLAT",
      changePercentage: prev === 0 ? (current > 0 ? 100 : 0) : Number(((diff / prev) * 100).toFixed(1)),
      userPerMinutes: [],
      topCountries: [],
    });
  }),
);

export default router;
