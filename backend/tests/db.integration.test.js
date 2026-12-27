import assert from "node:assert/strict";
import crypto from "node:crypto";
import { after, before, describe, it } from "node:test";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { createApp } from "../src/app.js";
import { env } from "../src/config/env.js";
import { Admin } from "../src/models/Admin.js";
import { nextSequence } from "../src/models/Counter.js";
import { Expense, Invoice, Payment } from "../src/models/Finance.js";
import { RefreshToken } from "../src/models/RefreshToken.js";
import { generateRefreshToken, hashToken, signAccessToken } from "../src/utils/jwt.js";
import { createNotification } from "../src/utils/notifications.js";

const TEST_DB_URI =
  process.env.TEST_MONGODB_URI || "mongodb://127.0.0.1:27017/eknath_freelance_test";

describe("live MongoDB integration tests", () => {
  let connected = false;
  let server;
  let baseUrl;
  let admin;
  let accessToken;

  before(async () => {
    try {
      await mongoose.connect(TEST_DB_URI, { serverSelectionTimeoutMS: 2500 });
      connected = true;
    } catch {
      return;
    }
    env.jwtAccessSecret = crypto.randomBytes(32).toString("hex");
    env.jwtRefreshSecret = crypto.randomBytes(32).toString("hex");
    env.nodeEnv = "test";
    env.isProd = false;

    await mongoose.connection.dropDatabase();
    admin = await Admin.create({
      name: "Integration Admin",
      email: "int-admin@local.test",
      passwordHash: await bcrypt.hash("StrongTestPass123!", 10),
      role: "ADMIN",
      active: true,
    });
    accessToken = signAccessToken(admin);

    const app = createApp();
    await new Promise((resolve) => {
      server = app.listen(0, "127.0.0.1", () => {
        baseUrl = `http://127.0.0.1:${server.address().port}`;
        resolve();
      });
    });
  });

  after(async () => {
    if (server) await new Promise((resolve) => server.close(resolve));
    if (connected) {
      await mongoose.connection.dropDatabase();
      await mongoose.disconnect();
    }
  });

  it("generates unique sequential IDs under concurrency", async (t) => {
    if (!connected) return t.skip("MongoDB not reachable on 127.0.0.1:27017");
    const ids = await Promise.all(
      Array.from({ length: 10 }, () => nextSequence("inquiry", "INQ")),
    );
    assert.equal(new Set(ids).size, 10);
  });

  it("rejects negative payments and applies concurrent payments atomically with $inc", async (t) => {
    if (!connected) return t.skip("MongoDB not reachable on 127.0.0.1:27017");
    const invoice = await Invoice.create({
      invoiceNumber: await nextSequence("invoice", "INV"),
      currency: "INR",
      totalAmount: 1000,
      paidAmount: 0,
      status: "SENT",
    });

    const bad = await fetch(`${baseUrl}/api/v1/admin/payments`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify({ invoiceId: String(invoice._id), amount: -50, currency: "INR" }),
    });
    assert.equal(bad.status, 400);

    const [p1, p2] = await Promise.all([
      fetch(`${baseUrl}/api/v1/admin/payments`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({ invoiceId: String(invoice._id), amount: 600, currency: "INR" }),
      }),
      fetch(`${baseUrl}/api/v1/admin/payments`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({ invoiceId: String(invoice._id), amount: 400, currency: "INR" }),
      }),
    ]);
    assert.equal(p1.status, 201);
    assert.equal(p2.status, 201);

    const reloaded = await Invoice.findById(invoice._id);
    assert.equal(reloaded.paidAmount, 1000);
    assert.equal(reloaded.status, "PAID");
  });

  it("separates INR and USD totals in analytics aggregations", async (t) => {
    if (!connected) return t.skip("MongoDB not reachable on 127.0.0.1:27017");
    const usdInv = await Invoice.create({
      invoiceNumber: await nextSequence("invoice", "INV"),
      currency: "USD",
      totalAmount: 200,
      paidAmount: 200,
      status: "PAID",
    });
    await Payment.create({ invoiceId: usdInv._id, amount: 200, currency: "USD" });
    await Expense.create({ title: "Domain", amount: 500, currency: "INR", categoryName: "Infra" });

    const res = await fetch(`${baseUrl}/api/v1/admin/analytics/finance`, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.data.totalRevenue, 1000);
    assert.equal(body.data.byCurrency.INR.revenue, 1000);
    assert.equal(body.data.byCurrency.INR.expenses, 500);
    assert.equal(body.data.byCurrency.USD.revenue, 200);
    assert.equal(body.data.byCurrency.USD.expenses, 0);
  });

  it("rotates refresh tokens atomically and revokes all sessions on replay reuse", async (t) => {
    if (!connected) return t.skip("MongoDB not reachable on 127.0.0.1:27017");
    const rawOld = generateRefreshToken();
    await RefreshToken.create({
      adminId: admin._id,
      tokenHash: hashToken(rawOld),
      expiresAt: new Date(Date.now() + 60_000),
    });

    const first = await fetch(`${baseUrl}/api/v1/auth/refresh`, {
      method: "POST",
      headers: { Cookie: `refresh_token=${rawOld}` },
    });
    assert.equal(first.status, 200);

    // Replaying the already-rotated token must fail AND revoke all active sessions for the admin.
    const replay = await fetch(`${baseUrl}/api/v1/auth/refresh`, {
      method: "POST",
      headers: { Cookie: `refresh_token=${rawOld}` },
    });
    assert.equal(replay.status, 401);

    const activeCount = await RefreshToken.countDocuments({ adminId: admin._id, revokedAt: null });
    assert.equal(activeCount, 0);
  });

  it("creates, streams, reads, filters, and clears real notifications", async (t) => {
    if (!connected) return t.skip("MongoDB not reachable on 127.0.0.1:27017");

    // 1. Real public inquiry submission creates a persistent unread notification.
    const contactRes = await fetch(`${baseUrl}/api/v1/public/inquiries/contact`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: "Test Client",
        email: "client@gmail.com",
        description: "Looking to build a simple business website for my shop.",
      }),
    });
    assert.equal(contactRes.status, 201);

    // 2. Unauthenticated access to admin notifications is blocked.
    const unauth = await fetch(`${baseUrl}/api/v1/admin/notifications`);
    assert.equal(unauth.status, 401);

    // 3. List notifications and confirm inquiry + earlier payment notifications exist.
    const listRes = await fetch(`${baseUrl}/api/v1/admin/notifications?limit=25`, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    assert.equal(listRes.status, 200);
    const listBody = await listRes.json();
    const inquiryNotif = listBody.data.items.find((n) => n.type === "INQUIRY_CONTACT");
    assert.ok(inquiryNotif, "Expected inquiry contact notification");
    assert.equal(inquiryNotif.read, false);
    assert.ok(listBody.data.unreadCount >= 1);

    // 4. Real-time SSE stream receives a newly created notification immediately.
    const sseController = new AbortController();
    const sseRes = await fetch(`${baseUrl}/api/v1/admin/notifications/stream`, {
      headers: { Authorization: `Bearer ${accessToken}` },
      signal: sseController.signal,
    });
    assert.equal(sseRes.status, 200);
    const reader = sseRes.body.getReader();
    const decoder = new TextDecoder();
    const firstChunk = decoder.decode((await reader.read()).value);
    assert.match(firstChunk, /event: connected/);

    await createNotification({
      type: "SYSTEM",
      title: "Live SSE test",
      message: "Delivered in real time",
      tone: "info",
    });

    const secondChunk = decoder.decode((await reader.read()).value);
    assert.match(secondChunk, /event: notification/);
    assert.match(secondChunk, /Live SSE test/);
    sseController.abort();

    // 5. Mark single notification read, mark all read, delete, clear-read.
    const markOneRes = await fetch(`${baseUrl}/api/v1/admin/notifications/${inquiryNotif.id}/read`, {
      method: "PATCH",
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    assert.equal(markOneRes.status, 200);
    const markOneBody = await markOneRes.json();
    assert.equal(markOneBody.data.item.read, true);

    const markAllRes = await fetch(`${baseUrl}/api/v1/admin/notifications/read-all`, {
      method: "PATCH",
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    assert.equal(markAllRes.status, 200);
    assert.equal((await markAllRes.json()).data.unreadCount, 0);

    const unreadOnlyRes = await fetch(`${baseUrl}/api/v1/admin/notifications?unreadOnly=true`, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    assert.equal(unreadOnlyRes.status, 200);
    assert.equal((await unreadOnlyRes.json()).data.items.length, 0);

    const delRes = await fetch(`${baseUrl}/api/v1/admin/notifications/${inquiryNotif.id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    assert.equal(delRes.status, 200);

    const clearRes = await fetch(`${baseUrl}/api/v1/admin/notifications/clear-read`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    assert.equal(clearRes.status, 200);
    assert.equal((await clearRes.json()).data.unreadCount, 0);
  });

  it("updates admin email and password via PUT /auth/account with current password check", async (t) => {
    if (!connected) return t.skip("MongoDB not reachable on 127.0.0.1:27017");

    // Wrong current password must fail
    const badPw = await fetch(`${baseUrl}/api/v1/auth/account`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify({
        currentPassword: "WrongPassword123!",
        newEmail: "updated@local.test",
      }),
    });
    assert.equal(badPw.status, 400);

    // Update email + password with valid current password
    const ok = await fetch(`${baseUrl}/api/v1/auth/account`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify({
        currentPassword: "StrongTestPass123!",
        newEmail: "updated@local.test",
        newPassword: "NewStrongTestPass456!",
      }),
    });
    assert.equal(ok.status, 200);
    const body = await ok.json();
    assert.equal(body.data.admin.email, "updated@local.test");
    assert.ok(body.data.accessToken);

    // Login works with the new email and password
    const loginRes = await fetch(`${baseUrl}/api/v1/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: "updated@local.test",
        password: "NewStrongTestPass456!",
      }),
    });
    assert.equal(loginRes.status, 200);
  });
});
