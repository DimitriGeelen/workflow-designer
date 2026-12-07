#!/usr/bin/env python3
"""_t1556-corpus-positions — put Clean layout's positions into named corpus maps, and nothing else (T-1556).

Clean layout stacked parallel steps 12 px apart where the id under a step needs about 15, so in three corpus maps ids
lay under the next step's box (label-clearance leg 8). The designer now leaves the room; these maps still held the
old positions. This tool re-cleans them through the real designer (tools/_clean-layout-cdp.mjs, the bake's driver) and
writes back ONLY the numbers Clean changed:

    <aef:position x=".." y=".."/>   of a node (found by its <aef:uid value=".."/>)
    <aef:laneMeta .. height=".."/>   of a lane

Why not tools/bake-clean-layout.py: the bake writes the designer's whole save. The corpus files are not designer saves
(no BPMN DI; "node geometry travels as aef:position"), so a bake of three maps would turn those three into another
dialect than the other 21 (about 130-170 changed lines each), a corpus-wide decision that is parked (T-448's leg says
so). A positions-only patch keeps every other byte; precedent: T-876's "editor-derived delta".

For each map it then PROVES the result before keeping it: the driver run again on the patched file moves nothing
(a Clean fixpoint), and the patch touched only position and height lines. A map tracked in .editor-versions/ gets a
new store version (rendered == latest store save, T-145), with the post-Clean thumbnail. On any failed proof the
file is put back as it was.

Usage:  tools/_t1556-corpus-positions.py [--check] [--note=TEXT] <map> [<map> ...]     (map = basename without .bpmn)
  --check   report what would change; write nothing
  --note=   the note of the new store version (default: T-1556's); T-1565's dogfood pass gives its own
Exit 0 done (or nothing to do), 1 a proof failed (nothing kept for that map), 2 usage.
"""
import base64
import importlib.util
import json
import os
import re
import shutil
import signal
import sys
import time

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
_spec = importlib.util.spec_from_file_location('bake', os.path.join(ROOT, 'tools', 'bake-clean-layout.py'))
bake = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(bake)
NOTE = 'T-1556 Clean positions only: stacked steps leave room for the id line'


def fmt_pos(v):
    return '%.1f' % v


def fmt_height(v):
    return str(int(round(v))) if abs(v - round(v)) < 0.05 else '%.1f' % v


def patch(text, nodes, lanes):
    """Return (new_text, changed) with only position / height numbers replaced."""
    changed = []
    for n in nodes:
        pat = re.compile(r'(<aef:uid value="%s"/>\s*<aef:position x=")([^"]*)(" y=")([^"]*)("/>)' % re.escape(n['id']))
        m = pat.search(text)
        if not m:
            raise ValueError('no <aef:uid value="%s"/> with a position after it' % n['id'])
        nx, ny = fmt_pos(n['x']), fmt_pos(n['y'])
        if (m.group(2), m.group(4)) != (nx, ny):
            changed.append('%s (%s,%s) -> (%s,%s)' % (n['id'], m.group(2), m.group(4), nx, ny))
            text = text[:m.start()] + m.group(1) + nx + m.group(3) + ny + m.group(5) + text[m.end():]
    for l in lanes:
        pat = re.compile(r'(<bpmn:lane id="%s"[^>]*>\s*<bpmn:extensionElements>\s*<aef:laneMeta\b[^>]*?\sheight=")([^"]*)(")' % re.escape(l['id']))
        m = pat.search(text)
        if not m:
            raise ValueError('no <bpmn:lane id="%s"> with a laneMeta height' % l['id'])
        nh = fmt_height(l['height'])
        if m.group(2) != nh and abs(float(m.group(2)) - l['height']) >= 0.05:
            changed.append('lane %s height %s -> %s' % (l['id'], m.group(2), nh))
            text = text[:m.start()] + m.group(1) + nh + m.group(3) + text[m.end():]
    return text, changed


def only_geometry_lines(before, after):
    a, b = before.split('\n'), after.split('\n')
    if len(a) != len(b):
        return False
    return all(x == y or (('<aef:position ' in x or '<aef:laneMeta ' in x) and ('<aef:position ' in y or '<aef:laneMeta ' in y))
               for x, y in zip(a, b))


def mint(base, xml, thumb):
    store = os.path.join(ROOT, '.editor-versions', base)
    idx_path = os.path.join(store, 'index.json')
    if not os.path.exists(idx_path):
        return None
    idx = json.load(open(idx_path))
    v = max(e['v'] for e in idx) + 1
    with open(os.path.join(store, 'v%d.bpmn' % v), 'w') as fh:
        fh.write(xml)
    entry = {'v': v, 'ts': int(time.time() * 1000), 'note': NOTE, 'bytes': len(xml.encode())}
    if thumb and thumb.startswith('data:image/png;base64,'):
        with open(os.path.join(store, 'v%d.png' % v), 'wb') as fh:
            fh.write(base64.b64decode(thumb.split(',', 1)[1]))
        entry['thumb'] = 'v%d.png' % v
    idx.append(entry)
    with open(idx_path, 'w') as fh:
        json.dump(idx, fh, indent=2)
    return v


_TERM = []   # set by the SIGTERM handler


def main(argv):
    global NOTE
    check = '--check' in argv
    # T-1565: the dogfood pass re-cleans maps for its own reason, so the store version's note can be given;
    # the default stays T-1556's.
    for a in argv:
        if a.startswith('--note='):
            NOTE = a[len('--note='):] or NOTE
    argv = [a for a in argv if not a.startswith('--note=')]
    maps = [a for a in argv if not a.startswith('-')]
    if not maps or any(a.startswith('-') and a != '--check' for a in argv):
        sys.stderr.write(__doc__.split('Usage:')[1].split('Exit')[0])
        return 2
    rc = 0
    for base in maps:
        path = os.path.join(bake.RENDERED, base + '.bpmn')
        if not os.path.exists(path):
            print('%s: no such corpus map' % base)
            return 2
        original = open(path, encoding='utf-8').read()
        text, all_changed = original, []
        ok, why, res = False, '', None
        try:
            for _ in range(4):      # one decimal in the file can ask for one more settle
                res = bake.run_driver([path])[base]
                if not res.get('ok'):
                    why = 'the driver failed: %s' % str(res.get('error'))[:200]
                    break
                new, changed = patch(text, res['nodes'], res['lanes'])
                if not changed:
                    ok = res.get('netMoved', 1) == 0 or new == text
                    why = '' if ok else 'Clean still moves %s node(s) on the patched file' % res.get('netMoved')
                    break
                all_changed += changed
                text = new
                if check:
                    ok = True
                    break
                open(path, 'w', encoding='utf-8').write(text)
            else:
                why = 'positions did not settle in four rounds'
            if ok and text != original and not only_geometry_lines(original, text):
                ok, why = False, 'the patch touched a line that is not a position or a lane height'
        except (ValueError, SystemExit) as e:
            ok, why = False, str(e)
        finally:
            if (not ok or check) and not check:
                open(path, 'w', encoding='utf-8').write(original)
        if _TERM:            # asked to stop: the map is back as it was (above); do not go on to the next one
            return _TERM[0]
        if not ok:
            print('%s: FAILED, file left as it was: %s' % (base, why))
            rc = 1
            continue
        if text == original:
            print('%s: already at Clean\'s positions' % base)
            continue
        if check:
            print('%s: would change %d number(s): %s' % (base, len(all_changed), '; '.join(all_changed)[:600]))
            continue
        os.makedirs(bake.GALLERY, exist_ok=True)
        shutil.copyfile(path, os.path.join(bake.GALLERY, base + '.bpmn'))
        v = mint(base, text, (res or {}).get('thumb'))
        print('%s: %d number(s) changed%s: %s' % (base, len(all_changed), (', store v%d' % v) if v else '', '; '.join(all_changed)[:900]))
    return rc


if __name__ == '__main__':
    # T-1273: an unhandled SIGTERM skips `finally`, so a timeout would leave a half-patched corpus map behind. Turn it
    # into SystemExit so the restore in `finally` runs.
    def _term_once(s, _f):   # T-1526: ignore a second TERM (timeout sends one to the child, then one to the group), so
        signal.signal(signal.SIGTERM, signal.SIG_IGN)   # it cannot cut the restore in `finally` short and leave the file empty
        _TERM.append(128 + s)   # main() catches SystemExit (the driver's own way to fail), so it is told apart here
        sys.exit(128 + s)
    signal.signal(signal.SIGTERM, _term_once)
    sys.exit(main(sys.argv[1:]))
