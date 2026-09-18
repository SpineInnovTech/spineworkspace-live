terraform {
  required_version = ">= 1.7"

  # Use local backend for initial development
  # Switch to S3 backend once the bucket is created
  backend "local" {
    path = "terraform.tfstate"
    workspace_dir = "env:/"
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
