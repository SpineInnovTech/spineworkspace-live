#!/usr/bin/env node
/**
 * Local Figma MCP Server
 * Uses Figma REST API directly
 */

const { Server } = require('@modelcontextprotocol/sdk/server/index.js');
const { StdioServerTransport } = require('@modelcontextprotocol/sdk/server/stdio.js');
const { CallToolRequestSchema, ListToolsRequestSchema } = require('@modelcontextprotocol/sdk/types.js');

const FIGMA_TOKEN = process.env.FIGMA_OAUTH_TOKEN || process.env.FIGMA_TOKEN;

class FigmaMCPServer {
  constructor() {
    this.server = new Server(
      { name: 'figma-local-mcp', version: '1.0.0' },
      { capabilities: { tools: {} } }
    );
    this.setupHandlers();
  }

  setupHandlers() {
    this.server.setRequestHandler(ListToolsRequestSchema, async () => ({
      tools: [
        {
          name: 'figma_get_file',
          description: 'Get Figma file metadata and nodes',
          inputSchema: {
            type: 'object',
            properties: {
              fileKey: { type: 'string', description: 'Figma file key' },
              nodeId: { type: 'string', description: 'Optional node ID' }
            },
            required: ['fileKey']
          }
        },
        {
          name: 'figma_get_images',
          description: 'Get image URLs for nodes',
          inputSchema: {
            type: 'object',
            properties: {
              fileKey: { type: 'string' },
              nodeIds: { type: 'array', items: { type: 'string' } }
            },
            required: ['fileKey', 'nodeIds']
          }
        }
      ]
    }));

    this.server.setRequestHandler(CallToolRequestSchema, async (request) => {
      const { name, arguments: args } = request.params;
      
      if (name === 'figma_get_file') {
        const url = args.nodeId 
          ? `https://api.figma.com/v1/files/${args.fileKey}/nodes?ids=${args.nodeId}`
          : `https://api.figma.com/v1/files/${args.fileKey}`;
        
        const res = await fetch(url, {
          headers: { 'X-Figma-Token': FIGMA_TOKEN }
        });
        const data = await res.json();
        return { content: [{ type: 'text', text: JSON.stringify(data, null, 2) }] };
      }
      
      throw new Error(`Unknown tool: ${name}`);
    });
  }

  async run() {
    const transport = new StdioServerTransport();
    await this.server.connect(transport);
    console.error('Figma MCP server running on stdio');
  }
}

new FigmaMCPServer().run().catch(console.error);
