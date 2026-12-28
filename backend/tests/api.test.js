import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { after, before, describe, it } from "node:test";
import { createApp } from "../src/app.js";
import { hasValidMagicBytes } from "../src/middleware/upload.js";
import { Invoice } from "../src/models/Finance.js";
import { asQueryString, isAllowedEmail, pickAllowedFields, slugify } from "../src/utils/validators.js";

describe("backend API smoke tests", () => {
  let server;
  let baseUrl;

  before(async () => {
    const app = createApp();
    await new Promise((resolve) => {
      server = app.listen(0, "127.0.0.1", () => {
        const addr = server.address();
        baseUrl = `http://127.0.0.1:${addr.port}`;
        resolve();
      });
    });
  });

  after(async () => {
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
  });

  it("responds ok on GET /api/v1/health", async () => {
    const res = await fetch(`${baseUrl}/api/v1/health`);
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.success, true);
    assert.equal(body.data.status, "ok");
  });

  it("returns inquiry config on GET /api/v1/public/inquiries/config", async () => {
    const res = await fetch(`${baseUrl}/api/v1/public/inquiries/config`);
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.success, true);
    assert.equal(typeof body.data.turnstileEnabled, "boolean");
  });

  it("blocks unauthenticated admin requests with 401", async () => {
    const res = await fetch(`${baseUrl}/api/v1/admin/services`);
    assert.equal(res.status, 401);
    const body = await res.json();
    assert.equal(body.success, false);
    assert.equal(body.errorCode, "UNAUTHORIZED");

    const exportRes = await fetch(`${baseUrl}/api/v1/admin/leads/export`);
    assert.equal(exportRes.status, 401);
  });

  it("returns JSON 404 for unknown API paths", async () => {
    const res = await fetch(`${baseUrl}/api/v1/does-not-exist`);
    assert.equal(res.status, 404);
    const body = await res.json();
    assert.equal(body.success, false);
  });

  it("returns 403 CORS_FORBIDDEN instead of 500 for disallowed origins", async () => {
    const res = await fetch(`${baseUrl}/api/v1/health`, {
      headers: { Origin: "https://evil.example.org" },
    });
    assert.equal(res.status, 403);
    const body = await res.json();
    assert.equal(body.errorCode, "CORS_FORBIDDEN");
  });

  it("validates emails and slugs correctly", () => {
    assert.equal(isAllowedEmail("eknath@gmail.com"), true);
    assert.equal(isAllowedEmail("bot@tempmail.com"), false);
    assert.equal(isAllowedEmail("user@example.com"), false);
    assert.equal(slugify("Admin Panel & Management System"), "admin-panel-management-system");
  });

  it("strips protected fields, Mongo operators, and non-string query filters", () => {
    const clean = pickAllowedFields(
      {
        status: "SENT",
        paidAmount: 99999,
        $set: { status: "PAID" },
        "nested.bad": 1,
        role: "SUPERADMIN",
        unknownField: "nope",
        items: [{ description: "Work", $where: "1==1" }],
      },
      Invoice,
      ["paidAmount"],
    );
    assert.equal(clean.status, "SENT");
    assert.equal("paidAmount" in clean, false);
    assert.equal("$set" in clean, false);
    assert.equal("nested.bad" in clean, false);
    assert.equal("role" in clean, false);
    assert.equal("unknownField" in clean, false);
    assert.equal("$where" in clean.items[0], false);

    assert.equal(asQueryString("NEW"), "NEW");
    assert.equal(asQueryString({ $ne: "NEW" }), "");
    assert.equal(asQueryString(["NEW"]), "");
  });

  it("checks real magic bytes for uploaded files", () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "upload-check-"));
    try {
      const realPng = path.join(tmp, "ok.png");
      fs.writeFileSync(realPng, Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00]));
      const fakePng = path.join(tmp, "fake.png");
      fs.writeFileSync(fakePng, "<script>alert(1)</script>");
      const realPdf = path.join(tmp, "ok.pdf");
      fs.writeFileSync(realPdf, "%PDF-1.7\n");

      assert.equal(hasValidMagicBytes(realPng, "image/png"), true);
      assert.equal(hasValidMagicBytes(fakePng, "image/png"), false);
      assert.equal(hasValidMagicBytes(realPdf, "application/pdf"), true);
      assert.equal(hasValidMagicBytes(fakePng, "application/pdf"), false);
    } finally {
      fs.rmSync(tmp, { recursive: true, force: true });
    }
  });
});
