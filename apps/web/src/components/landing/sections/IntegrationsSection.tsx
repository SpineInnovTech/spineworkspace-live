import { useRef, useLayoutEffect } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { 
  Database, 
  MessageSquare, 
  FileText, 
  Workflow,
  Cloud,
  Headphones,
  LayoutGrid,
  Mail
} from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

interface IntegrationsSectionProps {
  className?: string;
}

const IntegrationsSection = ({ className = '' }: IntegrationsSectionProps) => {
  const sectionRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        headerRef.current,
        { y: 40, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.6,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: headerRef.current,
            start: 'top 80%',
            toggleActions: 'play none none reverse',
          },
        }
      );

      gsap.fromTo(
        gridRef.current?.children || [],
        { y: 30, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          stagger: 0.05,
          duration: 0.5,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: gridRef.current,
            start: 'top 85%',
            toggleActions: 'play none none reverse',
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const integrations = [
    { name: 'HubSpot', icon: Database, category: 'CRM', color: 'text-orange-400' },
    { name: 'Salesforce', icon: Cloud, category: 'CRM', color: 'text-blue-400' },
    { name: 'Slack', icon: MessageSquare, category: 'Messaging', color: 'text-purple-400' },
    { name: 'Notion', icon: FileText, category: 'Docs', color: 'text-white' },
    { name: 'Zapier', icon: Workflow, category: 'Automation', color: 'text-orange-500' },
    { name: 'Gmail', icon: Mail, category: 'Email', color: 'text-red-400' },
    { name: 'Zendesk', icon: Headphones, category: 'Support', color: 'text-green-400' },
    { name: 'Asana', icon: LayoutGrid, category: 'Project', color: 'text-pink-400' },
  ];

  const categories = ['CRM', 'ERP', 'Messaging', 'Docs', 'Support', 'Data Warehouse'];

  return (
    <section
      ref={sectionRef}
      id="integrations"
      className={`relative bg-iw-bg py-20 lg:py-28 border-t border-white/5 ${className}`}
    >
      <div className="w-full px-6 lg:px-12">
        {/* Header */}
        <div ref={headerRef} className="text-center mb-12">
          <span className="font-mono text-xs tracking-[0.2em] text-iw-accent uppercase">
            Works With Your Stack
          </span>
          <h2 className="mt-5 font-display font-bold text-3xl text-iw-text">
            Connect the tools you already use
          </h2>
          <p className="mt-3 text-iw-text-secondary max-w-xl mx-auto">
            50+ native integrations. If we don't have it, our API connects anything with a webhook.
          </p>
        </div>

        {/* Integration logos */}
        <div ref={gridRef} className="max-w-4xl mx-auto">
          <div className="grid grid-cols-4 sm:grid-cols-8 gap-4 mb-12">
            {integrations.map((integration) => (
              <div
                key={integration.name}
                className="flex flex-col items-center gap-2 p-4 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 transition-colors"
              >
                <div className={`p-2 rounded-lg bg-white/5 ${integration.color}`}>
                  <integration.icon className="w-5 h-5" />
                </div>
                <span className="text-[10px] text-iw-text-secondary text-center leading-tight">
                  {integration.name}
                </span>
              </div>
            ))}
          </div>

          {/* Categories */}
          <div className="flex flex-wrap justify-center gap-3">
            {categories.map((category) => (
              <span
                key={category}
                className="px-4 py-2 rounded-full bg-white/5 border border-white/10 text-sm text-iw-text-secondary"
              >
                {category}
              </span>
            ))}
            <span className="px-4 py-2 rounded-full bg-iw-accent/10 border border-iw-accent/30 text-sm text-iw-accent">
              +50 more
            </span>
          </div>
        </div>

        {/* Setup note */}
        <p className="mt-10 text-center text-sm text-iw-text-secondary/70">
          Most integrations connect in under 5 minutes. No engineering required.
        </p>
      </div>
    </section>
  );
};

export default IntegrationsSection;
