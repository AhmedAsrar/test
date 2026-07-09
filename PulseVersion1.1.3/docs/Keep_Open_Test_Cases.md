# Pulse v1.1.2 — "Keep open" (Sidebar Pin) · Manual Test Cases

- **Control:** "Keep open" (bottom of the sidebar rail)
- **Scope:** global (available on every page; not a route)
- **Behaviour:** pins the auto-collapsing rail open; toggles **Keep open ↔ Collapse**
- **Persistence:** in-memory only (does **not** survive a reload)
- **Role used:** Organization Admin (`orgadmintest@alt-pulse.com`)
- **Automated coverage:** `tests/keep-open.spec.ts`

> Legend — **P** Positive · **N** Negative · **E** Edge. "Auto" = also automated.
>
> Rail widths observed: **collapsed ≈ 80px**, **expanded ≈ 288px**.

---

## 1. Default rail behaviour (unpinned)

| ID | Type | Steps | Expected result | Auto |
|----|------|-------|-----------------|:---:|
| KO-01 | P | Load a page, pointer away from the rail | Rail is **collapsed** (icons only, ≈80px) | ✅ |
| KO-02 | P | Hover over the rail | Rail **expands** (≈288px) showing labels + bottom controls | ✅ |
| KO-03 | P | Move the pointer off the rail | Rail **collapses** again | ✅ |
| KO-04 | P | Observe the pin control when expanded | Button reads **"Keep open"** at the bottom | ✅ |

## 2. Pinning (Keep open)

| ID | Type | Steps | Expected result | Auto |
|----|------|-------|-----------------|:---:|
| KO-05 | P | Expand the rail → click **Keep open** | Rail is pinned; button label changes to **"Collapse"** | ✅ |
| KO-06 | P | With the rail pinned, move the pointer to the main content | Rail **stays expanded** (≈288px) | ✅ |
| KO-07 | P | Navigate to another module while pinned | Rail remains expanded across pages | Manual |
| KO-08 | P | Content area reflows | Main content adjusts to the wider (pinned) rail | Manual |

## 3. Un-pinning (Collapse)

| ID | Type | Steps | Expected result | Auto |
|----|------|-------|-----------------|:---:|
| KO-09 | P | While pinned, click **Collapse** | Rail un-pins; button label returns to **"Keep open"** | ✅ |
| KO-10 | P | After un-pinning, move the pointer away | Rail **auto-collapses** to ≈80px again | ✅ |
| KO-11 | P | Label toggles cleanly Keep open ↔ Collapse across repeated clicks | No stuck/half state | ✅ |

## 4. Persistence & robustness

| ID | Type | Steps | Expected result | Auto |
|----|------|-------|-----------------|:---:|
| KO-12 | E | Pin the rail, then **reload** | Pin does **not** persist — rail is collapsed again (in-memory only) | ✅ |
| KO-13 | E | Pin, navigate away and back | Verify whether the pin holds within the session (in-memory) | Manual |
| KO-14 | P | No console errors when toggling the pin | Clean toggle | Manual |
| KO-15 | E | Pin/unpin rapidly (spam) | Ends in a consistent state matching the label | Manual |
| KO-16 | E | Narrow / small viewport | Rail behaviour remains usable (known limitation: Settings pages not fully responsive) | Manual |

---

### Findings / observations captured during this pass

- The rail is **hover-expand / leave-collapse** by default (≈80px ↔ ≈288px). "Keep open" **pins** it expanded; the same button then reads **"Collapse"** to un-pin.
- ⚠️ **The pin is not persisted** — it is in-memory React state and **resets to unpinned/collapsed after a reload**. If a persistent "keep sidebar open" preference is intended, this is a gap worth confirming with the dev team.
- ✅ **Environment left in the default (unpinned) state** after this pass.
