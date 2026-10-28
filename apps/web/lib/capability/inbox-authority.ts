/** Authorized operational email projection. Missing content stays missing. */
export type InboxReadStatus = "all" | "unread" | "read";
type EmailRow = {
  evidence_id: string;
  sender_name: string | null;
  sender_email: string | null;
  subject: string | null;
  preview: string | null;
  body: string | null;
  received_at: string | Date | null;
  is_read: boolean | number | null;
  is_starred: boolean | number | null;
};
export type InboxQuery = <T>(sql: string, params: unknown[]) => Promise<T[]>;

export async function readOperationalInbox(
  query: InboxQuery,
  tenantId: string,
  status: InboxReadStatus = "all"
) {
  if (!tenantId.trim()) throw new Error("inbox_scope_required");
  const rows = await query<EmailRow>(
    `SELECT evidence_id, sender_name, sender_email, subject, preview, body, received_at, is_read, is_starred
       FROM spine.v_operational_emails
      WHERE tenant_id = $1
        AND ($2 = 'all' OR ($2 = 'unread' AND is_read = false) OR ($2 = 'read' AND is_read = true))
      ORDER BY received_at DESC NULLS LAST, evidence_id
      LIMIT 100;`,
    [tenantId, status]
  );
  return rows.map((row) => {
    if (typeof row.evidence_id !== "string" || !row.evidence_id.trim())
      throw new Error("inbox_record_invalid");
    return {
      id: row.evidence_id,
      source: "email",
      sender: row.sender_name || row.sender_email || "",
      subject: row.subject || "",
      preview: row.preview || "",
      fullContent: row.body || row.preview || "",
      timestamp:
        row.received_at instanceof Date ? row.received_at.toISOString() : row.received_at || "",
      ...(row.is_read === true || row.is_read === 1
        ? { read: true }
        : row.is_read === false || row.is_read === 0
          ? { read: false }
          : {}),
      starred: row.is_starred === true || row.is_starred === 1,
      urgency: "normal",
      linkedEntities: [],
    };
  });
}
