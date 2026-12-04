---
name: nous-hermes
description: Hand work to the founder's always-on Hermes agent (Nous Portal) through the hermes_ask tool, and check it with hermes_status. Use when the user says "ask Hermes", "have Hermes do it", "send this to Hermes", or wants something that must keep running after this chat ends (scheduled or long-running tasks, sending messages on Telegram, Discord or Slack, browsing for a long time), or wants one of Hermes's learned skills.
---

# Working with Nous Hermes from Claude

Hermes is a separate agent that runs all the time on Nous Portal, with its own tools, learned skills
and memory. This plugin's gateway exposes it to Claude as two tools:

- `hermes_ask(message, conversation)`: sends a task, waits, returns Hermes's final answer.
- `hermes_status()`: checks that Hermes is reachable and lists its models.

## When to hand work to Hermes, and when not to

Hand it over when the work must outlive this conversation, needs Hermes's messaging accounts or
schedules, or uses a skill Hermes has learned. Do the work yourself when you can finish it here:
a round trip to Hermes costs the user Nous Portal credits and time.

## How to ask

1. **Write a self-contained message.** Hermes cannot see this chat. Include the goal, the relevant
   facts, constraints, what "done" looks like, and the form the answer should take.
2. **Name the conversation after the workstream**, the same name used for its handoff cards
   (`continuity` skill). The same name continues the same Hermes conversation; a new name starts fresh.
3. **Confirm first** before asking Hermes to do anything outward-facing: sending messages, posting,
   purchasing, deleting, or changing a system. Asking Hermes does not make an action safe.
4. **Report faithfully.** Relay what Hermes answered and say it came from Hermes. If it reports a
   failure or partial result, say so; do not smooth it over.

## When it fails

- Run `hermes_status`. Its message says what is wrong: the address, the key, or the agent's API server.
- A timeout does not mean the task failed: Hermes may still be working. Ask again in the same
  conversation for the result instead of resending the task.
- If the tools are missing in this app, the gateway is not connected here. In Claude Code it comes
  with this plugin (it needs `HERMES_API_URL` and `HERMES_API_KEY`); in claude.ai web and mobile it
  needs the hosted gateway added as a custom connector. Tell the user which one applies.
