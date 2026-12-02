#!/usr/bin/env python3
"""designer_tags.py — the one place that reads designer release tags (T-1541, from T-1539's GO).

Two channels (T-1539, as AEF's release train): a stable release is `designer-vX.Y.Z`; a bleeding-edge cut is
`designer-vX.Y.Z-be.N`, numbered towards the NEXT stable, so it sorts in semver order:

    designer-v0.54.0 < designer-v0.55.0-be.1 < designer-v0.55.0-be.2 < designer-v0.55.0

GNU `sort -V` gets this wrong (it puts `0.55.0-be.1` AFTER `0.55.0`), and a plain `int()` per dot part rejects the
be cut. Every reader of designer tags asks here instead:

  latest-cut      the newest tag of either kind: AEF's bleeding-edge follows every cut (AEF operator, msg f575bf09),
                  so AEF's pin lag is measured against it
  latest-stable   the newest `designer-vX.Y.Z`
  list            every designer tag, oldest first, one per line (--stable for stable only)
  cmp A B         compare two versions (`0.55.0-be.1`, `0.55.0`), e.g. ours with one read elsewhere (AEF's pin)

Usage: python3 tools/designer_tags.py <latest-cut|latest-stable|list [--stable]|cmp A B> [--repo DIR]
       `cmp A B` prints -1, 0 or 1 (A older, equal, newer than B); exit 2 if either is not a designer version.
Exit 0 with an answer, 2 when there is none (no tag, or a version that is not one), printed to stderr.
Import: parse(v), is_stable(v), key(v), versions(repo), latest_cut(repo), latest_stable(repo).
"""
import os
import re
import subprocess
import sys

PREFIX = 'designer-v'
_RE = re.compile(r'^(\d+)\.(\d+)\.(\d+)(?:-be\.(\d+))?$')


def parse(v):
    """'0.55.0-be.2' -> (0, 55, 0, 2); '0.55.0' -> (0, 55, 0, None); anything else -> None. A leading 'designer-v'
    or 'v' is allowed."""
    if v is None:
        return None
    v = v.strip()
    if v.startswith(PREFIX):
        v = v[len(PREFIX):]
    elif v.startswith('v'):
        v = v[1:]
    m = _RE.match(v)
    if not m:
        return None
    x, y, z, be = m.groups()
    return int(x), int(y), int(z), (int(be) if be is not None else None)


def is_stable(v):
    p = parse(v)
    return p is not None and p[3] is None


def key(v):
    """Semver order: a be cut sorts below its release (be.N first, the release after every be.N)."""
    p = parse(v)
    if p is None:
        raise ValueError('not a designer version: %r' % (v,))
    x, y, z, be = p
    return (x, y, z, 0, be) if be is not None else (x, y, z, 1, 0)


def versions(repo=None, stable_only=False):
    """Every designer tag's version (without the prefix), oldest first by semver; tags that are not designer versions
    are ignored."""
    repo = repo or os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    out = subprocess.run(['git', '-C', repo, 'tag', '-l', PREFIX + '*'], capture_output=True, text=True, check=True).stdout
    vs = [t[len(PREFIX):] for t in out.split() if parse(t)]
    if stable_only:
        vs = [v for v in vs if is_stable(v)]
    return sorted(vs, key=key)


def latest_cut(repo=None):
    vs = versions(repo)
    return vs[-1] if vs else None


def latest_stable(repo=None):
    vs = versions(repo, stable_only=True)
    return vs[-1] if vs else None


def main(argv):
    repo = None
    if '--repo' in argv:
        i = argv.index('--repo')
        repo = argv[i + 1]
        argv = argv[:i] + argv[i + 2:]
    if not argv:
        sys.stderr.write(__doc__)
        return 2
    cmd = argv[0]
    if cmd == 'cmp':
        if len(argv) != 3 or parse(argv[1]) is None or parse(argv[2]) is None:
            sys.stderr.write('cmp needs two designer versions\n')
            return 2
        a, b = key(argv[1]), key(argv[2])
        print((a > b) - (a < b))
        return 0
    if cmd == 'list':
        for v in versions(repo, stable_only='--stable' in argv):
            print(v)
        return 0
    if cmd in ('latest-cut', 'latest-stable'):
        v = latest_cut(repo) if cmd == 'latest-cut' else latest_stable(repo)
        if v is None:
            sys.stderr.write('no designer-v* tag%s\n' % ('' if cmd == 'latest-cut' else ' of a stable release'))
            return 2
        print(v)
        return 0
    sys.stderr.write('unknown command %r\n' % cmd)
    return 2


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
