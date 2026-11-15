output "arn_map" {
  value = { for k, v in aws_secretsmanager_secret.main : k => v.arn }
}
