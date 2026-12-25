#!/usr/bin/env python3
"""T-1926: the pre-push secret scan refuses what it must and passes what it should (ring20 G-237 control 3).

In a throwaway repository with a fake "origin" (a bare repo, so `--not --remotes` has something to stand on):
  1. each planted secret shape in an unpushed commit -> exit 1, the file and kind named, the value NOT printed;
  2. a clean unpushed commit -> exit 0;
  3. a secret on a line marked `secret-scan: allow <reason>` -> exit 0;
  4. a secret only in commits already on the remote -> exit 0 (it reads what this push would publish);
  5. a secret that an unpushed commit DELETES -> exit 0 (deleted lines are not published content);
  6. outside a git repository -> exit 2 (never a silent pass);
  7. T1926_SECRET_SCAN_BYPASS set but empty -> exit 1; with a reason -> exit 0 and one line in tests/.prepush-bypass.tsv.
The fake secrets are assembled at run time from pieces, so this file itself carries no secret shape (the scan would
otherwise refuse the push of its own test).
Exit 0 = all legs pass; 1 = a leg failed.
"""
import os
import subprocess
import sys
import tempfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SCAN = os.path.join(ROOT, "tools", "_t1926-prepush-secret-scan.py")

# Built from pieces: no line of this file matches a secret shape.
A = "A" * 36
FAKES = {
    "private-key": "-----BEGIN " + "RSA PRIVATE" + " KEY-----",
    "github-token": "gh" + "p_" + "a1B2c3D4e5" * 4,
    "aws-key-id": "AK" + "IA" + "QWERTYUIOP123456",
    "slack-token": "xo" + "xb-" + "1234567890-abcdefghij",
    "google-api": "AI" + "za" + "Sy" + "B" * 33,
    "anthropic-key": "sk" + "-ant-" + "api03-" + "x" * 30,
    "openai-key": "sk" + "-proj-" + "y" * 30,
}

fails = 0


def leg(ok, name, detail=""):
    global fails
    print(("PASS  " if ok else "FAIL  ") + name + ("" if ok else "  " + detail))
    if not ok:
        fails += 1


def sh(cwd, *args, env=None):
    return subprocess.run(list(args), cwd=cwd, capture_output=True, text=True, env=env)


def scan(cwd, env=None):
    return sh(cwd, sys.executable, SCAN, env=env)


def repo():
    d = tempfile.mkdtemp(prefix="t1926-")
    bare = d + "/origin.git"
    w = d + "/w"
    sh(d, "git", "init", "-q", "--bare", bare)
    sh(d, "git", "init", "-q", w)
    for k, v in (("user.email", "t@example.invalid"), ("user.name", "t1926"), ("commit.gpgsign", "false")):
        sh(w, "git", "config", k, v)
    os.makedirs(w + "/tests", exist_ok=True)
    open(w + "/README", "w").write("base\n")
    sh(w, "git", "add", "-A"); sh(w, "git", "commit", "-q", "-m", "base")
    sh(w, "git", "remote", "add", "origin", bare)
    sh(w, "git", "push", "-q", "origin", "HEAD:refs/heads/main")
    sh(w, "git", "fetch", "-q", "origin")
    return w


def commit(w, name, text, msg="c"):
    open(os.path.join(w, name), "w").write(text)
    sh(w, "git", "add", "-A"); sh(w, "git", "commit", "-q", "-m", msg)


# 1. each shape refused, named, value masked
for kind, value in FAKES.items():
    w = repo()
    commit(w, "conf.txt", "line one\nkey = " + value + "\n")
    r = scan(w)
    leg(r.returncode == 1 and "conf.txt:2" in r.stderr and kind in r.stderr and value not in (r.stdout + r.stderr),
        f"1 {kind}: refused, named, value not printed", f"rc {r.returncode}: {r.stderr[:200]}")

# 2. clean commit passes
w = repo(); commit(w, "notes.md", "nothing secret here\n")
r = scan(w); leg(r.returncode == 0 and "clean" in r.stdout, "2 a clean unpushed commit passes", f"rc {r.returncode}: {r.stderr[:200]}")

# 3. allowed line passes
w = repo(); commit(w, "doc.md", "example: " + FAKES["github-token"] + "  # secret-scan: allow documented example token\n")
r = scan(w); leg(r.returncode == 0, "3 a line marked secret-scan: allow <reason> passes", f"rc {r.returncode}: {r.stderr[:200]}")

# 4. a secret only in commits the remote already has
w = repo(); commit(w, "old.txt", "k=" + FAKES["aws-key-id"] + "\n")
sh(w, "git", "push", "-q", "origin", "HEAD:refs/heads/main"); sh(w, "git", "fetch", "-q", "origin")
commit(w, "new.txt", "fine\n")
r = scan(w); leg(r.returncode == 0, "4 a secret only in already-pushed commits is not this push's content", f"rc {r.returncode}: {r.stderr[:200]}")

# 5. an unpushed commit that deletes a secret
w = repo(); commit(w, "old.txt", "k=" + FAKES["aws-key-id"] + "\n")
sh(w, "git", "push", "-q", "origin", "HEAD:refs/heads/main"); sh(w, "git", "fetch", "-q", "origin")
commit(w, "old.txt", "k=removed\n")
r = scan(w); leg(r.returncode == 0, "5 deleting a secret is not publishing one", f"rc {r.returncode}: {r.stderr[:200]}")

# 6. not a repository
d = tempfile.mkdtemp(prefix="t1926-norepo-")
r = scan(d); leg(r.returncode == 2 and "NOT CHECKED" in r.stderr, "6 outside a repository: exit 2, NOT CHECKED", f"rc {r.returncode}: {r.stderr[:200]}")

# 7. bypass: empty refused, reasoned logged
w = repo(); commit(w, "conf.txt", "k=" + FAKES["github-token"] + "\n")
env = dict(os.environ, T1926_SECRET_SCAN_BYPASS="")
r = scan(w, env=env); leg(r.returncode == 1, "7a an empty bypass reason is refused", f"rc {r.returncode}")
env = dict(os.environ, T1926_SECRET_SCAN_BYPASS="test of the logged bypass")
r = scan(w, env=env)
log = open(os.path.join(w, "tests", ".prepush-bypass.tsv")).read() if os.path.exists(os.path.join(w, "tests", ".prepush-bypass.tsv")) else ""
leg(r.returncode == 0 and "T-1926 secret scan: test of the logged bypass" in log, "7b a reasoned bypass passes and is logged", f"rc {r.returncode}; log {log[:120]!r}")

print("T-1926 secret scan: " + ("all legs passed" if not fails else f"{fails} leg(s) failed"))
sys.exit(1 if fails else 0)
