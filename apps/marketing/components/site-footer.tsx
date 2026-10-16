import { COMPANY_SITE } from "@/lib/product-paths";
import { PRODUCT_NAV } from "@/lib/product-story";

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
          Spine InnovLabs
        </a>{" "}
        product.
      </p>
    </footer>
  );
}
