import { describe, it, expect, vi, beforeEach } from "vitest";
import request from "supertest";
import { ApiError } from "../utils/ApiError.js";

const mocks = vi.hoisted(() => {
  process.env.API_KEY = "test-api-key";
  process.env.DATABASE_URL = "postgresql://test:test@localhost:5432/test";

  return {
    findDuplicateLead: vi.fn(),
    createLead: vi.fn(),
    findAllLeads: vi.fn(),
    findLeadById: vi.fn(),
    updateLead: vi.fn(),
  };
});

vi.mock("../repositories/lead.repository.js", () => ({
  findDuplicateLead: mocks.findDuplicateLead,
  createLead: mocks.createLead,
  findAllLeads: mocks.findAllLeads,
  findLeadById: mocks.findLeadById,
  updateLead: mocks.updateLead,
}));

import app from "../app.js";

describe("Leads API", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should return health status", async () => {
    const response = await request(app).get("/health");

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
  });

  it("should reject requests without API key", async () => {
    const response = await request(app).get("/api/leads");

    expect(response.status).toBe(401);
  });

  it("should reject invalid API key", async () => {
    const response = await request(app)
      .get("/api/leads")
      .set("x-api-key", "wrong-key");

    expect(response.status).toBe(401);
  });

  it("should reject invalid lead data", async () => {
    const response = await request(app)
      .post("/api/leads")
      .set("x-api-key", "test-api-key")
      .send({
        name: "J",
        phone: "123",
        source: "invalid",
      });

    expect(response.status).toBe(400);
  });

  it("should create a lead successfully", async () => {
    const lead = {
      id: "46120488-c5ef-4d78-9902-4118af7f2b7c",
      name: "John Smith",
      phone: "+14165550123",
      email: "john@example.com",
      source: "website",
      budget: "750000.00",
      looking_for: "3-bed detached",
      status: "new",
    };

    mocks.findDuplicateLead.mockResolvedValue(null);
    mocks.createLead.mockResolvedValue(lead);

    const response = await request(app)
      .post("/api/leads")
      .set("x-api-key", "test-api-key")
      .send({
        name: "John Smith",
        phone: "+14165550123",
        email: "john@example.com",
        source: "website",
        budget: 750000,
        looking_for: "3-bed detached",
      });

    expect(response.status).toBe(201);
    expect(response.body.success).toBe(true);
    expect(response.body.data.name).toBe("John Smith");
    expect(mocks.createLead).toHaveBeenCalledOnce();
  });

  it("should return paginated leads", async () => {
    mocks.findAllLeads.mockResolvedValue({
      leads: [
        {
          id: "46120488-c5ef-4d78-9902-4118af7f2b7c",
          name: "John Smith",
          status: "new",
        },
      ],
      pagination: {
        page: 1,
        limit: 10,
        total: 1,
        totalPages: 1,
      },
    });

    const response = await request(app)
      .get("/api/leads?page=1&limit=10")
      .set("x-api-key", "test-api-key");

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
  });

  it("should return a single lead", async () => {
    mocks.findLeadById.mockResolvedValue({
      id: "46120488-c5ef-4d78-9902-4118af7f2b7c",
      name: "John Smith",
      status: "new",
      notes: [],
    });

    const response = await request(app)
      .get("/api/leads/46120488-c5ef-4d78-9902-4118af7f2b7c")
      .set("x-api-key", "test-api-key");

    expect(response.status).toBe(200);
    expect(response.body.data.name).toBe("John Smith");
  });

  it("should update lead status and add a note", async () => {
    mocks.updateLead.mockResolvedValue({
      id: "46120488-c5ef-4d78-9902-4118af7f2b7c",
      name: "John Smith",
      status: "contacted",
    });

    const response = await request(app)
      .patch("/api/leads/46120488-c5ef-4d78-9902-4118af7f2b7c")
      .set("x-api-key", "test-api-key")
      .send({
        status: "contacted",
        note: "Follow-up scheduled",
      });

    expect(response.status).toBe(200);
    expect(response.body.data.status).toBe("contacted");
  });

  it("should reject an empty PATCH body", async () => {
    const response = await request(app)
      .patch("/api/leads/46120488-c5ef-4d78-9902-4118af7f2b7c")
      .set("x-api-key", "test-api-key")
      .send({});

    expect(response.status).toBe(400);
  });

  it("should return 404 for an unknown lead", async () => {
    mocks.updateLead.mockResolvedValue(null);

    const response = await request(app)
      .patch("/api/leads/46120488-c5ef-4d78-9902-4118af7f2b7c")
      .set("x-api-key", "test-api-key")
      .send({ note: "Test note" });

    expect(response.status).toBe(404);
  });

  it("should reject invalid status transition", async () => {
    mocks.updateLead.mockRejectedValue(
      new ApiError(400, "Cannot change status from new to closed_won"),
    );

    const response = await request(app)
      .patch("/api/leads/46120488-c5ef-4d78-9902-4118af7f2b7c")
      .set("x-api-key", "test-api-key")
      .send({ status: "closed_won" });

    expect(response.status).toBe(400);
  });

  it("should reject invalid status value", async () => {
    const response = await request(app)
      .patch("/api/leads/46120488-c5ef-4d78-9902-4118af7f2b7c")
      .set("x-api-key", "test-api-key")
      .send({ status: "pending" });

    expect(response.status).toBe(400);
  });

  it("should reject duplicate lead creation", async () => {
    mocks.findDuplicateLead.mockResolvedValue({
      id: "46120488-c5ef-4d78-9902-4118af7f2b7c",
    });

    const response = await request(app)
      .post("/api/leads")
      .set("x-api-key", "test-api-key")
      .send({
        name: "John Smith",
        phone: "+14165550123",
        source: "website",
      });

    expect(response.status).toBe(409);
  });
});
