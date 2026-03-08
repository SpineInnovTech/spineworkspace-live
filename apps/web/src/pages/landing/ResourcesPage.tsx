import { ArrowRight, BookOpen, Code2, FileText, Newspaper, PlayCircle, Sparkles, TerminalSquare } from 'lucide-react';
import { Link } from 'react-router';
import Navigation from '@/components/landing/sections/Navigation';
import Footer from '@/components/landing/sections/Footer';

const resourceCards = [
  {
    title: 'Documentation',
    description: 'Guides for setup, architecture, integrations, and operations.',
    icon: BookOpen,
    href: '/documentation',
    cta: 'Browse docs',
  },
  {
    title: 'API Reference',
    description: 'Gateway contracts, request headers, and route-level examples.',
    icon: Code2,
    href: '/api-reference',
    cta: 'View API docs',
  },
  {
    title: 'Changelog',
    description: 'Release updates across landing, app workspace, and services.',
    icon: TerminalSquare,
    href: '/changelog',
    cta: 'See updates',
  },
  {
    title: 'Community',
    description: 'Connect with operators building role-specific cognitive workflows.',
    icon: Sparkles,
    href: '/community',
    cta: 'Join community',
  },
  {
    title: 'Support',
    description: 'Troubleshooting guides and support channels for your team.',
    icon: FileText,
    href: '/support',
    cta: 'Get help',
  },
  {
    title: 'Status',
    description: 'Service uptime and incident reports for all core systems.',
    icon: Newspaper,
    href: '/status',
    cta: 'View status',
  },
];

const featuredPosts = [
  {
    tag: 'Product',
    title: 'Introducing the Universal Data Spine',
    excerpt: 'How our 8-stage mandatory pipeline normalizes data from 200+ tools into one coherent entity graph.',
    date: 'Feb 10, 2026',
    readTime: '8 min read',
    href: '/blog/universal-data-spine',
  },
  {
    tag: 'Engineering',
    title: 'Human-in-the-Loop at scale',
    excerpt: 'How we built approval workflows that keep AI fast while humans stay in control.',
    date: 'Feb 6, 2026',
    readTime: '6 min read',
    href: '/blog/human-in-the-loop',
  },
  {
    tag: 'Strategy',
    title: 'Sector-aware, sector-agnostic platforms',
    excerpt: 'Why modern B2B systems should adapt to industry context without rebuilding core architecture.',
    date: 'Jan 28, 2026',
    readTime: '5 min read',
    href: '/blog/sector-agnostic-platforms',
  },
];

const recentPosts = [
  { title: '7 AI agents, zero auto-execution: our design philosophy', tag: 'Product', date: 'Jan 22, 2026', href: '/blog/ai-agents-design' },
  { title: 'From 5 dashboards to 1: a RevOps migration story', tag: 'Case Study', date: 'Jan 18, 2026', href: '/blog/revops-migration' },
  { title: 'Dual-loop learning: how IntegrateWise gets smarter', tag: 'Engineering', date: 'Jan 14, 2026', href: '/blog/dual-loop-learning' },
  { title: 'Set up your first department hub in under 10 minutes', tag: 'Tutorial', date: 'Jan 10, 2026', href: '/blog/setup-department-hub' },
];

const ResourcesPage = () => {
  return (
    <div className="min-h-screen bg-iw-bg text-iw-text">
      <Navigation />
      <main className="pt-28 pb-20 px-6 lg:px-12">
        <section className="max-w-5xl mx-auto text-center mb-14">
          <span className="font-mono text-xs tracking-[0.2em] text-iw-accent uppercase">
            Resources
          </span>
          <h1 className="mt-6 font-display font-bold text-4xl lg:text-5xl">
            Learn, build, and scale
            <span className="text-iw-accent"> with IntegrateWise</span>
          </h1>
          <p className="mt-5 text-lg text-iw-text-secondary max-w-2xl mx-auto">
            Everything your team needs to implement, operate, and evolve your unified workspace.
          </p>
        </section>

        <section className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {resourceCards.map((card) => {
            const Icon = card.icon;
            return (
              <a
                key={card.title}
                href={card.href}
                className="glass-card border border-white/10 rounded-xl p-6 hover:border-iw-accent/40 transition-colors"
              >
                <div className="w-10 h-10 rounded-lg bg-iw-accent/20 flex items-center justify-center mb-4">
                  <Icon className="w-5 h-5 text-iw-accent" />
                </div>
                <h2 className="font-display font-semibold text-xl">{card.title}</h2>
                <p className="mt-2 text-sm text-iw-text-secondary">{card.description}</p>
                <div className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-iw-accent">
                  {card.cta}
                  <ArrowRight className="w-4 h-4" />
                </div>
              </a>
            );
          })}
        </section>

        <section className="max-w-6xl mx-auto mt-16">
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-display font-bold text-2xl">Featured reads</h2>
            <Link to="/blog" className="text-sm font-semibold text-iw-accent hover:underline">View all</Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {featuredPosts.map((post) => (
              <Link
                key={post.title}
                to={post.href}
                className="glass-card border border-white/10 rounded-xl p-6 hover:border-iw-accent/40 transition-colors relative group"
              >
                <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity">
                  <span className="px-2 py-1 rounded-full bg-iw-accent/20 text-iw-accent text-[10px] font-semibold">
                    Coming Soon
                  </span>
                </div>
                <div className="flex items-center gap-2 mb-3">
                  <span className="px-2 py-0.5 rounded-full bg-iw-accent/20 text-iw-accent text-xs font-semibold">
                    {post.tag}
                  </span>
                  <span className="text-xs text-iw-text-secondary">{post.date}</span>
                </div>
                <h3 className="font-semibold text-lg">{post.title}</h3>
                <p className="mt-2 text-sm text-iw-text-secondary">{post.excerpt}</p>
                <div className="mt-3 text-xs text-iw-text-secondary">{post.readTime}</div>
              </Link>
            ))}
          </div>
        </section>

        <section className="max-w-4xl mx-auto mt-16">
          <h3 className="font-display font-bold text-xl mb-4">Recent articles</h3>
          <div className="rounded-xl border border-white/10 overflow-hidden">
            {recentPosts.map((post) => (
              <Link
                key={post.title}
                to={post.href}
                className="flex items-center justify-between gap-4 px-5 py-4 border-b border-white/10 last:border-b-0 hover:bg-white/5 transition-colors group"
              >
                <div className="flex items-center gap-3">
                  <span className="px-2 py-0.5 rounded-full bg-white/10 text-xs text-iw-text-secondary">{post.tag}</span>
                  <span className="text-sm">{post.title}</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="px-2 py-0.5 rounded-full bg-iw-accent/10 text-iw-accent text-[10px] font-semibold opacity-0 group-hover:opacity-100 transition-opacity">
                    Soon
                  </span>
                  <span className="text-xs text-iw-text-secondary">{post.date}</span>
                </div>
              </Link>
            ))}
          </div>
        </section>

        <section className="max-w-4xl mx-auto mt-16 rounded-2xl border border-white/10 bg-white/5 p-8 text-center">
          <h3 className="font-display font-bold text-2xl">Need a guided implementation?</h3>
          <p className="mt-3 text-iw-text-secondary">
            Book a walkthrough for your team and we will map the right product flow for your domain.
          </p>
          <a
            href="/contact"
            className="mt-6 inline-flex items-center gap-2 bg-iw-accent text-iw-bg px-5 py-2.5 rounded-lg font-semibold hover:bg-iw-accent/90 transition-colors"
          >
            Book a demo
            <PlayCircle className="w-4 h-4" />
          </a>
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default ResourcesPage;
