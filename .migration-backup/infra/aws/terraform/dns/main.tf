# Dev subdomain hosted zone — created in Route53.
# The parent domain (spineworkspace.com) is on Cloudflare DNS.
# After this zone is created, add an NS delegation record in Cloudflare
# for dev.spineworkspace.com pointing to the NS servers output by this module.
resource "aws_route53_zone" "dev" {
  name = var.domain_name

  tags = {
    Name = "${var.project_name}-${var.environment}-dns"
  }
}

resource "aws_route53_record" "wildcard" {
  zone_id = aws_route53_zone.dev.zone_id
  name    = "*.${var.domain_name}"
  type    = "CNAME"
  ttl     = 60
  records = [var.alb_dns_name]
}

resource "aws_route53_record" "root" {
  zone_id = aws_route53_zone.dev.zone_id
  name    = var.domain_name
  type    = "A"

  alias {
    name                   = var.alb_dns_name
    zone_id                = var.alb_zone_id
    evaluate_target_health = true
  }
}
