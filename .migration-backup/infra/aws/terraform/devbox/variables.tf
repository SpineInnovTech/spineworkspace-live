variable "project_name" {
  type = string
}

variable "environment" {
  type = string
}

variable "vpc_id" {
  type = string
}

variable "subnet_id" {
  type = string
}

variable "instance_type" {
  type    = string
  default = "t3.xlarge"
}

variable "allowed_ssh_cidr" {
  type    = string
  default = "0.0.0.0/0"
}
