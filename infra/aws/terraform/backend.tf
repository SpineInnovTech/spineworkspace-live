terraform {
  required_version = ">= 1.7"

  backend "s3" {
    bucket         = "iw-terraform-state-365593748264"
    key            = "integratewise-live/dev/terraform.tfstate"
    region         = "ap-southeast-2"
    encrypt        = true
    dynamodb_table = "terraform-lock-365593748264"
  }

  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.80"
    }
  }
}

provider "aws" {
  region = var.aws_region

  default_tags {
    tags = {
      Project     = "integratewise-live"
      Environment = var.environment
      ManagedBy   = "terraform"
    }
  }
}
