import { COMPANY_SITE } from "@/lib/product-paths";
import { PRODUCT_NAV } from "@/lib/product-story";
import { MARKETING_POSITIONING } from "@/lib/marketing-positioning";

export function SiteFooter() {
  return (
    <footer className="ws-footer">
      <nav className="ws-footer-links" aria-label="Product">
        {PRODUCT_NAV.map((item) => (
          <a key={item.href} href={item.href}>
            {item.label}
          </a>
        ))}
      </nav>
      <p>
        SpineWorkspace is a{" "}
        <a href={COMPANY_SITE} rel="noopener noreferrer">
          {MARKETING_POSITIONING.companyName}
        </a>{" "}
        product.
      </p>
      <p style={{ marginTop: "0.25rem", fontSize: "0.8125rem", opacity: 0.85 }}>
        &copy; {new Date().getFullYear()} {MARKETING_POSITIONING.legalEntity}. All rights reserved.
      </p>
    </footer>
  );
}
