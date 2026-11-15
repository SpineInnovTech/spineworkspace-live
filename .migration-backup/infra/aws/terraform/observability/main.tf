resource "aws_cloudwatch_log_group" "services" {
  name              = "/${var.project_name}/${var.environment}/services"
  retention_in_days = 14
}

resource "aws_cloudwatch_log_group" "devbox" {
  name              = "/${var.project_name}/${var.environment}/devbox"
  retention_in_days = 7
}

# Alarms
resource "aws_cloudwatch_metric_alarm" "ecs_web_high_cpu" {
  alarm_name          = "${var.project_name}-${var.environment}-web-high-cpu"
  comparison_operator = "GreaterThanThreshold"
  evaluation_periods  = 3
  metric_name         = "CPUUtilization"
  namespace           = "AWS/ECS"
  period              = 60
  statistic           = "Average"
  threshold           = 85
  alarm_description   = "ECS web service CPU above 85%"

  dimensions = {
    ClusterName = "${var.project_name}-${var.environment}"
    ServiceName = "${var.project_name}-${var.environment}-web"
  }
}

resource "aws_cloudwatch_metric_alarm" "ecs_web_high_memory" {
  alarm_name          = "${var.project_name}-${var.environment}-web-high-memory"
  comparison_operator = "GreaterThanThreshold"
  evaluation_periods  = 3
  metric_name         = "MemoryUtilization"
  namespace           = "AWS/ECS"
  period              = 60
  statistic           = "Average"
  threshold           = 85
  alarm_description   = "ECS web service memory above 85%"

  dimensions = {
    ClusterName = "${var.project_name}-${var.environment}"
    ServiceName = "${var.project_name}-${var.environment}-web"
  }
}

resource "aws_cloudwatch_metric_alarm" "alb_5xx" {
  alarm_name          = "${var.project_name}-${var.environment}-alb-5xx"
  comparison_operator = "GreaterThanThreshold"
  evaluation_periods  = 2
  metric_name         = "HTTPCode_ELB_5XX_Count"
  namespace           = "AWS/ApplicationELB"
  period              = 60
  statistic           = "Sum"
  threshold           = 10
  alarm_description   = "ALB 5xx errors above 10 per minute"
}
