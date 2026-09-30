#!/bin/bash
# bootstrap-devbox.sh — connect to the EC2 dev box via SSM and set up the repo.
# Requires: aws CLI, SSM agent running on the instance, and IAM permissions.
#
# Usage: bash scripts/aws/bootstrap-devbox.sh <instance-id>
set -euo pipefail

INSTANCE_ID="${1:-}"
REGION="${AWS_REGION:-ap-southeast-2}"

if [ -z "$INSTANCE_ID" ]; then
  echo "Usage: $0 <instance-id>"
  echo "Find it with: aws ec2 describe-instances --filters Name=tag:Name,Values=spineworkspace-live-dev-devbox-01 --query 'Reservations[].Instances[].InstanceId' --output text"
  exit 1
fi

echo "Connecting to dev box $INSTANCE_ID via SSM..."

# Start a session
aws ssm start-session \
  --target "$INSTANCE_ID" \
  --region "$REGION"
