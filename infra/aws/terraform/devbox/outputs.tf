output "instance_id" {
  value = aws_instance.devbox.id
}

output "public_ip" {
  value = aws_instance.devbox.public_ip
}

output "role_name" {
  value = aws_iam_role.devbox.name
}
