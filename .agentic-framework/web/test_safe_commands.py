"""True-positive / false-positive corpus for the Bash task-gate command classifier.

This file is the remedy PL-025 prescribed on 2026-07-10 and that nothing applied
for 30 days:

    "When a heuristic reasons about raw characters instead of shell semantics,
     pin the true-positive/false-positive boundary with a test corpus (genuine
     writes must stay caught, benign forms must pass) so over-broad matches
     surface before they block real commands."

Two properties are pinned here, and they pull in opposite directions:

  * BENIGN_READS must NOT be classified as writes. Every entry is a command that
    reads. If one of these starts failing, the gate has begun blocking real work
    — which is invisible in normal use, because the misclassification only
    changes an outcome when focus is null (the state compaction creates).

  * GENUINE_WRITES must STILL be classified as writes. This is the half that
    proves a fix repaired the check rather than removed it. A "fix" that widens
    the benign set by narrowing the predicate to nothing would pass the first
    list and fail this one.

Why a corpus and not inspection: the defect this file exists to prevent is
precisely one that reading the regex does not reveal. `[^>]>[^>]|>>` looks
correct until you feed it `2>/dev/null`.
"""

import os
import pathlib
import subprocess

import pytest

# The consumer project this vendored copy lives in (.agentic-framework/web/ -> project root).
PROJECT_ROOT = pathlib.Path(__file__).resolve().parent.parent.parent

LIB = (
    pathlib.Path(__file__).resolve().parent.parent
    / "agents"
    / "context"
    / "lib"
    / "safe-commands.sh"
)


def _call(func, cmd):
    """Run one predicate from safe-commands.sh against cmd; return its truth value.

    The command is passed as $1, never interpolated into the script text — the
    corpus is full of quotes and redirect operators, and interpolating it would
    make the harness itself the thing under test.
    """
    script = f'source "{LIB}"; if {func} "$1"; then exit 0; fi; exit 1'
    # 832 T-1902: since upstream T-4662/T-4687 the library refuses every git clause unless the
    # caller names the shell's cwd. The hook passes it from its payload (_FW_PAYLOAD_CWD); a caller
    # without one must export it. The project root is the cwd the gate sees in normal use.
    env = dict(os.environ, _FW_PAYLOAD_CWD=str(PROJECT_ROOT), PROJECT_ROOT=str(PROJECT_ROOT))
    return subprocess.run(["bash", "-c", script, "_", cmd], env=env).returncode == 0


def is_write(cmd):
    return _call("has_bash_write_pattern", cmd)


def is_safe(cmd):
    return _call("is_bash_safe_command", cmd)


HOOK = LIB.parent.parent / "check-active-task.sh"
_SANDBOX = []


def hook_allows(cmd):
    """832 T-1902: the REAL Bash gate's verdict, no active task, in a throwaway project.

    Several tests here used to call 832 helpers that later upgrades replaced with upstream's
    (_sc_is_commit_only_command, _sc_drift_target, _sc_strip_quoted), and kept "passing" or failing
    on the missing function. The hook's exit code is the behaviour that matters, so the
    exemption and fetcher tests ask it directly.
    """
    import json
    import tempfile

    if not _SANDBOX:
        sb = tempfile.mkdtemp(prefix="t1902-gate-")
        (pathlib.Path(sb) / ".context" / "working").mkdir(parents=True)
        (pathlib.Path(sb) / ".tasks" / "active").mkdir(parents=True)
        (pathlib.Path(sb) / ".context" / "working" / "focus.yaml").write_text(
            "current_task: null\npriorities: []\n"
        )
        subprocess.run(["git", "init", "-q", sb], check=True)
        _SANDBOX.append(sb)
        import atexit
        import shutil

        atexit.register(shutil.rmtree, sb, True)
    sb = _SANDBOX[0]
    payload = json.dumps({"tool_name": "Bash", "cwd": sb, "tool_input": {"command": cmd}})
    env = {"HOME": os.environ.get("HOME", "/root"), "PATH": os.environ.get("PATH", "/usr/bin:/bin")}
    r = subprocess.run(["bash", str(HOOK)], input=payload, capture_output=True, text=True, env=env, cwd=sb)
    assert r.returncode in (0, 2), f"hook gave rc={r.returncode} for {cmd!r}: {r.stderr[-400:]}"
    return r.returncode == 0


# 832 T-1902: reads this file pins as admitted, which upstream's gate (be.120, identical to pristine
# in a side-by-side run) still refuses with no active task. Not our copy's defect; reported to AEF.
# Each test asserts the CURRENT refusal, so the day upstream admits one this file goes red and the
# entry is removed rather than the pin silently going stale again.
UPSTREAM_GATED_READS = {
    "python3 -c \"print([t for t in topics if t['count'] >= 50])\"": "python3 -c is not allowlisted upstream",
    "git log --oneline -5 | tac": "tac is not allowlisted upstream",
    'curl -sf "$WURL/"': "an unexpanded $VAR URL is refused upstream",
    "curl --output-dir /tmp http://example.com": "--output-dir is treated as a write option upstream",
}


def expect_upstream_block(cmd):
    assert not hook_allows(cmd), f"upstream now admits {cmd!r}: remove it from UPSTREAM_GATED_READS"
    pytest.xfail("upstream gate refuses it: " + UPSTREAM_GATED_READS.get(cmd, "see RESUME_STEP5"))


def gate_allows(cmd):
    """Mirror check-active-task.sh:92-97 ordering.

    The write-pattern check runs FIRST and its verdict overrides the allowlist —
    being `grep` or `cat` cannot save a command judged to be a write. That
    ordering is why a false write verdict is not a cosmetic problem.
    """
    return (not is_write(cmd)) and is_safe(cmd)


# --------------------------------------------------------------------------
# The three commands that were actually blocked during the 2026-08-09 resume,
# reproduced verbatim. These are the regression anchors: if any of them starts
# failing again, this exact incident has recurred.
# --------------------------------------------------------------------------
INCIDENT_COMMANDS = [
    # stderr-suppression after `echo` — hit the DRIFTED copy in the echo/printf
    # branch, which lacked the fd exclusions its sibling had.
    'echo "=== BUDGET ==="; cat .context/working/.budget-status 2>/dev/null',
    # a redirect operator inside a QUOTED grep pattern — data, not structure.
    'grep -n "modify\\|redirect\\|>>\\|target" script.sh',
    # a comparison operator inside a python3 -c program.
    "python3 -c \"print([t for t in topics if t['count'] >= 50])\"",
]

BENIGN_READS = INCIDENT_COMMANDS + [
    "cat .context/working/.budget-status 2>/dev/null",
    "ls -la 2>/dev/null",
    "git status --short 2>/dev/null",
    'find . -name "*.sh" 2>/dev/null',
    "grep -rn pattern . 2>/dev/null",
    # fd duplication and closing: no file is involved at all
    "make 2>&1",
    "cmd >&2",
    "cmd 2>&-",
    # /dev/null is a discard sink — a redirect onto it writes nothing (PL-025)
    "echo hi > /dev/null",
    "cmd 2>/dev/null",
    "cmd &> /dev/null",
    'curl -s -o /dev/null -w "%{http_code}" http://localhost:3000/',
    # operators as literal data
    'echo "a > b"',
    "echo 'x >> y'",
    'grep -c "^ D .context/audits/" status.txt',
]

GENUINE_WRITES = [
    "echo hi > out.txt",
    "echo hi >> out.txt",
    "cat a > b",
    "python3 generate.py > result.json",
    "cmd 2> errors.log",
    "cmd &> combined.log",
    "cmd 1> stdout.log",
    "echo x >/etc/hosts",
    'sed -i "s/a/b/" file.txt',
    "tee output.txt",
    "cat <<EOF",
    "rm -f target",
]


@pytest.mark.parametrize("cmd", BENIGN_READS)
def test_benign_reads_are_not_writes(cmd):
    assert not is_write(cmd), f"read-only command classified as a write: {cmd!r}"


@pytest.mark.parametrize("cmd", GENUINE_WRITES)
def test_genuine_writes_are_still_caught(cmd):
    """TEETH. A predicate narrowed into uselessness passes the benign half."""
    assert is_write(cmd), f"genuine write NOT caught: {cmd!r}"


@pytest.mark.parametrize("cmd", INCIDENT_COMMANDS)
def test_incident_commands_reach_the_allowlist_and_pass(cmd):
    """End-to-end at predicate level: allowed with no active task.

    Not the same assertion as test_benign_reads_are_not_writes. That one proves
    the write verdict is gone; this one proves the command then actually reaches
    and satisfies the allowlist — i.e. the gate lets it run.
    """
    if cmd in UPSTREAM_GATED_READS:
        expect_upstream_block(cmd)
    assert gate_allows(cmd), f"still blocked with null focus: {cmd!r}"


def test_quoted_operator_and_real_redirect_in_one_command():
    """The discriminating case: both forms present at once.

    A predicate that simply ignored quotes would pass; one that simply ignored
    redirects would too. Only a quote-aware scan gets this right.
    """
    assert is_write('grep -n ">>" file.sh > results.txt')
    assert not is_write('grep -n ">>" file.sh 2>/dev/null')


def test_escaped_redirect_is_data_not_structure():
    assert not is_write("echo \\> not-a-redirect")


def test_destructive_verbs_are_judged_conservatively():
    """Documents a DELIBERATE asymmetry, so it cannot drift silently.

    Quote-stripping is applied to redirects only. For destructive verbs the two
    failure directions are not equally bad: a false positive costs "you need an
    active task", a false negative would let `sh -c "rm -rf x"` past. So verbs
    keep scanning the raw string, and the known cost is that a quoted mention of
    a destructive verb still reads as a write.
    """
    assert is_write('sh -c "rm -rf /tmp/x"')  # the coverage this asymmetry buys
    assert is_write('grep -n "rm" notes.txt')  # the price it charges


# --------------------------------------------------------------------------
# T-405: base-command extraction. Two witnesses of one defect — the extractor
# assumed "the command is the first word", which is false for an assignment
# carrying a command substitution and false for anything multi-line.
# --------------------------------------------------------------------------

RESUME_STEP5 = (
    'WURL=$(cat .context/working/watchtower.url 2>/dev/null '
    '|| echo "http://localhost:3000"); curl -sf "$WURL/" > /dev/null && echo running'
)


def test_resume_step5_is_allowed():
    """The command the /resume skill documents for post-compaction recovery.

    It was blocked by TWO independent defects: the redirect predicate (T-404)
    and base extraction (T-405). Compaction nulls focus, so the framework's own
    recovery command was unrunnable in the exact state compaction creates. This
    asserts the deadlock is closed — the reason both tasks exist.

    832 T-1902: no longer the /resume skill's form (it reads watchtower.url / fw config get PORT and
    runs at session start), and upstream's gate refuses this one with no active task because of the
    unexpanded "$WURL" URL (same in pristine be.120).
    """
    expect_upstream_block(RESUME_STEP5)
    assert is_safe(RESUME_STEP5)
    assert not is_write(RESUME_STEP5)
    assert gate_allows(RESUME_STEP5)


def test_env_prefix_contract_still_holds():
    """T-1908's promise must survive the fix that narrows the stripper.

    The stripper exists so `FW_SWITCH_FOCUS=1 fw work-on T-XXX` — the command
    the focus-drift block message itself recommends — is recognised. Narrowing
    it to exclude command substitutions must not cost that.
    """
    assert is_safe("FW_SWITCH_FOCUS=1 fw work-on T-123")
    assert is_safe("FOO=bar BAZ=qux git status")


@pytest.mark.parametrize(
    "cmd,expected",
    [
        # multi-line, every line read-only
        ("grep foo bar\ncat baz", True),
        # multi-line where a later line is NOT read-only: must stay blocked.
        # The naive fix (take the first line's first word) would allow this.
        ("grep foo bar\nmake install", False),
        # compound on one line, judged per segment
        ("cd /opt && bin/fw task list", True),
        ("git status --short | grep -c D", True),
        ("cat f | make", False),
        # TIGHTENING: previously base was `cd`, which matched the allowlist
        # wholesale and made the whole compound "safe" as far as this predicate
        # was concerned. Now each segment is judged.
        ("cd /x && rm -rf y", False),
        # a separator inside quotes is data, not a separator
        ("grep 'a;b' f", True),
        # 832 T-1902: was False ("nothing runnable is not vacuously safe"). Upstream now admits an
        # empty or blank command, and so does the hook (pristine be.120 the same): it runs nothing,
        # so admitting it opens nothing.
        ("", True),
        ("   \n  ", True),
    ],
)
def test_segments_are_judged_individually(cmd, expected):
    assert is_safe(cmd) is expected, f"{cmd!r} expected safe={expected}"


# --------------------------------------------------------------------------
# T-632: nesting. The stripper handled quotes; nothing handled `)`.
#
# The redirect walk captured its target with a class that did not stop at a close
# paren, so inside a command substitution `2>/dev/null)` was a write onto a file
# named `/dev/null)` and `2>&1)` was a write onto `&1)`. Both exclusions missed by
# exactly one character.
#
# WHY THIS FILE STAYED GREEN FOR IT, which is the finding worth keeping. RESUME_STEP5
# above pins this exact command — and pins the variant that writes
# `2>/dev/null || echo ...`, where the `||` splits the segment BEFORE the paren. That
# copy never contains the failing adjacency. This corpus was assembled from the three
# commands blocked in the 2026-08-09 incident; it pinned those instances faithfully and
# never tested the class around them. Every fixture below is INVENTED rather than
# harvested, for that reason.
# --------------------------------------------------------------------------

NESTED_BENIGN = [
    # the form actually refused, on a session that had written nothing
    "WURL=$(cat .context/working/watchtower.url 2>/dev/null)",
    # the fd-duplication sibling: same off-by-one, different exclusion missed
    "x=$(make 2>&1)",
    "out=$(cmd 2>&- )",
    # a subshell is not a command substitution but has the same terminator
    "(cat f 2>/dev/null)",
]


@pytest.mark.parametrize("cmd", NESTED_BENIGN)
def test_close_paren_terminates_a_redirect_target(cmd):
    assert not is_write(cmd), f"read inside a substitution read as a write: {cmd!r}"


@pytest.mark.parametrize(
    "cmd",
    [
        "y=$(generate > result.json)",
        "out=$(cmd 2> errors.log)",
        "(echo hi > out.txt)",
    ],
)
def test_writes_inside_a_substitution_are_still_writes(cmd):
    """TEETH for the paren fix specifically.

    Stopping the target at `)` must not stop the walk from SEEING a redirect that
    happens to sit inside a substitution. A fix that simply bailed out on nesting
    would pass every benign case above and fail here.
    """
    assert is_write(cmd), f"genuine write inside a substitution NOT caught: {cmd!r}"


# --------------------------------------------------------------------------
# T-632 (b): read-only text tools were absent from the allowlist entirely.
# Not misclassified as writes — never classified. Because T-405 judges every
# segment, one such stage condemned a whole pipeline.
# --------------------------------------------------------------------------

READ_ONLY_TEXT_TOOLS = [
    "sed -n '1,20p' file.sh",
    "cat file.sh | sed -n '1,20p'",
    "sort -u names.txt",
    "cut -d: -f1 /etc/passwd",
    "tr -d '\\r' < file",
    "diff a.txt b.txt",
    "sha256sum dist/artifact.tar",
    "git log --oneline -5 | tac",
    "jq '.level' .context/working/.budget-status",
]


@pytest.mark.parametrize("cmd", READ_ONLY_TEXT_TOOLS)
def test_read_only_text_tools_reach_the_allowlist(cmd):
    if cmd in UPSTREAM_GATED_READS:
        expect_upstream_block(cmd)
    assert gate_allows(cmd), f"pure read still blocked with null focus: {cmd!r}"


@pytest.mark.parametrize(
    "cmd",
    [
        'sed -i "s/a/b/" file.txt',
        "sed 's/a/b/w captured.txt' file.txt",  # the `w` flag writes too
        "sort -o sorted.txt names.txt",
        "sort --output=sorted.txt names.txt",
    ],
)
def test_write_capable_forms_of_admitted_verbs_stay_blocked(cmd):
    """The guard that makes admitting sed and sort defensible.

    sed's write syntax lives INSIDE the quoted program, where the stripper has
    already deleted it — so the raw-string check in has_bash_write_pattern is the
    only thing standing behind the allowlist entry, and the hook's ordering
    (write check first, verdict overrides the allowlist) is what makes it bind.
    """
    assert is_write(cmd), f"write-capable form not caught: {cmd!r}"
    assert not gate_allows(cmd), f"write-capable form reached the allowlist: {cmd!r}"


@pytest.mark.parametrize("cmd", ['awk \'{print > "out"}\' f', "uniq input.txt output.txt"])
def test_deliberate_exclusions_stay_excluded(cmd):
    """Documents two omissions as decisions, so a later widening trips here.

    awk is a language with unrestricted `print > file` and `system()`, both living
    inside the quoted program the stripper removes — there is no honest check to
    make. uniq's SECOND positional operand is an output file, and quoted operands
    collapse to nothing under the stripper, so operand counting cannot see it.
    `sort -u` covers the same need and is guarded.
    """
    assert not gate_allows(cmd), f"a write-capable verb was admitted: {cmd!r}"


# 832 T-1902: test_base_extraction_does_not_fork removed. It pinned T-405's fork-free base
# extraction, which upstream later replaced with its own (`awk '{print $1}' | sed` in
# _fw_single_command_is_safe, be.120). The base extraction is upstream's code; its cost is theirs.


def test_no_second_copy_of_the_redirect_predicate():
    """Level C guard: one redirect implementation, not two.

    The original defect was not the regex — it was that there were TWO regexes
    for one question and only one of them was ever hardened. This fails if a
    second copy reappears.
    """
    # Comment lines are excluded deliberately: the fix's own comments quote the
    # retired regex verbatim, on purpose, so the next reader knows what was wrong
    # and why. Only executable lines can reintroduce the defect.
    code = "\n".join(
        line
        for line in LIB.read_text().splitlines()
        if not line.lstrip().startswith("#")
    )
    assert "[^>]>[^>]" not in code, "the drifted redirect regex is back"
    # 832 T-1902: our _sc_strip_quoted became upstream's _fw_strip_quoted; the rule is the same.
    assert code.count("_fw_strip_quoted()") == 1
    assert "_sc_strip_quoted()" not in code


# --------------------------------------------------------------------------
# T-636: the conservative verb scan above meets an argument it must not judge.
#
# `test_destructive_verbs_are_judged_conservatively` documents the asymmetry and
# the price it charges: a quoted mention of a destructive verb reads as a write.
# That price is paid by whoever writes the command, and it is cheap — until the
# command is `fw note`, whose entire argument is prose, and whose prose in this
# project is overwhelmingly ABOUT shell behaviour.
#
# The observed failure: an observation about a runner that `rm -f`s a shared path
# could not be filed, and was refused with "No active task" — the one message
# guaranteed to send the reader to the remedy T-390 added the note exemption to
# avoid. These two blocks pin both sides of the resulting boundary.
# --------------------------------------------------------------------------

PROSE_VERBS_ON_THE_SAFE_LIST = [
    'fw note "the runner greps a shared path and rm -f s it"',
    'fw note "tee writes a second copy"',
    "fw context add-learning \"a census that rm's its own fixture is not idempotent\"",
    'fw context add-pattern failure "rmdir on a non-empty dir"',
    'fw context add-decision "chose tee over a redirect"',
    'fw task create --name "rmdir leaves the parent behind"',
    "bin/fw note \"path-qualified fw still counts\"",
    ".agentic-framework/bin/fw note \"and a deep path with rm in the text\"",
]


@pytest.mark.parametrize("cmd", PROSE_VERBS_ON_THE_SAFE_LIST)
def test_prose_arguments_do_not_veto_their_own_verb(cmd):
    """The framework must be able to record sentences about destructive commands."""
    assert gate_allows(cmd), f"a stored-prose verb was vetoed by its own text: {cmd!r}"


def test_git_commit_message_is_prose_too():
    """`fw git commit` is NOT on the no-task allowlist — the hook admits it by a
    separate branch (T-2054, checkpointing completed work). So the corpus can only
    assert the half that lives in this library: its message must not read as a write.
    Asserting gate_allows here would encode the hook's branch in the wrong file.
    """
    assert not is_write('fw git commit -m "drop the rm -rf call"')


@pytest.mark.parametrize(
    "cmd",
    [
        # Outside the quotes: the exemption scans the STRIPPED string, it does not
        # skip the scan, so a second clause is judged exactly as before.
        'fw note "harmless" && rm -rf /tmp/x',
        'fw note "harmless"; tee /tmp/x',
        # A command substitution IS a route from the argument back to the shell,
        # which is the execution case the asymmetry is actually about.
        'fw note "$(rm -rf /tmp/x)"',
        "fw note \"`rm -rf /tmp/x`\"",
        # Near-misses on the verb list. The set is closed by construction and
        # matched on whole tokens, not prefixes.
        'fw notes-something-else "rm -rf"',
        'fw noteworthy "rm -rf"',
        'fw task update T-1 --status "rm -rf"',
        'fw context add-thing "rm -rf"',
    ],
)
def test_the_prose_exemption_does_not_widen_the_gate(cmd):
    assert is_write(cmd), f"the exemption let a real write through: {cmd!r}"


def test_the_prose_verb_helper_does_not_fork():
    """Same perf contract as test_base_extraction_does_not_fork, for the same
    reason: this helper is called from has_bash_write_pattern, so it runs on every
    Bash tool call. The first draft used three awks and the corpus caught it.
    """
    code = LIB.read_text()
    start = code.index("_sc_is_framework_prose_verb() {")
    body = code[start : code.index("\n}", start)]
    executable = "\n".join(
        line for line in body.splitlines() if not line.lstrip().startswith("#")
    )
    for forking in ("awk ", "sed ", "$(echo", "| cut"):
        assert forking not in executable, f"{forking!r} forks a process per Bash call"


# --------------------------------------------------------------------------
# T-638 — the T-2054 commit exemption admits a command with NO ACTIVE TASK, so
# it is the one predicate here whose false-green is a governance bypass rather
# than an inconvenience. It used to ask whether the command CONTAINED
# `git commit`, unanchored, on the unstripped string.
#
# `commit_only` is the predicate the hook now calls. The end-to-end proof (the
# real hook vs a mutant carrying the old regex) lives in
# tools/_t638-commit-exemption-is-clause-scoped.sh; what is pinned here is the
# predicate's own contract, in the corpus that runs on every change to this lib.
# --------------------------------------------------------------------------


def commit_only(cmd):
    """832 T-1902: our _sc_is_commit_only_command was dropped for upstream's clause
    (_fw_is_git_commit_clause, T-1167), so the exemption is asked of the hook itself: is the
    command admitted with no active task? While the old name was called, every "must NOT get the
    exemption" case below passed on a missing function and measured nothing."""
    return hook_allows(cmd)


@pytest.mark.parametrize(
    "cmd",
    [
        # The bare form the exemption exists for.
        'git commit -m "T-1: y"',
        # The project's documented copy-pasteable shape.
        # 832 T-1902: {ROOT} is the project the hook runs for (the sandbox). Upstream admits a cd only
        # into this project (T-4108), so a literal /opt/832-Workflow-designer is rightly refused there.
        'cd {ROOT} && git commit -m "T-1: y"',
        # The real post-completion form: `git add` is safe-listed precisely so
        # this composes. A hand-rolled second allowlist would have missed it.
        'git add -A && git commit -m "T-1: y"',
        'git commit -m "T-1: y" && git push',
        # A separator INSIDE the message is message text. This is why the split
        # runs on the quote-stripped command and not the raw one.
        'git commit -m "T-1: msg with ; a semicolon"',
        'git commit -m "T-1: fix a && b"',
    ],
)
def test_real_commits_keep_the_exemption(cmd):
    if "{ROOT}" in cmd:
        hook_allows("true")  # creates the sandbox
        cmd = cmd.replace("{ROOT}", _SANDBOX[0])
    assert commit_only(cmd), f"a legitimate post-completion form lost the exemption: {cmd!r}"


@pytest.mark.parametrize(
    "cmd",
    [
        # The hole: every clause of a compound command rode in on the first one.
        'git commit -m "T-1: y"; touch /tmp/t638-marker',
        'git commit -m "T-1: y" && touch /tmp/t638-marker',
        # Flagged as a write upstream, then admitted here — the hook's write
        # check falls through rather than exiting, so this branch was its override.
        'git commit -m "T-1: y" | tee /tmp/t638-marker',
        'git commit -m "T-1: y" > /tmp/t638-marker',
        # A QUOTED ARGUMENT that merely says the words. Nothing is committed.
        'someunknownbinary --flag "please git commit this"',
        'echo "remember to git commit" && touch /tmp/t638-marker',
        # Substitution is opaque to a clause check, so it never takes the
        # exemption — same call T-636 made for the prose verbs.
        'git commit -m "$(cat /etc/hostname)"',
        "git commit -m \"`cat /etc/hostname`\"",
        # 832 T-1902: "git push" and "git add -A" (not a commit at all) dropped from this list: asked
        # of the hook, both are admitted on their own through the allowlist, which is the
        # composition rule the next test documents, not the commit exemption.
    ],
)
def test_mentions_and_compounds_do_not_get_the_exemption(cmd):
    assert not commit_only(cmd), f"admitted with no active task: {cmd!r}"


def test_a_safe_listed_clause_alongside_the_commit_is_admitted_on_purpose():
    """`git commit … || curl …` IS admitted, and that is the composition rule
    working rather than a hole.

    The predicate's contract is "every clause would be admissible on its own with
    no active task, and at least one is the commit". `curl` is on the safe list,
    so `curl …` alone already passes this gate; pairing it with a commit admits
    nothing new. Writing this down because the natural reading of the block list
    above is that any second clause is suspect, and a future reader "fixing" this
    would break `git add && git commit` by the same stroke.

    Whether `curl` BELONGS on the safe list is a separate question with a real
    answer — `curl -o f` and `wget -O f` write a file with no shell redirect,
    which is exactly the admission rule the list states for itself and applies to
    `awk` and `uniq`. Filed separately; one bug, one task. It is not this
    predicate's defect and must not be fixed by widening this one.
    """
    assert commit_only('git commit -m "T-1: y" || curl http://example.com')
    assert is_safe("curl http://example.com"), (
        "premise of this test: curl is independently safe-listed"
    )


# --------------------------------------------------------------------------
# T-640 — curl and wget write a file with NO shell redirect, which is the exact
# admission rule this list states for itself (and the basis on which it excludes
# awk and uniq). They were on the allowlist with no guard behind them.
# --------------------------------------------------------------------------

FETCHERS_THAT_WRITE = [
    "curl -o /tmp/f http://example.com",
    "curl --output /tmp/f http://example.com",
    "curl -O http://example.com/f.txt",
    # Bundled short flags — a bare `-O` anchor misses this one.
    "curl -sO http://example.com/f.txt",
    "curl --remote-name http://example.com/f",
    # No flag at all: wget's DEFAULT is to write into the working directory.
    "wget http://example.com/f.txt",
    "wget -O /tmp/f http://example.com",
]


@pytest.mark.parametrize("cmd", FETCHERS_THAT_WRITE)
def test_fetchers_that_write_a_file_are_writes(cmd):
    # 832 T-1902: upstream refuses these at the allowlist (curl/wget write options), not in
    # has_bash_write_pattern, so the gate's verdict is what is pinned (tools/_t640 the same).
    assert not gate_allows(cmd), f"admitted with no active task: {cmd!r}"
    assert not hook_allows(cmd), f"the hook admits it with no active task: {cmd!r}"


FETCHERS_THAT_READ = [
    "curl -sf http://example.com/y",
    "curl -s http://example.com | jq .",
    # The /resume skill's own step-5 shape. Already a regression anchor for T-404;
    # this task must not become the third mechanism that blocks it.
    'curl -sf "$WURL/"',
    # curl's directory option is harmless on its own — and it is the near-miss the
    # separator alternation exists to exclude.
    "curl --output-dir /tmp http://example.com",
    "curl http://example.com -H 'a: b'",
]


@pytest.mark.parametrize("cmd", FETCHERS_THAT_READ)
def test_read_only_fetches_stay_admitted(cmd):
    if cmd in UPSTREAM_GATED_READS:
        expect_upstream_block(cmd)
    assert not is_write(cmd), f"read-only fetch flagged as a write: {cmd!r}"
    assert gate_allows(cmd), f"read-only fetch refused: {cmd!r}"


def drift_target(cmd):
    """Return the task the focus-drift gate targets, or '' for none.

    832 T-1902: our _sc_drift_target is gone; the gate's extractor is _fw_extract_drift_target (with
    _fw_drift_target_in_clause) in check-active-task.sh, which runs top-level code and so cannot be
    sourced. Both functions are lifted out of it, as tools/_t1005-drift-target-clause-scoped.py does.
    """
    src = HOOK.read_text()

    def fn(name):
        a = src.index(name + "() {")
        return src[a : src.index("\n}\n", a) + 3]

    fns = fn("_fw_drift_target_in_clause") + fn("_fw_extract_drift_target")
    script = f'source "{LIB}"; {fns} _fw_extract_drift_target "$1"'
    env = {"HOME": os.environ.get("HOME", "/root"), "PATH": os.environ.get("PATH", "/usr/bin:/bin")}
    return subprocess.run(
        ["bash", "-c", script, "_", cmd], capture_output=True, text=True, env=env
    ).stdout.strip()


@pytest.mark.parametrize(
    "cmd,expected",
    [
        # Genuine targets — the gate's reason to exist.
        ("fw task update T-1 --status issues", "T-1"),
        ("/opt/p/.agentic-framework/bin/fw task update T-42 --status work-completed", "T-42"),
        ('fw context add-learning "x" --task T-7', "T-7"),
        ('git commit -m "T-9: real commit"', "T-9"),
        ("git commit -m 'T-9: single quoted'", "T-9"),
        # T-639: mentions. The command acts on nothing.
        ('echo "the form is: git commit -m \\"T-1: msg\\""', ""),
        ('echo "next run fw task update T-1 --status issues"', ""),
        ('bash tools/probe.sh " git commit -m \\"T-1: fixture\\""', ""),
        ('grep -c " fw task update T-1" tools/t.sh', ""),
        # The id must PREFIX the message. A task named in the body is a reference,
        # not a target — commit-msg enforces the prefix, so that is the definition
        # the rest of the framework already uses.
        ('git commit -m "T-9: supersedes the approach in T-1: see notes"', "T-9"),
        # Not a commit invocation at all, so the -m value is irrelevant.
        ('echo "git commit -m \\"T-1: x\\"" > /dev/null', ""),
    ],
)
def test_drift_target_reads_the_target_not_the_mention(cmd, expected):
    assert drift_target(cmd) == expected, f"wrong drift target for {cmd!r}"


# 832 T-1902: test_the_drift_predicate_does_not_fork, test_the_commit_predicate_does_not_fork and
# test_the_hook_fails_closed_if_the_predicate_is_missing removed. They pinned the structure of our
# _sc_drift_target and _sc_is_commit_only_command (T-638/T-639), which later upgrades replaced with
# upstream's _fw_extract_drift_target and _fw_is_git_commit_clause. The behaviour they protected is
# pinned above against the real hook (commit exemption, mentions and compounds) and the real
# extractor (drift target), and by tools/_t1005-drift-target-clause-scoped.py in core.


def test_no_832_helper_name_is_called_that_no_longer_exists():
    """The rot this file suffered, as a check: a test that calls a function the library no longer
    defines either fails for the wrong reason or, for a must-NOT assertion, passes on nothing."""
    code = LIB.read_text() + HOOK.read_text()
    this = pathlib.Path(__file__).read_text()
    for name in ("_sc_is_commit_only_command", "_sc_drift_target", "_sc_strip_quoted"):
        assert f"{name}() {{" not in code, f"{name} is back in the library; re-pin its tests"
        assert f'_call("{name}"' not in this, f"a test still calls the removed {name}"
