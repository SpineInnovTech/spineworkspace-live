import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const FAQS = [
  {
    q: "Who is IntegrateWise for?",
    a: "RevOps, BizOps, Customer Success, and Operations teams who use multiple tools and need one source of truth.",
  },
  {
    q: "How is it different from Zapier?",
    a: "Zapier moves data between apps. IntegrateWise builds a shared understanding—connecting context, surfacing insights, and suggesting actions with human approval.",
  },
  {
    q: "Is data safe?",
    a: "Yes. We use encryption, role-based access, audit trails, and human-in-the-loop approvals. Your data stays in your tools; we orchestrate, not store.",
  },
  {
    q: "What happens in a demo?",
    a: "We show your stack connected in one workspace, with live signals and suggested actions. No commitment required.",
  },
  {
    q: "Commitment requirements?",
    a: "We offer flexible plans. Book a demo to discuss your use case and get a tailored proposal.",
  },
];

export function FAQSection() {
  return (
    <section className="py-16 md:py-24 bg-muted/30">
      <div className="container mx-auto px-4 max-w-2xl">
        <h2 className="text-3xl font-bold text-center text-foreground mb-10">
          FAQ
        </h2>
        <Accordion type="single" collapsible className="w-full">
          {FAQS.map(({ q, a }) => (
            <AccordionItem key={q} value={q}>
              <AccordionTrigger className="text-left">{q}</AccordionTrigger>
              <AccordionContent className="text-muted-foreground">{a}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
}
