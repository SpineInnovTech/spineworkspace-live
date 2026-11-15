#!/bin/bash
set -e

# Terraform AWS Dev Infrastructure - Init and Plan Script
# Run this from infra/aws/terraform/ directory on your Mac

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

# Step 1: Verify AWS credentials
echo "Step 1/4: Verifying AWS credentials..."
if ! aws sts get-caller-identity --profile spineworkspace --region ap-southeast-2 > /dev/null 2>&1; then
    echo "ERROR: AWS credentials not found. Please run:"
    echo "  aws login --region ap-southeast-2 --profile spineworkspace"
    exit 1
fi
aws sts get-caller-identity --profile spineworkspace --region ap-southeast-2

# Step 2: Initialize Terraform
echo ""
echo "Step 2/4: Initializing Terraform with S3 backend..."
cd "$SCRIPT_DIR"
terraform init

# Step 3: Validate configuration
echo ""
echo "Step 3/4: Validating configuration..."
terraform validate

# Step 4: Generate plan
echo ""
echo "Step 4/4: Generating execution plan..."
terraform plan -out=tf.plan

echo ""
echo "=========================================="
echo "Terraform plan complete!"
echo ""
echo "To apply the infrastructure, run:"
echo "  terraform apply tf.plan"
echo ""
echo "Or to apply directly without review:"
echo "  terraform apply"
echo "=========================================="
