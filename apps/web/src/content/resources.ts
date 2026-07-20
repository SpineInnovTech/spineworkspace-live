export const resourcesContent = {
  badge: "RESOURCES",
  headline: "Learn, build, and scale.",
  subheadline: "Everything educational for operators and engineers.",
  items: [
    { title: "Blog", description: "Insights, strategies, and best practices.", href: "/blog" },
    { title: "Documentation", description: "Platform guides and API references.", href: "/docs" },
    {
      title: "Architecture",
      description: "Platform design and integration patterns.",
      href: "/platform",
    },
    {
      title: "Portfolio",
      description: "Case studies and reference implementations.",
      href: "/portfolio",
    },
    {
      title: "Changelog",
      description: "Releases, connectors, and platform updates.",
      href: "/changelog",
    },
    { title: "Videos", description: "Walkthroughs, demos, and tutorials." },
    { title: "Academy", description: "Courses for operators and admins." },
    {
      title: "Release Notes",
      description: "Versioned platform change history.",
      href: "/changelog",
    },
  ] as { title: string; description: string; href?: string }[],
};
