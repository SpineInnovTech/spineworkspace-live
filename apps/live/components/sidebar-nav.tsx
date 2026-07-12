'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { 
  Home, Search, Zap, Settings, HelpCircle, LogOut,
  ChevronDown, Menu, X, Brain, Package, Users,
  Briefcase, TrendingUp, Lightbulb, Workflow
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { IntegrateWiseLogo } from '@/components/integratewise-logo';

const mainNavItems = [
  { href: '/dashboard', label: 'Home', icon: Home },
  { href: '/search', label: 'Search', icon: Search },
  { href: '/workspace', label: 'Workspace', icon: Zap },
];

const businessModules = [
  { href: '/sales', label: 'Sales', icon: TrendingUp },
  { href: '/customer-success', label: 'Customer Success', icon: Users },
  { href: '/support', label: 'Support', icon: HelpCircle },
  { href: '/finance', label: 'Finance', icon: Briefcase },
  { href: '/operations', label: 'Operations', icon: Workflow },
];

const systemItems = [
  { href: '/marketplace', label: 'Marketplace', icon: Package },
  { href: '/capabilities', label: 'Capabilities', icon: Lightbulb },
  { href: '/ai', label: 'AI Twin', icon: Brain },
  { href: '/settings', label: 'Settings', icon: Settings },
];

export function SidebarNav() {
  const pathname = usePathname();
  const [open, setOpen] = useState(true);

  return (
    <div className={cn(
      'bg-slate-900 text-white transition-all duration-300',
      open ? 'w-64' : 'w-20'
    )}>
      <div className="flex items-center justify-between p-4">
        {open && <IntegrateWiseLogo className="h-8 w-8" />}
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setOpen(!open)}
          className="text-white hover:bg-slate-800"
        >
          {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </Button>
      </div>

      <Separator className="bg-slate-700" />

      {/* Main Navigation */}
      <nav className="space-y-1 p-4">
        {mainNavItems.map((item) => (
          <NavLink key={item.href} {...item} open={open} isActive={pathname === item.href} />
        ))}
      </nav>

      <Separator className="bg-slate-700" />

      {/* Business Modules */}
      {open && <div className="px-4 py-2 text-xs font-semibold text-slate-400 uppercase">Modules</div>}
      <nav className="space-y-1 p-4">
        {businessModules.map((item) => (
          <NavLink key={item.href} {...item} open={open} isActive={pathname.startsWith(item.href)} />
        ))}
      </nav>

      <Separator className="bg-slate-700" />

      {/* System */}
      {open && <div className="px-4 py-2 text-xs font-semibold text-slate-400 uppercase">System</div>}
      <nav className="space-y-1 p-4">
        {systemItems.map((item) => (
          <NavLink key={item.href} {...item} open={open} isActive={pathname.startsWith(item.href)} />
        ))}
      </nav>

      <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-slate-700">
        <Button variant="outline" className="w-full text-white border-slate-600 hover:bg-slate-800" asChild>
          <Link href="/api/auth/signout">
            <LogOut className="mr-2 h-4 w-4" />
            {open && 'Sign Out'}
          </Link>
        </Button>
      </div>
    </div>
  );
}

function NavLink({ href, label, icon: Icon, open, isActive }: any) {
  return (
    <Link href={href}>
      <button className={cn(
        'w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors',
        isActive 
          ? 'bg-blue-600 text-white' 
          : 'text-slate-300 hover:bg-slate-800'
      )}>
        <Icon className="h-4 w-4 flex-shrink-0" />
        {open && <span>{label}</span>}
      </button>
    </Link>
  );
}
