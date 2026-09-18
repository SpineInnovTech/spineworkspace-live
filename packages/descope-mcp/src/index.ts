/**
 * Descope MCP Server for IntegrateWise
 * Provides authentication and authorization capabilities via Model Context Protocol
 */

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { CallToolRequestSchema, ListToolsRequestSchema } from '@modelcontextprotocol/sdk/types.js';
import { DescopeClient } from '@descope/node-sdk';
import { z } from 'zod';

// Configuration schema
const ServerConfigSchema = z.object({
  projectId: z.string().optional().default(process.env.DESCOPE_PROJECT_ID || 'default'),
  apiKey: z.string().default(process.env.DESCOPE_API_KEY!),
  baseUrl: z.string().optional().default(process.env.DESCOPE_BASE_URL || 'https://api.descope.com'),
});

type ServerConfig = z.infer<typeof ServerConfigSchema>;

// Initialize Descope client
function getDescopeClient(config: ServerConfig): DescopeClient {
  return new DescopeClient({
    projectId: config.projectId,
    apiKey: config.apiKey,
    baseUrl: config.baseUrl,
  });
}

// MCP Tool: Sign up a user
const signUpTool = {
  name: 'descope_sign_up',
  description: 'Create a new user account',
  inputSchema: {
    type: 'object',
    properties: {
      email: { type: 'string', description: 'User email address' },
      password: { type: 'string', description: 'User password' },
      name: { type: 'string', description: 'User display name', optional: true },
      phone: { type: 'string', description: 'User phone number', optional: true },
      givenName: { type: 'string', description: 'User first name', optional: true },
      middleName: { type: 'string', description: 'User middle name', optional: true },
      familyName: { type: 'string', description: 'User last name', optional: true },
    },
    required: ['email', 'password'],
  },
  handler: async (request: CallToolRequestSchema) => {
    const config = ServerConfigSchema.parse(request.context?.serverConfig || {});
    const client = getDescopeClient(config);
    
    const { email, password, ...userData } = request.args;
    
    try {
      const response = await client.management.user.create(
        config.projectId,
        email,
        password,
        userData
      );
      
      return {
        content: [{ type: 'text', text: JSON.stringify(response, null, 2) }],
        isError: false,
      };
    } catch (error: any) {
      return {
        content: [{ type: 'text', text: `Error: ${error.message}` }],
        isError: true,
      };
    }
  },
};

// MCP Tool: Sign in
const signInTool = {
  name: 'descope_sign_in',
  description: 'Authenticate a user and get a session token',
  inputSchema: {
    type: 'object',
    properties: {
      email: { type: 'string', description: 'User email' },
      password: { type: 'string', description: 'User password' },
      method: { type: 'string', description: 'Authentication method', enum: ['otp', 'password', 'magiclink'], default: 'password' },
    },
    required: ['email', 'password'],
  },
  handler: async (request: CallToolRequestSchema) => {
    const config = ServerConfigSchema.parse(request.context?.serverConfig || {});
    const client = getDescopeClient(config);
    
    const { email, password, method } = request.args;
    
    try {
      const response = await client.authentication.signIn(
        method as any,
        { email, password }
      );
      
      return {
        content: [{ type: 'text', text: JSON.stringify(response, null, 2) }],
        isError: false,
      };
    } catch (error: any) {
      return {
        content: [{ type: 'text', text: `Error: ${error.message}` }],
        isError: true,
      };
    }
  },
};

// MCP Tool: Validate session
const validateSessionTool = {
  name: 'descope_validate_session',
  description: 'Validate a user session token',
  inputSchema: {
    type: 'object',
    properties: {
      token: { type: 'string', description: 'Session token to validate' },
    },
    required: ['token'],
  },
  handler: async (request: CallToolRequestSchema) => {
    const config = ServerConfigSchema.parse(request.context?.serverConfig || {});
    const client = getDescopeClient(config);
    
    try {
      const response = await client.authentication.validateSession(request.args.token);
      
      return {
        content: [{ type: 'text', text: JSON.stringify(response, null, 2) }],
        isError: false,
      };
    } catch (error: any) {
      return {
        content: [{ type: 'text', text: `Error: ${error.message}` }],
        isError: true,
      };
    }
  },
};

// MCP Tool: List users
const listUsersTool = {
  name: 'descope_list_users',
  description: 'List all users in the project',
  inputSchema: {
    type: 'object',
    properties: {
      limit: { type: 'number', description: 'Maximum number of users to return', default: 100 },
      page: { type: 'number', description: 'Page number', default: 1 },
    },
  },
  handler: async (request: CallToolRequestSchema) => {
    const config = ServerConfigSchema.parse(request.context?.serverConfig || {});
    const client = getDescopeClient(config);
    
    const { limit, page } = request.args;
    
    try {
      const response = await client.management.user.list(config.projectId, {
        limit: limit || 100,
        page: page || 1,
      });
      
      return {
        content: [{ type: 'text', text: JSON.stringify(response, null, 2) }],
        isError: false,
      };
    } catch (error: any) {
      return {
        content: [{ type: 'text', text: `Error: ${error.message}` }],
        isError: true,
      };
    }
  },
};

// MCP Tool: Get user
const getUserTool = {
  name: 'descope_get_user',
  description: 'Get details for a specific user',
  inputSchema: {
    type: 'object',
    properties: {
      userId: { type: 'string', description: 'User ID' },
    },
    required: ['userId'],
  },
  handler: async (request: CallToolRequestSchema) => {
    const config = ServerConfigSchema.parse(request.context?.serverConfig || {});
    const client = getDescopeClient(config);
    
    try {
      const response = await client.management.user.get(config.projectId, request.args.userId);
      
      return {
        content: [{ type: 'text', text: JSON.stringify(response, null, 2) }],
        isError: false,
      };
    } catch (error: any) {
      return {
        content: [{ type: 'text', text: `Error: ${error.message}` }],
        isError: true,
      };
    }
  },
};

// MCP Tool: Create role
const createRoleTool = {
  name: 'descope_create_role',
  description: 'Create a new role',
  inputSchema: {
    type: 'object',
    properties: {
      name: { type: 'string', description: 'Role name' },
      description: { type: 'string', description: 'Role description', optional: true },
      permissions: { 
        type: 'array', 
        items: { type: 'string' },
        description: 'List of permission names',
        optional: true 
      },
    },
    required: ['name'],
  },
  handler: async (request: CallToolRequestSchema) => {
    const config = ServerConfigSchema.parse(request.context?.serverConfig || {});
    const client = getDescopeClient(config);
    
    try {
      const response = await client.management.role.create(
        config.projectId,
        request.args.name,
        request.args.description,
        request.args.permissions
      );
      
      return {
        content: [{ type: 'text', text: JSON.stringify(response, null, 2) }],
        isError: false,
      };
    } catch (error: any) {
      return {
        content: [{ type: 'text', text: `Error: ${error.message}` }],
        isError: true,
      };
    }
  },
};

// MCP Tool: List roles
const listRolesTool = {
  name: 'descope_list_roles',
  description: 'List all roles in the project',
  inputSchema: {
    type: 'object',
    properties: {},
  },
  handler: async (request: CallToolRequestSchema) => {
    const config = ServerConfigSchema.parse(request.context?.serverConfig || {});
    const client = getDescopeClient(config);
    
    try {
      const response = await client.management.role.list(config.projectId);
      
      return {
        content: [{ type: 'text', text: JSON.stringify(response, null, 2) }],
        isError: false,
      };
    } catch (error: any) {
      return {
        content: [{ type: 'text', text: `Error: ${error.message}` }],
        isError: true,
      };
    }
  },
};

// All available tools
const TOOLS = [
  signUpTool,
  signInTool,
  validateSessionTool,
  listUsersTool,
  getUserTool,
  createRoleTool,
  listRolesTool,
];

// Initialize MCP server
const server = new Server(
  {
    name: 'descope-mcp-server',
    version: '1.0.0',
  },
  { capabilities: { tools: {} } }
);

// Register tools
TOOLS.forEach((tool) => {
  server.setRequestHandler(ListToolsRequestSchema, async () => ({
    tools: TOOLS.map((t) => ({
      name: t.name,
      description: t.description,
      inputSchema: t.inputSchema,
    })),
  }));

  server.setRequestHandler(CallToolRequestSchema, async (request) => {
    if (request.params.name === tool.name) {
      return tool.handler(request);
    }
    throw new Error(`Tool ${request.params.name} not found`);
  });
});

// Start the server
const transport = new StdioServerTransport();
server.connect(transport);

console.log('Descope MCP Server running...');
