export class IntegrateWiseClient {
  constructor(private gatewayUrl: string, private jwt: string) {}

  async getDiscovery() {
    const res = await fetch(`${this.gatewayUrl}/api/v1/discovery`, {
      headers: { 'Authorization': `Bearer ${this.jwt}` }
    });
    return res.json();
  }

  async invokeCapability(capability: string, params: Record<string, any>) {
    const res = await fetch(`${this.gatewayUrl}/api/v1/invoke/${capability}`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${this.jwt}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(params)
    });
    return res.json();
  }
}
