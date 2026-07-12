export function getSession() {
  return Promise.resolve({
    user: {
      id: "stub-user",
      email: "stub@example.com",
      name: "Stub User",
      role: "member",
    },
  });
}

export function computeNextTarget(_session: unknown, _params: unknown) {
  return "/dashboard";
}
