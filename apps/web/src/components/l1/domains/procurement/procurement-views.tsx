import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";

const vendors = [
  { name: "TechCorp", tier: "Strategic", score: 92 },
  { name: "Global Supplies", tier: "Preferred", score: 87 },
  { name: "Facility Hub", tier: "Approved", score: 81 },
];

const orders = [
  { id: "PO-3014", vendor: "TechCorp", amount: 128000, status: "pending" },
  { id: "PO-3015", vendor: "Global Supplies", amount: 74000, status: "approved" },
  { id: "PO-3016", vendor: "Facility Hub", amount: 23000, status: "review" },
];

const contracts = [
  { name: "Cloud Infrastructure MSA", renewal: "2026-06-01", risk: "low" },
  { name: "Data Licensing Agreement", renewal: "2026-04-14", risk: "medium" },
  { name: "Consulting SOW", renewal: "2026-03-28", risk: "high" },
];

const spendByTeam = [
  { team: "Engineering", spend: 72 },
  { team: "Sales", spend: 61 },
  { team: "Marketing", spend: 54 },
  { team: "Operations", spend: 47 },
];

export function ProcurementVendorsView() {
  return (
    <div className="p-6">
      <Card>
        <CardHeader>
          <CardTitle>Vendor Directory</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {vendors.map((vendor) => (
            <div
              key={vendor.name}
              className="flex items-center justify-between rounded-md border p-3"
            >
              <div>
                <p className="text-sm font-medium">{vendor.name}</p>
                <p className="text-xs text-muted-foreground">{vendor.tier}</p>
              </div>
              <Badge>{vendor.score} score</Badge>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}

export function ProcurementOrdersView() {
  return (
    <div className="p-6">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Purchase Orders</CardTitle>
          <Button size="sm">Create PO</Button>
        </CardHeader>
        <CardContent className="space-y-3">
          {orders.map((order) => (
            <div key={order.id} className="flex items-center justify-between rounded-md border p-3">
              <div>
                <p className="text-sm font-medium">{order.id}</p>
                <p className="text-xs text-muted-foreground">{order.vendor}</p>
              </div>
              <div className="text-right">
                <p className="text-sm font-semibold">${order.amount.toLocaleString()}</p>
                <Badge variant={order.status === "pending" ? "outline" : "secondary"}>
                  {order.status}
                </Badge>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}

export function ProcurementContractsView() {
  return (
    <div className="p-6">
      <Card>
        <CardHeader>
          <CardTitle>Contracts</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {contracts.map((contract) => (
            <div
              key={contract.name}
              className="flex items-center justify-between rounded-md border p-3"
            >
              <div>
                <p className="text-sm font-medium">{contract.name}</p>
                <p className="text-xs text-muted-foreground">Renewal: {contract.renewal}</p>
              </div>
              <Badge variant={contract.risk === "high" ? "destructive" : "secondary"}>
                {contract.risk} risk
              </Badge>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}

export function ProcurementSpendView() {
  return (
    <div className="p-6">
      <Card>
        <CardHeader>
          <CardTitle>Spend Analysis</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {spendByTeam.map((item) => (
            <div key={item.team} className="space-y-1">
              <div className="flex items-center justify-between text-sm">
                <span>{item.team}</span>
                <span>{item.spend}% of quarterly allocation</span>
              </div>
              <Progress value={item.spend} />
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}

export function ProcurementSavingsView() {
  return (
    <div className="p-6 grid gap-4 md:grid-cols-3">
      <Card>
        <CardHeader>
          <CardTitle>Negotiated Savings</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-3xl font-bold">$385K</p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Contract Consolidation</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-3xl font-bold">$96K</p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Projected Run-rate Impact</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-3xl font-bold">-4.2%</p>
        </CardContent>
      </Card>
    </div>
  );
}
