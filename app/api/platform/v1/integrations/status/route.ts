import { NextResponse } from 'next/server';
import { listConnections, getProviderCatalogWithStatus } from '@/lib/integrations-store';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const tenantId = searchParams.get('tenantId') || 'tenant_customer_zero';
    const userId = searchParams.get('userId') || 'usr_sarah_chen';

    const connections = listConnections(tenantId, userId);
    const catalog = getProviderCatalogWithStatus(tenantId, userId);

    return NextResponse.json({
      success: true,
      tenantId,
      userId,
      connections,
      catalog,
    });
  } catch (err: any) {
    console.error('Status error:', err);
    return NextResponse.json({ error: err.message || 'Internal error' }, { status: 500 });
  }
}
