'use client';

import React, { useState } from 'react';
import { ChevronDown, Package, Layers, Code2, GitBranch } from 'lucide-react';

interface Service {
  name: string;
  description: string;
  logo: string;
  path: string;
  dependencies?: string[];
  tech?: string[];
}

interface Package {
  name: string;
  description: string;
  logo?: string;
  path: string;
  type: 'internal' | 'external';
}

const MONOREPO_STRUCTURE = {
  apps: [
    {
      name: 'Platform',
      description: 'Main application built with Next.js',
      logo: 'https://cdn.jsdelivr.net/gh/glincker/thesvg@main/public/icons/nextjs/default.svg',
      path: 'apps/platform',
      dependencies: ['React', 'TypeScript', 'Tailwind CSS'],
      tech: ['Next.js 16', 'React 19', 'TypeScript'],
    },
    {
      name: 'Admin Dashboard',
      description: 'Admin interface for system management',
      logo: 'https://cdn.jsdelivr.net/gh/glincker/thesvg@main/public/icons/react/default.svg',
      path: 'apps/admin',
      dependencies: ['React', 'Redux', 'Material-UI'],
      tech: ['React', 'Redux Toolkit', 'MUI'],
    },
    {
      name: 'Mobile App',
      description: 'React Native mobile application',
      logo: 'https://cdn.jsdelivr.net/gh/glincker/thesvg@main/public/icons/react/default.svg',
      path: 'apps/mobile',
      dependencies: ['React Native', 'Expo', 'Redux'],
      tech: ['React Native', 'Expo', 'TypeScript'],
    },
  ],
  packages: [
    {
      name: 'UI Components',
      description: 'Shared React component library',
      path: 'packages/ui',
      type: 'internal',
    },
    {
      name: 'Utils',
      description: 'Shared utility functions',
      path: 'packages/utils',
      type: 'internal',
    },
    {
      name: 'Types',
      description: 'Shared TypeScript types and interfaces',
      path: 'packages/types',
      type: 'internal',
    },
    {
      name: 'API Client',
      description: 'API communication layer',
      path: 'packages/api-client',
      type: 'internal',
    },
    {
      name: 'State Management',
      description: 'Redux store configuration',
      path: 'packages/store',
      type: 'internal',
    },
  ],
  services: [
    {
      name: 'Auth Service',
      description: 'Authentication & authorization',
      logo: 'https://cdn.jsdelivr.net/gh/glincker/thesvg@main/public/icons/clerk/default.svg',
      path: 'services/auth',
      tech: ['Clerk', 'JWT', 'OAuth'],
    },
    {
      name: 'Database',
      description: 'PostgreSQL with Prisma ORM',
      logo: 'https://cdn.jsdelivr.net/gh/glincker/thesvg@main/public/icons/postgresql/default.svg',
      path: 'services/database',
      tech: ['PostgreSQL', 'Prisma', 'neon'],
    },
    {
      name: 'Cache Layer',
      description: 'Redis caching system',
      logo: 'https://cdn.jsdelivr.net/gh/glincker/thesvg@main/public/icons/redis/default.svg',
      path: 'services/cache',
      tech: ['Redis', 'Upstash'],
    },
    {
      name: 'API Gateway',
      description: 'Express.js API server',
      logo: 'https://cdn.jsdelivr.net/gh/glincker/thesvg@main/public/icons/express/default.svg',
      path: 'services/api',
      tech: ['Express', 'Node.js', 'TypeScript'],
    },
    {
      name: 'Storage',
      description: 'File storage & CDN',
      logo: 'https://cdn.jsdelivr.net/gh/glincker/thesvg@main/public/icons/vercel-blob/default.svg',
      path: 'services/storage',
      tech: ['Vercel Blob', 'S3-compatible'],
    },
  ],
};

const CollapsibleSection: React.FC<{
  title: string;
  icon: React.ReactNode;
  children: React.ReactNode;
  defaultOpen?: boolean;
}> = ({ title, icon, children, defaultOpen = true }) => {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <div className="mb-8">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center gap-3 px-4 py-3 rounded-lg bg-gradient-to-r from-slate-700 to-slate-600 hover:from-slate-600 hover:to-slate-500 transition-all duration-200 group"
      >
        <div className="text-blue-400 group-hover:text-blue-300 transition-colors">{icon}</div>
        <h2 className="text-lg font-semibold text-white flex-1 text-left">{title}</h2>
        <ChevronDown
          size={20}
          className={`text-slate-300 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`}
        />
      </button>

      {isOpen && <div className="mt-4 space-y-4">{children}</div>}
    </div>
  );
};

const ServiceCard: React.FC<{ service: Service }> = ({ service }) => (
  <div className="bg-slate-800 rounded-lg p-4 border border-slate-700 hover:border-blue-500 hover:bg-slate-750 transition-all duration-200 group">
    <div className="flex items-start gap-4">
      {service.logo && (
        <div className="flex-shrink-0">
          <img
            src={service.logo}
            alt={service.name}
            className="w-12 h-12 opacity-80 group-hover:opacity-100 transition-opacity"
            onError={(e) => {
              (e.target as HTMLImageElement).src =
                'https://via.placeholder.com/48?text=' + service.name.charAt(0);
            }}
          />
        </div>
      )}
      <div className="flex-1">
        <h3 className="text-sm font-semibold text-white">{service.name}</h3>
        <p className="text-xs text-slate-400 mt-1">{service.description}</p>
        <p className="text-xs text-slate-500 mt-2 font-mono">{service.path}</p>
        {service.tech && (
          <div className="flex flex-wrap gap-2 mt-3">
            {service.tech.map((tech) => (
              <span
                key={tech}
                className="inline-block px-2 py-1 bg-slate-700 rounded text-xs text-blue-300 border border-blue-500 border-opacity-30"
              >
                {tech}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  </div>
);

const PackageCard: React.FC<{ pkg: Package }> = ({ pkg }) => (
  <div className="bg-slate-800 rounded-lg p-4 border border-slate-700 hover:border-emerald-500 hover:bg-slate-750 transition-all duration-200">
    <div className="flex items-center justify-between mb-2">
      <h3 className="text-sm font-semibold text-white">{pkg.name}</h3>
      <span
        className={`text-xs px-2 py-1 rounded-full ${
          pkg.type === 'internal'
            ? 'bg-emerald-500 bg-opacity-20 text-emerald-300 border border-emerald-500 border-opacity-30'
            : 'bg-amber-500 bg-opacity-20 text-amber-300 border border-amber-500 border-opacity-30'
        }`}
      >
        {pkg.type}
      </span>
    </div>
    <p className="text-xs text-slate-400">{pkg.description}</p>
    <p className="text-xs text-slate-500 mt-2 font-mono">{pkg.path}</p>
  </div>
);

export const MonorepoVisualizer: React.FC = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-6 md:p-10">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-12">
          <div className="flex items-center gap-3 mb-4">
            <GitBranch className="w-10 h-10 text-blue-400" />
            <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-blue-400 via-emerald-400 to-blue-400 bg-clip-text text-transparent">
              Monorepo Architecture
            </h1>
          </div>
          <p className="text-slate-400 text-lg max-w-2xl">
            Complete visualization of the platform&apos;s microservices, packages, and applications
          </p>
        </div>

        {/* Applications Section */}
        <CollapsibleSection
          title="Applications"
          icon={<Code2 size={24} />}
          defaultOpen={true}
        >
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {MONOREPO_STRUCTURE.apps.map((app) => (
              <ServiceCard key={app.name} service={app} />
            ))}
          </div>
        </CollapsibleSection>

        {/* Services Section */}
        <CollapsibleSection
          title="Services & Infrastructure"
          icon={<Layers size={24} />}
          defaultOpen={true}
        >
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {MONOREPO_STRUCTURE.services.map((service) => (
              <ServiceCard key={service.name} service={service} />
            ))}
          </div>
        </CollapsibleSection>

        {/* Packages Section */}
        <CollapsibleSection
          title="Shared Packages"
          icon={<Package size={24} />}
          defaultOpen={true}
        >
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {MONOREPO_STRUCTURE.packages.map((pkg) => (
              <PackageCard key={pkg.name} pkg={pkg} />
            ))}
          </div>
        </CollapsibleSection>

        {/* Architecture Overview */}
        <div className="mt-12 bg-slate-800 rounded-lg p-8 border border-slate-700">
          <h2 className="text-xl font-semibold text-white mb-6 flex items-center gap-2">
            <span className="w-2 h-2 bg-blue-400 rounded-full"></span>
            Architecture Overview
          </h2>
          <div className="grid md:grid-cols-2 gap-8">
            <div>
              <h3 className="text-sm font-semibold text-emerald-400 mb-3 uppercase tracking-wide">
                Frontend Layer
              </h3>
              <ul className="space-y-2 text-sm text-slate-300">
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full"></span>
                  Next.js 16 with React 19
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full"></span>
                  TypeScript for type safety
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full"></span>
                  Tailwind CSS styling
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full"></span>
                  React Native for mobile
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-blue-400 mb-3 uppercase tracking-wide">
                Backend Layer
              </h3>
              <ul className="space-y-2 text-sm text-slate-300">
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 bg-blue-400 rounded-full"></span>
                  Express.js API Gateway
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 bg-blue-400 rounded-full"></span>
                  PostgreSQL with Prisma ORM
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 bg-blue-400 rounded-full"></span>
                  Redis caching layer
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 bg-blue-400 rounded-full"></span>
                  Clerk authentication
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Dependencies Graph */}
        <div className="mt-8 bg-slate-800 rounded-lg p-8 border border-slate-700">
          <h2 className="text-xl font-semibold text-white mb-6 flex items-center gap-2">
            <span className="w-2 h-2 bg-amber-400 rounded-full"></span>
            Key Dependencies
          </h2>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              { category: 'Runtime', items: ['Node.js 20+', 'TypeScript 5', 'pnpm'] },
              {
                category: 'Frontend',
                items: ['React 19', 'Next.js 16', 'Tailwind CSS', 'Shadcn/ui'],
              },
              {
                category: 'Backend',
                items: ['Express', 'Prisma', 'PostgreSQL', 'Redis', 'Clerk'],
              },
            ].map((dep) => (
              <div key={dep.category}>
                <h3 className="text-sm font-semibold text-amber-400 mb-3 uppercase tracking-wide">
                  {dep.category}
                </h3>
                <ul className="space-y-2">
                  {dep.items.map((item) => (
                    <li
                      key={item}
                      className="text-sm text-slate-300 bg-slate-700 bg-opacity-40 px-3 py-2 rounded border border-slate-600"
                    >
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
