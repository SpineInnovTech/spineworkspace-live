/**
 * HR — Employee Directory View
 * Real module for CTX_HR. Employee management with org chart, roles, and onboarding status.
 */
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "../../ui/card";
import { Badge } from "../../ui/badge";
import { Button } from "../../ui/button";
import {
  Users,
  Mail,
  Phone,
  MapPin,
  Calendar,
  Search,
  Filter,
  UserPlus,
  Target,
} from "lucide-react";

interface Employee {
  id: string;
  name: string;
  email: string;
  role: string;
  department: string;
  location: string;
  startDate: string;
  status: "active" | "onboarding" | "on_leave" | "terminated";
  manager?: { name: string; id: string };
  avatar?: string;
  phone?: string;
  skills: string[];
}

// Stub data — replace with Spine hr.employee when connector wired
const STUB_EMPLOYEES: Employee[] = [
  {
    id: "EMP-001",
    name: "Priya Sharma",
    email: "priya.sharma@integratewise.ai",
    role: "Senior Customer Success Manager",
    department: "Customer Success",
    location: "Bengaluru, India",
    startDate: "2023-08-15",
    status: "active",
    manager: { name: "Sarah Chen", id: "EMP-006" },
    phone: "+91 98765 43210",
    skills: ["Account Management", "SaaS", "Salesforce", "Customer Health"],
  },
  {
    id: "EMP-002",
    name: "Arun Kumar",
    email: "arun.kumar@integratewise.ai",
    role: "Customer Success Manager",
    department: "Customer Success",
    location: "Chennai, India",
    startDate: "2024-01-22",
    status: "active",
    manager: { name: "Sarah Chen", id: "EMP-006" },
    phone: "+91 87654 32109",
    skills: ["Customer Success", "HubSpot", "Data Analysis"],
  },
  {
    id: "EMP-003",
    name: "Deepak Joshi",
    email: "deepak.joshi@integratewise.ai",
    role: "Marketing Manager",
    department: "Marketing",
    location: "Mumbai, India",
    startDate: "2024-02-10",
    status: "active",
    skills: ["Digital Marketing", "Content Strategy", "Analytics", "HubSpot"],
  },
  {
    id: "EMP-004",
    name: "Vikram Rajan",
    email: "vikram.rajan@integratewise.ai",
    role: "Associate CSM",
    department: "Customer Success",
    location: "Kochi, India",
    startDate: "2024-09-01",
    status: "onboarding",
    manager: { name: "Priya Sharma", id: "EMP-001" },
    skills: ["Customer Success", "CRM", "Communication"],
  },
  {
    id: "EMP-005",
    name: "Anjali Patel",
    email: "anjali.patel@integratewise.ai",
    role: "Senior Software Engineer",
    department: "Engineering",
    location: "Pune, India",
    startDate: "2023-11-20",
    status: "active",
    skills: ["TypeScript", "React", "Node.js", "Cloudflare Workers"],
  },
  {
    id: "EMP-006",
    name: "Sarah Chen",
    email: "sarah.chen@integratewise.ai",
    role: "VP Customer Success",
    department: "Customer Success",
    location: "Singapore",
    startDate: "2023-03-10",
    status: "active",
    skills: ["Leadership", "Customer Success", "SaaS", "Strategy"],
  },
];

const STATUS_CONFIG = {
  active: { color: "bg-green-500/10 text-green-600", label: "Active" },
  onboarding: { color: "bg-blue-500/10 text-blue-600", label: "Onboarding" },
  on_leave: { color: "bg-yellow-500/10 text-yellow-600", label: "On Leave" },
  terminated: { color: "bg-muted text-muted-foreground", label: "Terminated" },
};

function formatDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString(undefined, {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  } catch {
    return "—";
  }
}

function getTenure(startDate: string): string {
  try {
    const start = new Date(startDate);
    const now = new Date();
    const diffMs = now.getTime() - start.getTime();
    const months = Math.floor(diffMs / (30 * 24 * 60 * 60 * 1000));
    if (months < 1) return "New hire";
    if (months < 12) return `${months}mo`;
    const years = Math.floor(months / 12);
    const remainingMonths = months % 12;
    return remainingMonths > 0 ? `${years}y ${remainingMonths}mo` : `${years}y`;
  } catch {
    return "—";
  }
}

export function EmployeeDirectoryView() {
  const [employees] = useState(STUB_EMPLOYEES);
  const [search, setSearch] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("all");

  const departments = ["all", ...Array.from(new Set(employees.map((e) => e.department)))];

  const filtered = employees.filter((emp) => {
    if (departmentFilter !== "all" && emp.department !== departmentFilter) return false;
    if (search) {
      const searchLower = search.toLowerCase();
      return (
        emp.name.toLowerCase().includes(searchLower) ||
        emp.email.toLowerCase().includes(searchLower) ||
        emp.role.toLowerCase().includes(searchLower)
      );
    }
    return true;
  });

  const stats = {
    total: employees.length,
    active: employees.filter((e) => e.status === "active").length,
    onboarding: employees.filter((e) => e.status === "onboarding").length,
    departments: departments.length - 1, // Exclude "all"
  };

  return (
    <div className="p-6 space-y-6 overflow-y-auto h-full">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold flex items-center gap-2">
            <Users className="w-5 h-5 text-primary" />
            Employee Directory
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Team directory with roles, contacts, and organizational structure.
          </p>
        </div>
        <Button className="gap-2">
          <UserPlus className="w-4 h-4" />
          Add Employee
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-2 mb-1">
              <Users className="w-4 h-4 text-primary" />
              <span className="text-sm text-muted-foreground">Total</span>
            </div>
            <div className="text-2xl font-bold">{stats.total}</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-2 mb-1">
              <Users className="w-4 h-4 text-green-600" />
              <span className="text-sm text-muted-foreground">Active</span>
            </div>
            <div className="text-2xl font-bold">{stats.active}</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-2 mb-1">
              <UserPlus className="w-4 h-4 text-blue-600" />
              <span className="text-sm text-muted-foreground">Onboarding</span>
            </div>
            <div className="text-2xl font-bold">{stats.onboarding}</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-2 mb-1">
              <Target className="w-4 h-4 text-purple-600" />
              <span className="text-sm text-muted-foreground">Departments</span>
            </div>
            <div className="text-2xl font-bold">{stats.departments}</div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search employees..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 bg-secondary rounded-md text-sm border-none outline-none focus:ring-2 focus:ring-primary/20"
          />
        </div>
        <select
          value={departmentFilter}
          onChange={(e) => setDepartmentFilter(e.target.value)}
          className="px-3 py-2 bg-secondary rounded-md text-sm border-none outline-none focus:ring-2 focus:ring-primary/20"
          aria-label="Filter by department"
        >
          {departments.map((dept) => (
            <option key={dept} value={dept}>
              {dept === "all" ? "All Departments" : dept}
            </option>
          ))}
        </select>
      </div>

      {/* Employee Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {filtered.map((employee) => {
          const statusConfig = STATUS_CONFIG[employee.status];
          return (
            <Card key={employee.id} className="hover:border-primary/50 transition-colors">
              <CardContent className="p-4">
                <div className="flex items-start gap-3">
                  <div className="w-12 h-12 rounded-full bg-primary/10 text-primary flex items-center justify-center font-semibold">
                    {employee.name
                      .split(" ")
                      .map((n) => n[0])
                      .join("")}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2 mb-1">
                      <div>
                        <h3 className="font-semibold text-sm">{employee.name}</h3>
                        <p className="text-xs text-muted-foreground">{employee.role}</p>
                      </div>
                      <Badge className={statusConfig.color}>{statusConfig.label}</Badge>
                    </div>

                    <div className="space-y-1 mt-2">
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <Mail className="w-3 h-3" />
                        <span className="truncate">{employee.email}</span>
                      </div>
                      {employee.phone && (
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          <Phone className="w-3 h-3" />
                          <span>{employee.phone}</span>
                        </div>
                      )}
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <MapPin className="w-3 h-3" />
                        <span>{employee.location}</span>
                      </div>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <Calendar className="w-3 h-3" />
                        <span>
                          Started {formatDate(employee.startDate)} • {getTenure(employee.startDate)}
                        </span>
                      </div>
                    </div>

                    {employee.manager && (
                      <div className="text-xs text-muted-foreground mt-2">
                        Reports to: {employee.manager.name}
                      </div>
                    )}

                    {employee.skills.length > 0 && (
                      <div className="flex gap-1 mt-3 flex-wrap">
                        {employee.skills.slice(0, 3).map((skill) => (
                          <Badge key={skill} variant="outline" className="text-[9px] px-1.5 py-0.5">
                            {skill}
                          </Badge>
                        ))}
                        {employee.skills.length > 3 && (
                          <Badge variant="outline" className="text-[9px] px-1.5 py-0.5">
                            +{employee.skills.length - 3} more
                          </Badge>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <div className="text-center py-12 text-muted-foreground">
          <Users className="w-12 h-12 mx-auto mb-4 opacity-50" />
          <p className="text-sm font-medium">No employees found</p>
          <p className="text-xs mt-1">Try adjusting your search or filter settings</p>
        </div>
      )}
    </div>
  );
}
