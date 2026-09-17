resource "aws_secretsmanager_secret" "main" {
  for_each = var.secret_names

  name        = "${var.project_name}-${var.environment}-${each.value}"
  description = "Secret: ${each.value} for ${var.environment}"

  recovery_window_in_days = 7
}

resource "aws_ssm_parameter" "config_prefix" {
  name  = "/${var.project_name}/${var.environment}/config-version"
  type  = "String"
  value = "1"
}
