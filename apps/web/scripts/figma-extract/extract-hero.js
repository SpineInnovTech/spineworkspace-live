#!/usr/bin/env node
/**
 * Extract Hero Section from Figma and generate React code
 */

const FIGMA_TOKEN = "figd_IcrBtB-5h4CAzb79F7pLytAQl9xe6zgUYf1jC3Th";
const FILE_KEY = "BMp4c06Ytn0uwErTRRzZOs";
const NODE_ID = "1-629"; // Hero node ID

async function extractHero() {
  console.log("🎨 Extracting Hero from Figma...");
  
  // Get node details
  const res = await fetch(`https://api.figma.com/v1/files/${FILE_KEY}/nodes?ids=${NODE_ID}`, {
    headers: { "X-Figma-Token": FIGMA_TOKEN }
  });
  
  const data = await res.json();
  const node = data.nodes?.[NODE_ID]?.document;
  
  if (!node) {
    console.error("❌ Hero node not found");
    return;
  }
  
  console.log("✅ Hero extracted:");
  console.log(`   Name: ${node.name}`);
  console.log(`   Size: ${node.absoluteBoundingBox?.width}x${node.absoluteBoundingBox?.height}`);
  console.log(`   Children: ${node.children?.length || 0}`);
  
  // TODO: Parse children and generate React code
  return node;
}

extractHero().catch(console.error);
