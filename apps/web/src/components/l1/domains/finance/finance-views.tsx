import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";

const formatCurrency = (value: number) => {
  if (value >= 1000000) return `$${(value / 1000000).toFixed(1)}M`;
  if (value >= 1000) return `$${(value / 1000).toFixed(0)}K`;
  return `$${value}`;
};

const monthlyRevenue = [
  { month: "Oct", value: 780000 },
  { month: "Nov", value: 820000 },
  { month: "Dec", value: 910000 },
  { month: "Jan", value: 870000 },
  { month: "Feb", value: 940000 },
];

const monthlyExpenses = [
  { category: "Payroll", value: 420000 },
  { category: "Infrastructure", value: 165000 },
  { category: "Sales & Marketing", value: 205000 },
  { category: "Ops", value: 97000 },
];

const invoices = [
  { id: "INV-2041", customer: "Acme Corp", amount: 125000, status: "overdue" },
  { id: "INV-2042", customer: "Globex", amount: 89000, status: "paid" },
  { id: "INV-2043", customer: "Nova Health", amount: 74000, status: "sent" },
  { id: "INV-2044", customer: "Skyline", amount: 52000, status: "draft" },
];

const budgetLines = [
  { team: "Product", allocated: 500000, spent: 352000 },
  { team: "Sales", allocated: 420000, spent: 297000 },
  { team: "Marketing", allocated: 390000, spent: 318000 },
  { team: "Operations", allocated: 240000, spent: 156000 },
];

export function FinanceRevenueView() {
  const total = monthlyRevenue.reduce((sum, item) => sum + item.value, 0);
  return (
    <div className="p-6 space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>Revenue Snapshot</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <p className="text-sm text-muted-foreground">5-month recognized revenue</p>
          <p className="text-3xl font-bold">{formatCurrency(total)}</p>
          <div className="space-y-2">
            {monthlyRevenue.map((row) => (
              <div key={row.month} className="flex items-center justify-between text-sm">
                <span>{row.month}</span>
                <span className="font-medium">{formatCurrency(row.value)}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export function FinanceExpensesView() {
  const total = monthlyExpenses.reduce((sum, item) => sum + item.value, 0);
  return (
    <div className="p-6 space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>Expense Breakdown</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {monthlyExpenses.map((row) => (
            <div key={row.category} className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span>{row.category}</span>
                <span className="font-medium">{formatCurrency(row.value)}</span>
              </div>
              <Progress value={(row.value / total) * 100} />
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}

export function FinanceInvoicesView() {
  return (
    <div className="p-6">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Invoice Queue</CardTitle>
          <Button size="sm">New Invoice</Button>
        </CardHeader>
        <CardContent className="space-y-3">
          {invoices.map((invoice) => (
            <div
              key={invoice.id}
              className="flex items-center justify-between rounded-md border p-3"
            >
              <div>
                <p className="text-sm font-medium">{invoice.id}</p>
                <p className="text-xs text-muted-foreground">{invoice.customer}</p>
              </div>
              <div className="text-right">
                <p className="text-sm font-semibold">{formatCurrency(invoice.amount)}</p>
                <Badge variant={invoice.status === "overdue" ? "destructive" : "secondary"}>
                  {invoice.status}
                </Badge>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}

export function FinanceReportsView() {
  const grossMargin = 34;
  const netMargin = 21;
  const collections = 92;
  return (
    <div className="p-6 grid gap-4 md:grid-cols-3">
      <Card>
        <CardHeader>
          <CardTitle>Gross Margin</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-3xl font-bold">{grossMargin}%</p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Net Margin</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-3xl font-bold">{netMargin}%</p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Collections Rate</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-3xl font-bold">{collections}%</p>
        </CardContent>
      </Card>
    </div>
  );
}

export function FinanceForecastingView() {
  return (
    <div className="p-6">
      <Card>
        <CardHeader>
          <CardTitle>Forecasting</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <p className="text-sm text-muted-foreground">Best case: {formatCurrency(5350000)}</p>
          <p className="text-sm text-muted-foreground">Committed: {formatCurrency(4810000)}</p>
          <p className="text-sm text-muted-foreground">Conservative: {formatCurrency(4420000)}</p>
          <Progress value={74} />
          <p className="text-xs text-muted-foreground">
            74% of plan already in committed pipeline.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

export function FinanceBudgetView() {
  return (
    <div className="p-6">
      <Card>
        <CardHeader>
          <CardTitle>Budget Allocation</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {budgetLines.map((line) => {
            const pct = Math.round((line.spent / line.allocated) * 100);
            return (
              <div key={line.team} className="space-y-1">
                <div className="flex items-center justify-between text-sm">
                  <span>{line.team}</span>
                  <span>
                    {formatCurrency(line.spent)} / {formatCurrency(line.allocated)}
                  </span>
                </div>
                <Progress value={pct} />
              </div>
            );
          })}
        </CardContent>
      </Card>
    </div>
  );
}
