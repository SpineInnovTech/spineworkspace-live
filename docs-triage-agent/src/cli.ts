#!/usr/bin/env node
/**
 * CLI Interface for Document Triage Agent
 */

import { Command } from "commander";
import { DocumentTriageAgent } from "../core/triage-agent";
import { GitHubSync } from "../integrations/github-sync";
import { DocumentRepository } from "../database/repositories";
import chalk from "chalk";
import ora from "ora";

const program = new Command();

program
  .name("docs-triage")
  .description("Document Triage Agent - Intelligent documentation processing")
  .version("1.0.0");

program
  .command("triage")
  .description("Triage documents from WIP repository")
  .option("--source <path>", "Source path for documents", "spineworkspace-live/docs")
  .option("--file <path>", "Single file to triage")
  .action(async (options) => {
    const spinner = ora("Initializing triage agent...").start();

    try {
      const triageAgent = new DocumentTriageAgent({
        similarityThreshold: 0.95,
        enhancementThreshold: 0.85,
        sources: {
          wip: "spineworkspace-live",
          production: "spineworkspace-docs-wiki",
        },
      });

      spinner.succeed("Triage agent initialized");

      if (options.file) {
        // Triage single file
        spinner.text = `Triaging ${options.file}...`;
        const fs = await import("fs");
        const content = fs.readFileSync(options.file, "utf-8");

        const result = await triageAgent.triage({
          title: options.file.split("/").pop() || "Untitled",
          content,
          sourceRepo: "spineworkspace-live",
          sourcePath: options.file,
        });

        spinner.succeed("Triage complete");
        console.log(chalk.green(`Action: ${result.action}`));
        console.log(chalk.blue(`Document ID: ${result.documentId}`));

        if (result.similarityScore) {
          console.log(chalk.yellow(`Similarity: ${(result.similarityScore * 100).toFixed(1)}%`));
        }

        console.log(chalk.cyan("Changes:"));
        result.changes.forEach((change) => console.log(`  - ${change}`));
      } else {
        // Triage directory (placeholder)
        spinner.warn("Directory triage not yet implemented");
        console.log(chalk.yellow("Use --file to triage a single file"));
      }
    } catch (error) {
      spinner.fail("Triage failed");
      console.error(chalk.red(error));
      process.exit(1);
    }
  });

program
  .command("sync")
  .description("Sync documents from WIP to production")
  .option("--wip-repo <repo>", "WIP repository", "spineworkspace-live")
  .option("--production-repo <repo>", "Production repository", "spineworkspace-docs-wiki")
  .action(async (options) => {
    const spinner = ora("Initializing sync...").start();

    try {
      const githubSync = new GitHubSync({
        wipRepo: options.wipRepo,
        wipBranch: "main",
        wipPath: "docs",
        productionRepo: options.productionRepo,
        productionBranch: "main",
        productionPath: "pages",
      });

      spinner.text = "Syncing documents...";
      const result = await githubSync.syncWIPToProduction();

      spinner.succeed("Sync complete");
      console.log(chalk.green(`Processed: ${result.processed}`));
      console.log(chalk.blue(`Duplicates: ${result.duplicates}`));
      console.log(chalk.yellow(`Enhancements: ${result.enhancements}`));
      console.log(chalk.cyan(`New: ${result.new}`));
      console.log(chalk.magenta(`Replacements: ${result.replacements}`));

      if (result.errors.length > 0) {
        console.log(chalk.red("\nErrors:"));
        result.errors.forEach((error) => console.log(`  - ${error}`));
      }
    } catch (error) {
      spinner.fail("Sync failed");
      console.error(chalk.red(error));
      process.exit(1);
    }
  });

program
  .command("history")
  .description("View evolution history")
  .option("--document <id>", "Document ID")
  .option("--decision <key>", "Decision key")
  .action(async (options) => {
    const spinner = ora("Fetching history...").start();

    try {
      const documentRepo = new DocumentRepository();

      if (options.decision) {
        const history = await documentRepo.getDecisionHistory(options.decision);

        if (!history) {
          spinner.warn("Decision not found");
          return;
        }

        spinner.succeed("Decision history retrieved");
        console.log(chalk.green(`Decision: ${history.decisionKey}`));
        console.log(chalk.blue(`Current Version: ${history.version}`));
        console.log(chalk.cyan(`Current Value: ${history.currentValue.substring(0, 100)}...`));

        console.log(chalk.yellow("\nHistory:"));
        history.history.forEach((entry) => {
          console.log(`  Version ${entry.version}: ${entry.changedAt.toISOString()}`);
          if (entry.changeReason) {
            console.log(`    Reason: ${entry.changeReason}`);
          }
        });
      } else if (options.document) {
        const history = await documentRepo.getEvolutionHistory(options.document);

        spinner.succeed("Document evolution retrieved");
        console.log(chalk.yellow("\nEvolution:"));
        history.forEach((entry) => {
          console.log(`  ${entry.change_type}: ${entry.changedAt.toISOString()}`);
          console.log(`    ${entry.change_summary}`);
        });
      } else {
        spinner.warn("Specify --document or --decision");
      }
    } catch (error) {
      spinner.fail("History fetch failed");
      console.error(chalk.red(error));
      process.exit(1);
    }
  });

program
  .command("watch")
  .description("Watch for changes and auto-sync")
  .option("--interval <minutes>", "Sync interval in minutes", "60")
  .action(async (options) => {
    console.log(chalk.green("Starting watch mode..."));
    console.log(chalk.blue(`Sync interval: ${options.interval} minutes`));

    const githubSync = new GitHubSync({
      wipRepo: "spineworkspace-live",
      wipBranch: "main",
      wipPath: "docs",
      productionRepo: "spineworkspace-docs",
      productionBranch: "main",
      productionPath: "pages",
    });

    await githubSync.watchAndSync(parseInt(options.interval));
  });

program.parse();
