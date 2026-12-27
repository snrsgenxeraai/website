import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/registration/security";
import {
  appendCompanyAuditLog,
  listRegistrationsFromSheet,
} from "@/lib/registration/sheets-client";
import { escapeCsvCell } from "@/lib/registration/validation";
import { buildRegistrationsXlsx } from "@/lib/registration/xlsx-export";

export const dynamic = "force-dynamic";

const HEADERS = [
  "Registration ID",
  "Student Name",
  "Roll Number",
  "College Name",
  "Department",
  "Academic Year",
  "Email Address",
  "Mobile Number",
  "Internship Domain",
  "Registration Date",
  "Payment Status",
  "Registration Status",
];

export async function GET(request: Request) {
  const auth = await requireAdmin();
  if (!auth.ok) {
    return NextResponse.json(
      { ok: false, error: auth.error },
      { status: auth.status }
    );
  }

  const url = new URL(request.url);
  const format = url.searchParams.get("format") === "xlsx" ? "xlsx" : "csv";

  const result = await listRegistrationsFromSheet();
  if (!result.ok) {
    return NextResponse.json(
      { ok: false, error: result.error },
      { status: 503 }
    );
  }

  const records = result.data.records;
  const dateStamp = new Date().toISOString().slice(0, 10);

  if (format === "xlsx") {
    const buffer = buildRegistrationsXlsx(records);
    let auditOk = false;
    try {
      const auditRes = await appendCompanyAuditLog({
        adminId: auth.session.adminId,
        adminEmail: auth.session.email,
        action: "EXPORT_XLSX",
        targetType: "registrations_export",
        targetId: "xlsx",
        outcome: "SUCCESS",
        metadata: { format: "xlsx", count: records.length },
      });
      auditOk = auditRes.ok;
    } catch {
      auditOk = false;
    }
    if (!auditOk) {
      return NextResponse.json(
        {
          ok: false,
          code: "AUDIT_WRITE_FAILED",
          error: "Export aborted because mandatory audit logging failed.",
        },
        { status: 503 }
      );
    }

    return new NextResponse(new Uint8Array(buffer), {
      status: 200,
      headers: {
        "Content-Type":
          "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "Content-Disposition": `attachment; filename="snrs-genxeraai-registrations-${dateStamp}.xlsx"`,
        "Cache-Control": "no-store",
      },
    });
  }

  const lines = [
    HEADERS.map(escapeCsvCell).join(","),
    ...records.map((r) =>
      [
        r.registrationId,
        r.studentName,
        r.rollNumber,
        r.collegeName,
        r.department,
        r.academicYear,
        r.email,
        r.mobile,
        r.internshipDomain,
        r.registrationDate,
        r.paymentStatus,
        r.registrationStatus,
      ]
        .map(escapeCsvCell)
        .join(",")
    ),
  ];

  // UTF-8 BOM ensures Excel opens Unicode characters (e.g., ₹ / en-dash) cleanly
  const csv = "\uFEFF" + lines.join("\r\n");

  let auditOk = false;
  try {
    const auditRes = await appendCompanyAuditLog({
      adminId: auth.session.adminId,
      adminEmail: auth.session.email,
      action: "EXPORT_CSV",
      targetType: "registrations_export",
      targetId: "csv",
      outcome: "SUCCESS",
      metadata: { format: "csv", count: records.length },
    });
    auditOk = auditRes.ok;
  } catch {
    auditOk = false;
  }
  if (!auditOk) {
    return NextResponse.json(
      {
        ok: false,
        code: "AUDIT_WRITE_FAILED",
        error: "Export aborted because mandatory audit logging failed.",
      },
      { status: 503 }
    );
  }

  return new NextResponse(csv, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="snrs-genxeraai-registrations-${dateStamp}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
