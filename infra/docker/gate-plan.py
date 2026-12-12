"""Render the two existing Bitbucket checks from a committed pipeline."""
from pathlib import Path
import re
import sys

import yaml


def render(pipeline, output):
    config = yaml.safe_load(pipeline)
    steps = [item["step"] for item in config["pipelines"]["default"][0]["parallel"]]
    required, web = steps
    pg = config["definitions"]["services"]["postgres"]
    if (config["image"] != "node:22" or required["name"] != "Required gates"
            or required["services"] != ["postgres"] or web.get("services")
            or not web["name"].startswith("Web authority")
            or not re.fullmatch(r"postgres@sha256:[0-9a-f]{64}", pg["image"])
            or pg["variables"] != {"POSTGRES_HOST_AUTH_METHOD": "trust", "POSTGRES_DB": "postgres"}):
        raise ValueError("Bitbucket environment changed. Review the local runner.")
    output.joinpath("postgres").write_text(pg["image"])
    for name, step in (("required", required), ("web", web)):
        commands = step["script"]
        if not commands or any(not isinstance(command, str) for command in commands):
            raise ValueError("Unsupported Bitbucket script format")
        output.joinpath(name + ".sh").write_text("set -eo pipefail\n" + "\n".join(commands) + "\n")


if __name__ == "__main__":
    render(sys.stdin, Path(sys.argv[1]))
