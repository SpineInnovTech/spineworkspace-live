#!/bin/bash
# Dev box bootstrap — runs on first boot via cloud-init.
# Installs Node, pnpm, Python, Docker, GitHub CLI, AWS CLI, and coding tools.

set -euo pipefail

export DEBIAN_FRONTEND=noninteractive

# ─── Base packages ──────────────────────────────────────────────────────────
apt-get update
apt-get install -y curl git build-essential unzip jq ca-certificates gnupg lsof htop

# ─── Node.js 22 LTS ──────────────────────────────────────────────────────────
curl -fsSL https://deb.nodesource.com/setup_22.x | bash -
apt-get install -y nodejs

# ─── pnpm ────────────────────────────────────────────────────────────────────
npm install -g pnpm@10.4.1

# ─── Python 3.12 ─────────────────────────────────────────────────────────────
apt-get install -y python3 python3-pip python3-venv
ln -sf /usr/bin/python3 /usr/local/bin/python || true

# ─── Docker ──────────────────────────────────────────────────────────────────
curl -fsSL https://get.docker.com | bash
usermod -aG docker ubuntu
systemctl enable docker
systemctl start docker

# ─── AWS CLI v2 ───────────────────────────────────────────────────────────────
curl -sL "https://awscli.amazonaws.com/awscli-exe-linux-x86_64.zip" -o /tmp/awscliv2.zip
unzip -q /tmp/awscliv2.zip -d /tmp
/tmp/aws/install
rm -rf /tmp/aws /tmp/awscliv2.zip

# ─── GitHub CLI ──────────────────────────────────────────────────────────────
curl -fsSL https://cli.github.com/packages/githubcli-archive-keyring.gpg | \
  dd of=/usr/share/keyrings/githubcli-archive-keyring.gpg
chmod go+r /usr/share/keyrings/githubcli-archive-keyring.gpg
echo "deb [arch=$(dpkg --print-architecture) signed-by=/usr/share/keyrings/githubcli-archive-keyring.gpg] https://cli.github.com/packages stable main" | \
  tee /etc/apt/sources.list.d/github-cli.list > /dev/null
apt-get update
apt-get install -y gh

# ─── Terraform ───────────────────────────────────────────────────────────────
curl -fsSL "https://releases.hashicorp.com/terraform/1.9.8/terraform_1.9.8_linux_amd64.zip" -o /tmp/tf.zip
unzip -o /tmp/tf.zip -d /usr/local/bin
rm /tmp/tf.zip

# ─── Workspace ───────────────────────────────────────────────────────────────
mkdir -p /workspace
chown -R ubuntu:ubuntu /workspace

# ─── Clone repo (requires gh auth or SSH key set up separately) ──────────────
sudo -u ubuntu bash -c '
  cd /workspace
  if [ ! -d spineworkspace-live ]; then
    git clone https://github.com/spineworkspace/spineworkspace-live.git 2>/dev/null || echo "Clone pending — run gh auth login first"
  fi
  if [ -d spineworkspace-live ]; then
    cd spineworkspace-live
    pnpm install --frozen-lockfile 2>/dev/null || echo "pnpm install pending — run after clone"
  fi
'

echo "Dev box bootstrap complete. SSH in and run: cd /workspace/spineworkspace-live"
