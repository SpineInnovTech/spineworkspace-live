export class BridgeApi {
  constructor(private baseUrl: string, private jwt: string) {}

  private get headers() {
    return {
      'Authorization': `Bearer ${this.jwt}`,
      'Content-Type': 'application/json'
    };
  }

  async getDiscovery() {
    const res = await fetch(`${this.baseUrl}/api/v1/discovery`, { headers: this.headers });
    return res.json();
  }

  async getEntity360(type: string, id: string) {
    const res = await fetch(`${this.baseUrl}/api/v1/entity/${type}/${id}`, { headers: this.headers });
    return res.json();
  }

  async getSignals() {
    const res = await fetch(`${this.baseUrl}/api/v1/signals`, { headers: this.headers });
    return res.json();
  }

  async proposeAction(action: string) {
    const res = await fetch(`${this.baseUrl}/api/v1/twin/propose`, {
      method: 'POST',
      headers: this.headers,
      body: JSON.stringify({ action })
    });
    return res.json();
  }
}
