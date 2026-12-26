# Operator job for tools/runme-launcher.sh (T-1055). DEFINITIONS ONLY.
# T-1933: GitHub rulesets for the designer repo (operator's choice, 2026-12-26).
JOB_TITLE="GitHub rulesets: master and bleeding-edge cannot be deleted or force-pushed; designer-v* tags cannot be moved or deleted"
JOB_TASK="T-1933"
JOB_WHY="GitHub is origin since T-1928, and nothing protects the repo there. This creates two rulesets with an empty
bypass list, so they bind you and the agent alike. (1) Branches master and bleeding-edge: no deletion, no force push.
(2) Tags designer-v*: no update (a released tag cannot move), no deletion; creating new tags stays allowed. Nothing
else is required (no pull requests, no status checks): the agent pushes directly and the pre-push gate is the quality
gate, so normal pushes and the release job's fast-forward of master work as before. A ruleset whose name already
exists is left alone. Undo: GitHub repo Settings, Rules, Rulesets, delete the ruleset."
REPO="DimitriGeelen/workflow-designer"
RS_BRANCH="master and bleeding-edge"
RS_TAG="designer release tags"

preflight() {
    check "gh is logged in to github.com" 'gh auth status --hostname github.com >/dev/null 2>&1'
    check "you are admin on $REPO (rulesets need admin)" '[ "$(gh api "repos/$REPO" --jq .permissions.admin)" = true ]'
}

steps() {
    step_outward "Create ruleset \"$RS_BRANCH\" (no deletion, no force push)" 'do_branch'
    step_outward "Create ruleset \"$RS_TAG\" (designer-v*: no update, no deletion)" 'do_tag'
    step_outward "Read both rulesets back from GitHub and check them" 'do_verify'
}

rs_exists() {
    gh api "repos/$REPO/rulesets" --jq '.[].name' | grep -qxF "$1"
}
rs_create() {   # $1 name, $2 JSON body
    if rs_exists "$1"; then echo "ok  ruleset \"$1\" already exists: left as it is"; return 0; fi
    printf '%s' "$2" | gh api --method POST "repos/$REPO/rulesets" --input - --jq '"ok  created ruleset \(.name) (id \(.id))"'
}
do_branch() {
    rs_create "$RS_BRANCH" '{"name":"master and bleeding-edge","target":"branch","enforcement":"active","bypass_actors":[],
      "conditions":{"ref_name":{"include":["refs/heads/master","refs/heads/bleeding-edge"],"exclude":[]}},
      "rules":[{"type":"deletion"},{"type":"non_fast_forward"}]}'
}
do_tag() {
    rs_create "$RS_TAG" '{"name":"designer release tags","target":"tag","enforcement":"active","bypass_actors":[],
      "conditions":{"ref_name":{"include":["refs/tags/designer-v*"],"exclude":[]}},
      "rules":[{"type":"update","parameters":{"update_allows_fetch_and_merge":false}},{"type":"deletion"}]}'
}
rs_show() {   # $1 name: one line "enforcement|bypass count|includes|rule types"
    local id
    id=$(gh api "repos/$REPO/rulesets" --jq ".[] | select(.name == \"$1\") | .id") || return 1
    [ -n "$id" ] || { echo "MISSING"; return 0; }
    gh api "repos/$REPO/rulesets/$id" --jq '"\(.enforcement)|\(.bypass_actors | length)|\(.conditions.ref_name.include | sort | join(","))|\([.rules[].type] | sort | join(","))"'
}
do_verify() {
    local b t ok=0
    b=$(rs_show "$RS_BRANCH") || return 1
    t=$(rs_show "$RS_TAG") || return 1
    echo "  $RS_BRANCH: $b"
    echo "  $RS_TAG: $t"
    [ "$b" = "active|0|refs/heads/bleeding-edge,refs/heads/master|deletion,non_fast_forward" ] || { echo "the branch ruleset is not as intended"; ok=1; }
    [ "$t" = "active|0|refs/tags/designer-v*|deletion,update" ] || { echo "the tag ruleset is not as intended"; ok=1; }
    [ "$ok" = 0 ] && echo "ok  both rulesets are active, nobody bypasses them, and they hold exactly the intended rules"
    return $ok
}
