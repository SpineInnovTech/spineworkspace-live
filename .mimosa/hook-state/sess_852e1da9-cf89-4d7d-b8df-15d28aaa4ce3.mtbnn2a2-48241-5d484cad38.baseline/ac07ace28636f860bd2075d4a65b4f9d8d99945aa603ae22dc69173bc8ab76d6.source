/**
 * Platform API Proxy
 * Forwards requests to IntegrateWise Gateway with auth headers
 */

import { NextRequest, NextResponse } from "next/server";

const GATEWAY_URL =
  process.env.GATEWAY_URL ||
  process.env.NEXT_PUBLIC_GATEWAY_URL ||
  "https://gateway.dev.integratewise.ai";

const DEFAULT_TENANT = process.env.NEXT_PUBLIC_TENANT_ID || "iw-customer-zero";
const DEFAULT_TOKEN = process.env.GATEWAY_SERVICE_TOKEN || "Bearer iw_dev_token";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ path: string[] }> }
) {
  try {
    const { path } = await params;
    const pathSegments = path || [];
    const pathname = "/" + pathSegments.join("/");

    const url = new URL(pathname, GATEWAY_URL);
    url.search = request.nextUrl.search;

    const token = request.headers.get("Authorization") || DEFAULT_TOKEN;
    const tenantId = request.headers.get("x-tenant-id") || DEFAULT_TENANT;

    const response = await fetch(url.toString(), {
      method: "GET",
      headers: {
        Authorization: token.startsWith("Bearer ") ? token : `Bearer ${token}`,
        "x-tenant-id": tenantId,
        "Content-Type": "application/json",
      },
    });

    const data = await response.json();
    return NextResponse.json(data, { status: response.status });
  } catch (error) {
    console.error("[Platform Proxy GET] Error:", error);
    return NextResponse.json({ error: "Platform request failed" }, { status: 500 });
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ path: string[] }> }
) {
  try {
    const { path } = await params;
    const pathSegments = path || [];
    const pathname = "/" + pathSegments.join("/");

    const url = new URL(pathname, GATEWAY_URL);

    const token = request.headers.get("Authorization") || DEFAULT_TOKEN;
    const tenantId = request.headers.get("x-tenant-id") || DEFAULT_TENANT;

    const body = await request.json().catch(() => ({}));

    const response = await fetch(url.toString(), {
      method: "POST",
      headers: {
        Authorization: token.startsWith("Bearer ") ? token : `Bearer ${token}`,
        "x-tenant-id": tenantId,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });

    const data = await response.json();
    return NextResponse.json(data, { status: response.status });
  } catch (error) {
    console.error("[Platform Proxy POST] Error:", error);
    return NextResponse.json({ error: "Platform request failed" }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ path: string[] }> }
) {
  try {
    const { path } = await params;
    const pathSegments = path || [];
    const pathname = "/" + pathSegments.join("/");

    const url = new URL(pathname, GATEWAY_URL);

    const token = request.headers.get("Authorization") || DEFAULT_TOKEN;
    const tenantId = request.headers.get("x-tenant-id") || DEFAULT_TENANT;

    const response = await fetch(url.toString(), {
      method: "DELETE",
      headers: {
        Authorization: token.startsWith("Bearer ") ? token : `Bearer ${token}`,
        "x-tenant-id": tenantId,
        "Content-Type": "application/json",
      },
    });

    const data = await response.json();
    return NextResponse.json(data, { status: response.status });
  } catch (error) {
    console.error("[Platform Proxy DELETE] Error:", error);
    return NextResponse.json({ error: "Platform request failed" }, { status: 500 });
  }
}
