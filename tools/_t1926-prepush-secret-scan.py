#!/usr/bin/env python3
"""_t1926-prepush-secret-scan.py — refuse a push whose new commits add a secret (832 T-1926; ring20 G-237 control 3).

Until now OneDev's push mirror was the secret-scan checkpoint before our code reached GitHub (ring20 T-2818). With
GitHub as origin (T-1924 GO) we push there directly, so the check runs here, in the pre-push hook, before anything
leaves the clone.

What it reads: the lines ADDED by the commits on HEAD that no remote-tracking ref has yet
(`git log HEAD --not --remotes`), i.e. what this push would publish. Deleted lines and old history are not read.

What it looks for: high-precision shapes only, so a hit is almost always real:
  private-key   a PEM/OpenSSH private-key block header
  github-token  ghp_/gho_/ghu_/ghs_/ghr_ tokens and github_pat_ fine-grained tokens
  aws-key-id    AKIA/ASIA access key ids
  slack-token   xoxb-/xoxp-/xoxa-/xoxr-/xoxs- tokens
  google-api    AIza... API keys
  anthropic-key sk-ant-... keys
  openai-key    sk-proj-... and long sk-... keys
A line that carries `secret-scan: allow <reason>` (a reason of 3+ characters) is allowed: a documented test value, a
pattern in a doc. A hit prints file, line number and kind; the value is masked, never printed.

Usage:
  _t1926-prepush-secret-scan.py                 scan HEAD's unpushed commits
  _t1926-prepush-secret-scan.py --range A..B    scan another range (tests)
  _t1926-prepush-secret-scan.py --repo DIR      run in another repository (tests)
Exit: 0 clean · 1 a secret found (push refused) · 2 cannot measure (git failed; never read as a pass).
Bypass (the operator's, logged): T1926_SECRET_SCAN_BYPASS="<reason>" git push ...  appends a line to
tests/.prepush-bypass.tsv (date, HEAD, user, reason), as T1288_PREPUSH_BYPASS does; an empty reason is refused.
"""
import argparse
import datetime
import getpass
import os
import re
import subprocess
import sys

PATTERNS = [
    ("private-key", re.compile(r"-----BEGIN (?:RSA |EC |DSA |OPENSSH |PGP |ENCRYPTED )?PRIVATE KEY(?: BLOCK)?-----")),
    ("github-token", re.compile(r"\b(?:gh[pousr]_[A-Za-z0-9]{36,}|github_pat_[A-Za-z0-9_]{60,})\b")),
    ("aws-key-id", re.compile(r"\b(?:AKIA|ASIA)[0-9A-Z]{16}\b")),
    ("slack-token", re.compile(r"\bxox[bpars]-[0-9A-Za-z-]{10,}\b")),
    ("google-api", re.compile(r"\bAIza[0-9A-Za-z_-]{35}\b")),
    ("anthropic-key", re.compile(r"\bsk-ant-[A-Za-z0-9_-]{20,}")),
    ("openai-key", re.compile(r"\bsk-(?:proj-[A-Za-z0-9_-]{20,}|[A-Za-z0-9]{40,})\b")),
]
ALLOW = re.compile(r"secret-scan:\s*allow\s+\S.{2,}")


def git(repo, *args):
    # errors='replace': a committed file in another encoding must not crash the scan (a secret is ASCII either way)
    return subprocess.run(["git", "-C", repo, *args], capture_output=True, text=True, encoding="utf-8", errors="replace")


def mask(s):
    return s[:4] + "…" + f"({len(s)} chars)"


def scan_diff(text):
    """Yield (path, line_no, kind, masked) for each secret on an added line of a unified diff (-U0)."""
    path, line_no = None, 0
    for raw in text.splitlines():
        if raw.startswith("+++ "):
            p = raw[4:]
            path = p[2:] if p.startswith("b/") else (None if p == "/dev/null" else p)
            continue
        if raw.startswith("@@"):
            m = re.match(r"@@ -\d+(?:,\d+)? \+(\d+)(?:,(\d+))? @@", raw)
            line_no = int(m.group(1)) if m else 0
            continue
        if raw.startswith("+") and not raw.startswith("+++"):
            body = raw[1:]
            if path and not ALLOW.search(body):
                for kind, rx in PATTERNS:
                    for m in rx.finditer(body):
                        yield path, line_no, kind, mask(m.group(0))
            line_no += 1


def main():
    ap = argparse.ArgumentParser(add_help=True)
    ap.add_argument("--range", dest="rng")
    ap.add_argument("--repo", default=None)
    a = ap.parse_args()
    top = git(a.repo or ".", "rev-parse", "--show-toplevel")
    if top.returncode != 0:
        print("T-1926 secret scan: NOT CHECKED — not a git repository", file=sys.stderr)
        return 2
    repo = top.stdout.strip()

    if "T1926_SECRET_SCAN_BYPASS" in os.environ:
        reason = os.environ["T1926_SECRET_SCAN_BYPASS"].replace("\t", " ").replace("\n", " ").strip()
        if not reason:
            print("T-1926 secret scan: T1926_SECRET_SCAN_BYPASS is set but empty — a bypass needs its reason. Push refused.", file=sys.stderr)
            return 1
        head = git(repo, "rev-parse", "--short", "HEAD").stdout.strip()
        with open(os.path.join(repo, "tests", ".prepush-bypass.tsv"), "a", encoding="utf-8") as f:
            f.write(f"{datetime.datetime.now(datetime.timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ')}\t{head}\t{getpass.getuser()}\tT-1926 secret scan: {reason}\n")
        print(f"T-1926 secret scan: BYPASSED ({reason}) — logged to tests/.prepush-bypass.tsv", file=sys.stderr)
        return 0

    if a.rng:
        args = ["log", "-p", "-U0", "--no-color", "--no-ext-diff", "--format=", a.rng]
    else:
        args = ["log", "-p", "-U0", "--no-color", "--no-ext-diff", "--format=", "HEAD", "--not", "--remotes"]
    r = git(repo, *args)
    if r.returncode != 0:
        print(f"T-1926 secret scan: NOT CHECKED — git log failed: {r.stderr.strip()[:200]}", file=sys.stderr)
        return 2
    hits = list(scan_diff(r.stdout))
    if not hits:
        n = git(repo, "rev-list", "--count", *(["HEAD", "--not", "--remotes"] if not a.rng else [a.rng])).stdout.strip() or "?"
        print(f"T-1926 secret scan: clean ({n} {'unpushed ' if not a.rng else ''}commit(s) read)")
        return 0
    print(f"T-1926 secret scan: {len(hits)} secret(s) in what this push would publish — push REFUSED:", file=sys.stderr)
    for path, ln, kind, masked in hits[:20]:
        print(f"  {path}:{ln}  {kind}  {masked}", file=sys.stderr)
    if len(hits) > 20:
        print(f"  … and {len(hits) - 20} more", file=sys.stderr)
    print("  Remove the secret from the commits (rewrite them before pushing) and rotate it if it ever left this host.", file=sys.stderr)
    print("  A documented false positive: put `secret-scan: allow <reason>` on that line. Bypass (operator, logged):", file=sys.stderr)
    print("  T1926_SECRET_SCAN_BYPASS=\"<reason>\" git push ...", file=sys.stderr)
    return 1


if __name__ == "__main__":
    sys.exit(main())
