# T-1946: giving our own 24 maps v1.1 io where their source supports it

**Status:** EXPLORING. No build before a GO decision.

## Question

The designer's io hierarchy (T-1943, slice A of T-1937) shows a v1.1 io as object → fields → rules. Our 24 corpus
maps (`examples/aef-processes/rendered/`) carry 43 io, all plain v1 (name, type, required), so our dogfood pass
never exercises it (T-1937 F3). The operator asked (2026-12-26) that our own workflows be updated so it does.

The catch: v1.1 io names objects, systems, fields and expectations. Adding them is authoring, and must come from a
source (the map's own documentation, AEF's field catalog for AEF's objects), never be invented to make the panel look
full. IW-1..IW-4 are in the task file.

## Starting evidence

- Census, T-1937 F3: 43 io in 10 of 24 maps, all v1.
- The kit's AUTHORING section 4b and its exemplar (T-1925) say how a source-backed io is written, and that a step
  whose source does not say what it reads or writes keeps an `Open:` line instead.
- AEF's maps already carry v1.1 io; T-1945 asks AEF for read-only copies as fixtures, which may cover the need on its
  own (IW-4).

## Findings

(none yet)

## Dialogue Log

- 2026-12-26, operator: "we should have updated our own workflows in the 832 workflow design and run another dog food
  test on 999 AEF agents … then review, because it needs to be a generic capability transferable to a number of
  projects." Outcome: T-1945 (dogfood on AEF's maps), this inception (our own maps), slice A finished first.
