/**
 * Figma Token Verification and Utilities
 * For validating FIGMA_ACCESS_TOKEN before enabling MCP tools
 */

export async function verifyFigmaToken(token: string): Promise<boolean> {
  try {
    const response = await fetch('https://api.figma.com/v1/me', {
      headers: {
        'X-Figma-Token': token,
      },
    });
    
    return response.ok;
  } catch (error) {
    console.error('Figma token verification failed:', error);
    return false;
  }
}

export async function getFigmaUser(token: string): Promise<any> {
  const response = await fetch('https://api.figma.com/v1/me', {
    headers: {
      'X-Figma-Token': token,
    },
  });
  
  if (!response.ok) {
    throw new Error(`Figma API error: ${response.status}`);
  }
  
  return response.json();
}

// Quick test endpoint for verifying Figma connectivity
export async function testFigmaConnection(env: { FIGMA_ACCESS_TOKEN?: string }) {
  if (!env.FIGMA_ACCESS_TOKEN) {
    return { success: false, error: 'No token configured' };
  }
  
  const isValid = await verifyFigmaToken(env.FIGMA_ACCESS_TOKEN);
  
  if (!isValid) {
    return { success: false, error: 'Invalid or expired token' };
  }
  
  const user = await getFigmaUser(env.FIGMA_ACCESS_TOKEN);
  
  return {
    success: true,
    message: `Connected as ${user.handle}`,
    user: {
      handle: user.handle,
      email: user.email,
      img_url: user.img_url,
    },
  };
}