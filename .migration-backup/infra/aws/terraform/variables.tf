variable "aws_region" {
  type    = string
  default = "ap-southeast-2"
}

variable "environment" {
  type    = string
  default = "dev"
}

variable "project_name" {
  type    = string
  default = "integratewise-live"
}

variable "domain_name" {
  type    = string
  default = "dev.spineworkspace.com"
}

variable "allowed_ssh_cidr" {
  type        = string
  default     = "0.0.0.0/0"
  description = "CIDR block allowed SSH access to the dev box. Restrict to VPN/trusted IP in production."
}

variable "devbox_instance_type" {
  type    = string
  default = "t3.xlarge"
}

variable "ecs_cluster_name" {
  type    = string
  default = "integratewise-dev"
}

variable "fargate_cpu" {
  type    = number
  default = 1024
}

variable "fargate_memory" {
  type    = number
  default = 2048
}
