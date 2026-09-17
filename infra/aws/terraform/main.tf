module "network" {
  source       = "./network"
  project_name = var.project_name
  environment  = var.environment
}

module "devbox" {
  source            = "./devbox"
  project_name      = var.project_name
  environment       = var.environment
  vpc_id            = module.network.vpc_id
  subnet_id         = module.network.public_subnet_ids[0]
  instance_type     = var.devbox_instance_type
  allowed_ssh_cidr  = var.allowed_ssh_cidr
  depends_on        = [module.network]
}

module "ecr" {
  source       = "./ecr"
  project_name = var.project_name
  environment  = var.environment
}

module "alb" {
  source       = "./alb"
  project_name = var.project_name
  environment  = var.environment
  vpc_id       = module.network.vpc_id
  subnet_ids   = module.network.public_subnet_ids
}

module "dns" {
  source        = "./dns"
  project_name  = var.project_name
  environment   = var.environment
  domain_name   = var.domain_name
  alb_dns_name  = module.alb.dns_name
  alb_zone_id   = module.alb.zone_id
  depends_on    = [module.alb]
}

module "secrets" {
  source       = "./secrets"
  project_name = var.project_name
  environment  = var.environment
}

module "ecs" {
  source          = "./ecs"
  project_name    = var.project_name
  environment     = var.environment
  cluster_name    = var.ecs_cluster_name
  vpc_id          = module.network.vpc_id
  private_subnets = module.network.private_subnet_ids
  alb_listener_arn = module.alb.listener_arn
  fargate_cpu     = var.fargate_cpu
  fargate_memory  = var.fargate_memory
  region          = var.aws_region
  depends_on      = [module.alb, module.ecr]
}

module "observability" {
  source       = "./observability"
  project_name = var.project_name
  environment  = var.environment
}
