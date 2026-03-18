/**
 * Finance — AR/AP (Accounts Receivable / Accounts Payable) summary
 * Stub: open AR, open AP, ageing or totals. Wire to Spine/connector when entity types exist (invoice, payment).
 */
import { Card, CardContent, CardHeader, CardTitle } from "../../ui/card";

// Stub totals — replace with Spine/connector when invoice, payment entities and balance/amount_due fields are wired
const STUB_AR = { open: 124_500, overdue: 18_200, totalOutstanding: 142_700 };
const STUB_AP = { open: 89_300, overdue: 12_000, totalOutstanding: 101_300 };

const formatCurrency = (n: number) => (n >= 1000 ? `$${(n / 1000).toFixed(1)}K` : `$${n}`);

export function ArApView() {
  return (
    <div className="p-6 space-y-6 overflow-y-auto h-full">
      <div>
        <h1 className="text-xl font-semibold">AR / AP Summary</h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          Open receivables and payables. Data from Spine when Finance entity types (invoice,
          payment) are connected.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Accounts Receivable</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Open</span>
              <span>{formatCurrency(STUB_AR.open)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Overdue</span>
              <span className="text-destructive">{formatCurrency(STUB_AR.overdue)}</span>
            </div>
            <div className="flex justify-between text-sm font-medium pt-2 border-t">
              <span>Total outstanding</span>
              <span>{formatCurrency(STUB_AR.totalOutstanding)}</span>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Accounts Payable</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Open</span>
              <span>{formatCurrency(STUB_AP.open)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Overdue</span>
              <span className="text-destructive">{formatCurrency(STUB_AP.overdue)}</span>
            </div>
            <div className="flex justify-between text-sm font-medium pt-2 border-t">
              <span>Total outstanding</span>
              <span>{formatCurrency(STUB_AP.totalOutstanding)}</span>
            </div>
          </CardContent>
        </Card>
      </div>

      <p className="text-xs text-muted-foreground">
        Stub data. Connect billing/ERP connectors and ensure Spine has invoice, payment entity types
        with balance/amount_due for live figures.
      </p>
    </div>
  );
}
