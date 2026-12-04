#!/usr/bin/env python3
"""Audit Cloudflare queue wiring across a SpineWorkspace checkout.

Reads config/deployments/deployment-ownership.json, parses each unit's Wrangler config
(TOML or JSONC), and reports every queue with its producers and consumer, then the orphans.

Usage (invoke through the terminal tool, from the repo root):
    python3 scripts/queue-wiring-audit.py            # human table
    python3 scripts/queue-wiring-audit.py --json     # machine readable

Exit code is 1 when any queue has no consumer or no producer, so CI can gate on it.
"""
import json
import re
import sys
import tomllib
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OWNERSHIP = ROOT / "config/deployments/deployment-ownership.json"


def load_config(path: Path) -> dict:
    text = path.read_text()
    if path.suffix == ".toml":
        return tomllib.loads(text)
    text = re.sub(r"/\*.*?\*/", "", text, flags=re.S)
    text = re.sub(r"^\s*//.*$", "", text, flags=re.M)
    text = re.sub(r",(\s*[}\]])", r"\1", text)
    return json.loads(text)


def audit() -> dict:
    units = json.loads(OWNERSHIP.read_text())["units"]
    producers: dict[str, set[str]] = {}
    consumers: dict[str, set[str]] = {}
    unreadable: list[str] = []

    for unit in units:
        config = unit.get("config")
        if not config:
            continue
        path = ROOT / config
        if not path.exists():
            unreadable.append(unit["id"])
            continue
        try:
            parsed = load_config(path)
        except Exception as exc:  # noqa: BLE001 - report, do not guess
            unreadable.append(f"{unit['id']} ({type(exc).__name__})")
            continue
        # Queue declarations live both at the top level and under [env.<name>.queues]; both are real bindings, so
        # collect the union. Reading only the top level reports a queue as orphaned when its consumer is env-scoped.
        declarations = [parsed.get("queues") or {}]
        for section in (parsed.get("env") or {}).values():
            if isinstance(section, dict):
                declarations.append(section.get("queues") or {})
        queues = {
            "producers": [p for d in declarations for p in (d.get("producers") or [])],
            "consumers": [c for d in declarations for c in (d.get("consumers") or [])],
        }
        for producer in queues.get("producers") or []:
            name = producer.get("queue")
            if name:
                producers.setdefault(name, set()).add(
                    f"{unit['id']}:{producer.get('binding', '?')}"
                )
        for consumer in queues.get("consumers") or []:
            name = consumer.get("queue")
            if name:
                consumers.setdefault(name, set()).add(unit["id"])

    return {
        "producers": {k: sorted(v) for k, v in sorted(producers.items())},
        "consumers": {k: sorted(v) for k, v in sorted(consumers.items())},
        "no_consumer": sorted(set(producers) - set(consumers)),
        "no_producer": sorted(set(consumers) - set(producers)),
        "unreadable": unreadable,
    }


def main() -> int:
    result = audit()
    if "--json" in sys.argv:
        json.dump(result, sys.stdout, indent=1)
        print()
    else:
        print("PRODUCERS")
        for queue, who in result["producers"].items():
            print(f"  {queue:32} <- {who}")
        print("CONSUMERS")
        for queue, who in result["consumers"].items():
            print(f"  {queue:32} -> {who}")
        print("ORPHANS")
        for queue in result["no_consumer"]:
            print(f"  no consumer: {queue} <- {result['producers'][queue]}")
        for queue in result["no_producer"]:
            print(f"  no producer: {queue} -> {result['consumers'][queue]}")
        if result["unreadable"]:
            print("UNREADABLE CONFIGS")
            for unit in result["unreadable"]:
                print(f"  {unit}")
    return 1 if (result["no_consumer"] or result["no_producer"]) else 0


if __name__ == "__main__":
    raise SystemExit(main())
