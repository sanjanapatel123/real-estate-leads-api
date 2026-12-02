import { pool } from "../config/database.js";
import { LeadStatus } from "../types/lead.types.js";
import type { LeadQueryInput } from "../validators/lead-query.validator.js";
import type { PoolClient } from "pg";

export const findDuplicateLead = async (name: string, phone: string) => {
  const result = await pool.query(
    `SELECT id FROM leads
     WHERE LOWER(TRIM(name)) = LOWER(TRIM($1))
     AND phone = $2
     LIMIT 1`,
    [name, phone],
  );

  return result.rows[0] ?? null;
};

export const createLead = async (data: {
  name: string;
  phone: string;
  email?: string;
  source: string;
  budget?: number;
  looking_for?: string;
}) => {
  const result = await pool.query(
    `INSERT INTO leads
      (name, phone, email, source, budget, looking_for)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING *`,
    [
      data.name,
      data.phone,
      data.email || null,
      data.source,
      data.budget ?? null,
      data.looking_for || null,
    ],
  );

  return result.rows[0];
};

export const findAllLeads = async (filters: LeadQueryInput) => {
  const { page, limit, status, source, search, sortBy, order } = filters;

  const conditions: string[] = [];
  const values: unknown[] = [];

  const addCondition = (sql: string, value: unknown) => {
    values.push(value);
    conditions.push(sql.replace("?", `$${values.length}`));
  };

  if (status) {
    addCondition("status = ?", status);
  }

  if (source) {
    addCondition("source = ?", source);
  }

  if (search) {
    addCondition(
      "(name ILIKE ? OR phone ILIKE ? OR email ILIKE ?)",
      `%${search}%`,
    );
    const placeholder = `$${values.length}`;
    conditions[conditions.length - 1] =
      `(name ILIKE ${placeholder} OR phone ILIKE ${placeholder} OR email ILIKE ${placeholder})`;
  }

  const whereClause = conditions.length
    ? `WHERE ${conditions.join(" AND ")}`
    : "";

  const countResult = await pool.query(
    `SELECT COUNT(*)::int AS total FROM leads ${whereClause}`,
    values,
  );

  const total = countResult.rows[0].total;

  const offset = (page - 1) * limit;

  const dataResult = await pool.query(
    `SELECT * FROM leads
     ${whereClause}
     ORDER BY ${sortBy} ${order.toUpperCase()}, id DESC
     LIMIT $${values.length + 1}
     OFFSET $${values.length + 2}`,
    [...values, limit, offset],
  );

  return {
    leads: dataResult.rows,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
      hasNextPage: page * limit < total,
      hasPrevPage: page > 1,
    },
  };
};

export const findLeadById = async (id: string) => {
  const result = await pool.query(
    `SELECT
       l.*,
       COALESCE(
         json_agg(
           json_build_object(
             'id', n.id,
             'content', n.content,
             'created_at', n.created_at
           ) ORDER BY n.created_at DESC
         ) FILTER (WHERE n.id IS NOT NULL),
         '[]'
       ) AS notes
     FROM leads l
     LEFT JOIN lead_notes n ON n.lead_id = l.id
     WHERE l.id = $1
     GROUP BY l.id`,
    [id],
  );

  return result.rows[0] ?? null;
};

export const updateLead = async (
  id: string,
  status: LeadStatus | undefined,
  note: string | undefined,
  validateTransition: (currentStatus: LeadStatus) => void,
) => {
  const client: PoolClient = await pool.connect();

  try {
    await client.query("BEGIN");

    const leadResult = await client.query(
      `SELECT status FROM leads WHERE id = $1 FOR UPDATE`,
      [id],
    );

    if (!leadResult.rows[0]) {
      await client.query("ROLLBACK");
      return null;
    }

    const currentStatus = leadResult.rows[0].status as LeadStatus;

    if (status) {
      validateTransition(currentStatus);

      await client.query(
        `UPDATE leads
         SET status = $1, updated_at = NOW()
         WHERE id = $2`,
        [status, id],
      );
    }

    if (note) {
      await client.query(
        `INSERT INTO lead_notes (lead_id, content)
         VALUES ($1, $2)`,
        [id, note],
      );

      await client.query(`UPDATE leads SET updated_at = NOW() WHERE id = $1`, [
        id,
      ]);
    }

    const updated = await client.query(`SELECT * FROM leads WHERE id = $1`, [
      id,
    ]);

    await client.query("COMMIT");

    return updated.rows[0];
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};
