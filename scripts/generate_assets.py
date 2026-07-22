#!/usr/bin/env python3
"""Generate static PromptFrame image assets through fal.ai using AnyIO.

The human-authored gallery curriculum stays separate from provider output. The
asset manifest always contains every gallery image and is updated in place when
a generated WebP replaces its local demo SVG.

# uv run scripts/generate_assets.py
"""

from __future__ import annotations

import json
import os
import random
import re
import sys
import urllib.request
from dataclasses import dataclass
from collections.abc import Callable
from functools import partial
from pathlib import Path
from typing import Annotated, Any

import anyio
import tyro
from dotenv import load_dotenv
from tqdm import tqdm

ROOT = Path(__file__).resolve().parents[1]
DEFAULT_MANIFEST = ROOT / "data" / "generation-manifest.json"
OUTPUT_DIR = ROOT / "public" / "images" / "generated"
ASSET_MANIFEST = ROOT / "src" / "content" / "assets-manifest.json"
RAW_DIR = ROOT / ".generation-metadata"
AI_IMAGE_MODEL = "fal-ai/flux-2-pro"


@dataclass(frozen=True)
class Request:
    id: str
    title: str
    prompt: str
    negative_prompt: str
    model: str
    seed: int | None
    guidance: float | None
    width: int
    height: int
    comparison_group: str | None


@dataclass
class Args:
    """Generate static gallery assets with fal.ai."""

    manifest: Path = DEFAULT_MANIFEST
    id: Annotated[str | None, tyro.conf.arg(help="Generate a single request ID")] = None
    group: Annotated[
        str | None, tyro.conf.arg(help="Generate one comparison group")
    ] = None
    dry_run: Annotated[
        bool, tyro.conf.arg(help="Validate and print requests without API calls")
    ] = False
    overwrite: Annotated[
        bool, tyro.conf.arg(help="Replace existing generated files")
    ] = False
    confirm_cost: Annotated[
        bool, tyro.conf.arg(help="Acknowledge that fal.ai calls may incur charges")
    ] = False
    concurrency: Annotated[
        int, tyro.conf.arg(help="Concurrent requests (capped at 4)")
    ] = 10
    retries: int = 3


def safe_id(value: str) -> str:
    cleaned = re.sub(r"[^a-z0-9-]+", "-", value.lower()).strip("-")
    if not cleaned or cleaned != value:
        raise ValueError(
            f"Unsafe ID {value!r}; use lowercase letters, digits, and hyphens"
        )
    return cleaned


def load_requests(path: Path) -> list[Request]:
    payload = json.loads(path.read_text(encoding="utf-8"))
    if payload.get("version") != 1 or not isinstance(payload.get("requests"), list):
        raise ValueError("Manifest must contain version: 1 and a requests array")
    requests: list[Request] = []
    seen: set[str] = set()
    defaults = payload.get("defaults", {})
    for raw in payload["requests"]:
        identifier = safe_id(str(raw["id"]))
        if identifier in seen:
            raise ValueError(f"Duplicate request ID: {identifier}")
        seen.add(identifier)
        prompt = str(raw.get("prompt", "")).strip()
        if not prompt:
            raise ValueError(f"Request {identifier} has no prompt")
        width, height = int(raw.get("width", 960)), int(raw.get("height", 1200))
        if width < 256 or height < 256:
            raise ValueError(f"Request {identifier} dimensions must be at least 256px")
        requests.append(
            Request(
                id=identifier,
                title=str(raw.get("title", identifier)),
                prompt=prompt,
                negative_prompt=str(raw.get("negative_prompt", "")),
                model=str(raw.get("model", defaults.get("model", AI_IMAGE_MODEL))),
                seed=int(raw["seed"]) if raw.get("seed") is not None else None,
                guidance=float(raw["guidance"])
                if raw.get("guidance") is not None
                else None,
                width=width,
                height=height,
                comparison_group=raw.get("comparison_group"),
            )
        )
    return requests


def load_asset_manifest() -> dict[str, Any]:
    payload = json.loads(ASSET_MANIFEST.read_text(encoding="utf-8"))
    if payload.get("version") != 1 or not isinstance(payload.get("assets"), dict):
        raise ValueError("Asset manifest must contain version: 1 and an assets object")
    return payload


def validate_manifest_coverage(requests: list[Request], assets: dict[str, Any]) -> None:
    request_ids = {request.id for request in requests}
    asset_ids = set(assets)
    missing_requests = sorted(asset_ids - request_ids)
    unknown_requests = sorted(request_ids - asset_ids)
    if missing_requests or unknown_requests:
        details = []
        if missing_requests:
            details.append(
                f"missing generation requests: {', '.join(missing_requests)}"
            )
        if unknown_requests:
            details.append(
                f"requests without web assets: {', '.join(unknown_requests)}"
            )
        raise ValueError("Manifest coverage mismatch — " + "; ".join(details))


def existing_asset(identifier: str) -> Path | None:
    output = OUTPUT_DIR / f"{identifier}.webp"
    return output if output.exists() else None


async def call_provider(request: Request, retries: int) -> dict[str, Any]:
    try:
        import fal_client
    except ImportError as error:
        raise RuntimeError(
            "Run this command with uv so fal-client is installed"
        ) from error

    arguments: dict[str, Any] = {
        "prompt": request.prompt,
        "image_size": {"width": request.width, "height": request.height},
        "num_images": 1,
        "enable_safety_checker": True,
    }
    if request.negative_prompt:
        arguments["negative_prompt"] = request.negative_prompt
    if request.seed is not None:
        arguments["seed"] = request.seed
    if request.guidance is not None:
        arguments["guidance_scale"] = request.guidance

    provider_call = partial(
        fal_client.subscribe, request.model, arguments=arguments, with_logs=False
    )
    for attempt in range(retries + 1):
        try:
            result = await anyio.to_thread.run_sync(provider_call)
            if not isinstance(result, dict):
                raise RuntimeError("Unexpected non-object response from provider")
            return result
        except Exception:
            if attempt >= retries:
                raise
            delay = (2**attempt) + random.random()
            tqdm.write(
                f"  transient failure for {request.id}; retrying in {delay:.1f}s",
                file=sys.stderr,
            )
            await anyio.sleep(delay)
    raise AssertionError("unreachable")


def download_and_convert(request: Request, response: dict[str, Any]) -> dict[str, Any]:
    images = response.get("images")
    if not isinstance(images, list) or not images or not images[0].get("url"):
        raise RuntimeError(f"No image URL in provider response for {request.id}")
    try:
        from PIL import Image
    except ImportError as error:
        raise RuntimeError("Run this command with uv so Pillow is installed") from error

    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    temp = OUTPUT_DIR / f".{request.id}.download"
    urllib.request.urlretrieve(images[0]["url"], temp)
    output = OUTPUT_DIR / f"{request.id}.webp"
    thumbnail = OUTPUT_DIR / f"{request.id}-thumb.webp"
    try:
        with Image.open(temp) as source:
            image = source.convert("RGB")
            width, height = image.size
            image.save(output, "WEBP", quality=88, method=6)
            preview = image.copy()
            preview.thumbnail((640, 640))
            preview.save(thumbnail, "WEBP", quality=80, method=6)
    finally:
        temp.unlink(missing_ok=True)
    return {
        "src": f"images/generated/{request.id}.webp",
        "thumbnail": f"images/generated/{request.id}-thumb.webp",
        "width": width,
        "height": height,
        "bytes": output.stat().st_size,
        "kind": "generated",
        "model": request.model,
        "seed": response.get("seed", request.seed),
    }


async def generate(
    request: Request,
    retries: int,
    limiter: anyio.CapacityLimiter,
    on_start: Callable[[Request], None] | None = None,
    on_finish: Callable[[Request], None] | None = None,
) -> tuple[str, dict[str, Any]]:
    async with limiter:
        if on_start is not None:
            on_start(request)
        try:
            response = await call_provider(request, retries)
            RAW_DIR.mkdir(parents=True, exist_ok=True)
            raw_json = json.dumps(response, indent=2)
            await anyio.to_thread.run_sync(
                (RAW_DIR / f"{request.id}.json").write_text, raw_json, "utf-8"
            )
            metadata = await anyio.to_thread.run_sync(
                download_and_convert, request, response
            )
            return request.id, metadata
        finally:
            if on_finish is not None:
                on_finish(request)


async def run_generation(
    requests: list[Request], retries: int, concurrency: int
) -> tuple[list[tuple[str, dict[str, Any]]], int]:
    if not requests:
        return [], 0

    limiter = anyio.CapacityLimiter(max(1, min(concurrency, 4)))
    results: list[tuple[str, dict[str, Any]]] = []
    failures = 0
    active: set[str] = set()
    progress = tqdm(
        total=len(requests),
        desc="Generating",
        unit="image",
        dynamic_ncols=True,
        file=sys.stderr,
    )

    def refresh_postfix() -> None:
        if active:
            progress.set_postfix_str(", ".join(sorted(active)), refresh=True)
        else:
            progress.set_postfix_str("", refresh=True)

    def on_start(request: Request) -> None:
        active.add(request.id)
        refresh_postfix()

    def on_finish(request: Request) -> None:
        active.discard(request.id)
        refresh_postfix()

    async def worker(request: Request) -> None:
        nonlocal failures
        try:
            result = await generate(request, retries, limiter, on_start, on_finish)
            results.append(result)
        except Exception as error:
            failures += 1
            tqdm.write(f"Failed {request.id}: {error}", file=sys.stderr)
        finally:
            progress.update(1)

    try:
        async with anyio.create_task_group() as task_group:
            for request in requests:
                task_group.start_soon(worker, request)
    finally:
        progress.close()
    return results, failures


def main(args: Args) -> int:
    load_dotenv(ROOT / ".env")
    all_requests = load_requests(args.manifest)
    asset_payload = load_asset_manifest()
    validate_manifest_coverage(all_requests, asset_payload["assets"])

    requests = all_requests
    if args.id:
        requests = [request for request in requests if request.id == args.id]
    if args.group:
        requests = [
            request for request in requests if request.comparison_group == args.group
        ]
    if not requests:
        print("No matching requests", file=sys.stderr)
        return 2

    print(
        f"Validated {len(all_requests)} manifest entries; selected {len(requests)} request(s)"
    )
    for request in requests:
        print(
            f"- {request.id}: {request.model}, {request.width}x{request.height}, seed={request.seed}"
        )
    if args.dry_run:
        print(
            "Dry run complete; all web assets are covered and no paid API calls were made."
        )
        return 0
    if not args.confirm_cost:
        print(
            "Generation may incur fal.ai charges. Re-run with --confirm-cost after reviewing the dry run.",
            file=sys.stderr,
        )
        return 2
    if not os.getenv("FAL_KEY"):
        print(
            "FAL_KEY is not set. Copy .env.example to .env and add your private key.",
            file=sys.stderr,
        )
        return 2

    pending = []
    for request in requests:
        if existing_asset(request.id) and not args.overwrite:
            print(f"Skipping {request.id}; output exists (use --overwrite to replace)")
        else:
            pending.append(request)

    results, failures = anyio.run(
        run_generation, pending, args.retries, args.concurrency
    )
    assets = asset_payload["assets"]
    for identifier, metadata in results:
        previous = assets[identifier]
        metadata["fallbackSrc"] = previous.get("fallbackSrc", previous["src"])
        assets[identifier] = metadata
    asset_payload["assets"] = dict(sorted(assets.items()))
    ASSET_MANIFEST.write_text(
        json.dumps(asset_payload, indent=2) + "\n", encoding="utf-8"
    )
    print(f"Asset manifest updated: {ASSET_MANIFEST}")
    return 1 if failures else 0


if __name__ == "__main__":
    raise SystemExit(main(tyro.cli(Args)))
