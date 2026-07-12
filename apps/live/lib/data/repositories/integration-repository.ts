import type { Connection, Connector } from "../types";
import { seedConnections, seedConnectors } from "../seed/connectors";

export interface IntegrationRepository {
  listConnectors(): Promise<Connector[]>;
  getConnector(id: string): Promise<Connector | undefined>;
  listConnections(): Promise<Connection[]>;
  getConnectionByConnector(connectorId: string): Promise<Connection | undefined>;
}

class SeededIntegrationRepository implements IntegrationRepository {
  async listConnectors() {
    return seedConnectors;
  }
  async getConnector(id: string) {
    return seedConnectors.find((c) => c.id === id);
  }
  async listConnections() {
    return seedConnections;
  }
  async getConnectionByConnector(connectorId: string) {
    return seedConnections.find((c) => c.connectorId === connectorId);
  }
}

export const integrationRepository: IntegrationRepository = new SeededIntegrationRepository();
