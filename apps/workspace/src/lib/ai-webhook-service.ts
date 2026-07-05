export async function fetchBusinessMetrics() {
  return {
    totalUsers: 0,
    activeUsers: 0,
    revenue: 0,
    churnRate: 0,
  };
}

export async function generateAIInsights(_metrics: unknown) {
  return [];
}

export async function sendWebhookNotification(_insights: unknown) {
  return { success: true };
}
