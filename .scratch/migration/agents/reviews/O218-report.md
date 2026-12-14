# O218 builder report: stopped at the first run of the cases

NOT done: the whole step. The first run of the cases found one case the brief's rules get wrong (Collapse All with a rename of a root's top-level row while no folder below the root is open), so no code was changed; the builder waits for the orchestrator's ruling on that case. `git status --short` in the worktree prints nothing.

## Open items of the state file (verbatim)

"None."

## The case the brief's rules get wrong

The rule, item 3 of "What to build": "Collapse All ends a rename whose row it hides, that is every rename except one of a root's top-level row." The case: "Collapse All with a rename of `a/b/here`: `naming` is null; with a rename of a root's top-level row `here`: unchanged."

The two halves of that sentence give different answers when Collapse All is pressed with no folder open below the roots. `collapsedAll` (`src/lib/state/sources/explorer/view/place.ts`, the second step its doc comment names) then closes the roots themselves, so the top-level row `here` is hidden. "Ends a rename whose row it hides" (and ruling 863 (a), "closing a folder ends a rename inside it", the root's row being a folder row) gives `naming` null; "every rename except one of a root's top-level row" and the case's "unchanged" give the rename kept. The first run on the unchanged tree:

```
C14 collapse all, top-level here, a open: ["r:"] r:[open] a[closed] here<rename> naming={"mode":"rename","root":"r","path":"here"}
C14 collapse all, top-level here, nothing open below the root: [] r:[closed] naming={"mode":"rename","root":"r","path":"here"}
```

With `a` open, Collapse All keeps the root open and the row `here` stays drawn, and both halves agree (unchanged). With only the root open, `collapsedAll` answers `[]`, the root closes and the row is hidden, and the halves disagree. In a tab rooted at a folder (`from`) or while a filter is typed, `collapsedAll` never closes the head, so there the halves agree.

The two readings, for the ruling:

- (a) End the rename whenever Collapse All hides its row: a rename of a top-level row ends only when Collapse All closes the root itself (its second press). This follows the ruling's "closing a folder ends a rename inside it" for the root's row, and matches what a press on the root's row does under item 3 ("Closing a root's row ends a rename of any row under that root"). The builder's recommendation, as a judgment.
- (b) Keep every rename of a top-level row through Collapse All, as the case says, even when the root closes: the rename stays hidden under the closed root and its input shows again when the root is opened. It forces nothing open (a root's row is never drawn open by a rename, `tree-rows.ts:175-187`), so nothing sticks, but a closed root then hides a live rename, which item 3 ends for a press on the root's row.

## The cases' first run, on the unchanged tree

Every case ran in one command typed on the command line, written to no file. It draws `treeRows` over a synthetic listing, and models a press as `toggle` writes it today (`tab-actions.ts:69-75`: `setExpanded(expanded, rowKey(row), !row.open)`, `naming` untouched), Collapse All as `collapsedAll`, and the Notes section as `noteRows`. A row prints as its path, `[open]` or `[closed]` for a folder, and `<rename>` or `<new>` for the row being named.

```
node --experimental-strip-types --no-warnings -e '
const {treeRows} = await import("./src/lib/state/sources/explorer/rows/tree-rows.ts");
const {setExpanded, collapsedAll, rowKey} = await import("./src/lib/state/sources/explorer/view/place.ts");
const {namingStarted} = await import("./src/lib/state/sources/explorer/naming.ts");
const {noteRows} = await import("./src/lib/state/sources/explorer/notes/note-tree.ts");
const D = (n)=>({name:n,kind:"dir",size:0}), F=(n)=>({name:n,kind:"file",size:0});
const L = {"r:":[D("a"),F("here")],"r:a":[D("b"),D("bc"),D("c")],"r:a/b":[F("here"),F("other")],"r:a/bc":[F("x")],"r:a/c":[F("x")],
  "r1:":[D("a")],"r1:a":[D("b")],"r1:a/b":[F("here")],"r2:":[D("a")],"r2:a":[D("b")],"r2:a/b":[F("here")]};
const e = (r,p)=>L[r+":"+p]??[];
const R = [{key:"r"}];
const show = (rows)=>rows.map(x=>(x.path===""?x.root+":":x.path)+(x.kind==="dir"?(x.open?"[open]":"[closed]"):"")+(x.editing?"<"+x.editing+">":"")).join(" ");
const find=(rows,root,p)=>rows.find(x=>x.root===root&&x.path===p);
// toggle as tab-actions.ts:69-75 writes it: only expanded, naming kept
const press=(st,roots,root,p)=>{const rows=treeRows(roots,e,st.expanded,null,st.naming);const row=find(rows,root,p);return {expanded:setExpanded(st.expanded,rowKey(row),!row.open),naming:st.naming};};
const draw=(st,roots=R)=>show(treeRows(roots,e,st.expanded,null,st.naming));
const out=(name,s)=>console.log(name+": "+s);
const rn=(path,root="r")=>({mode:"rename",root,path});
let s;
s={expanded:["r:","r:a","r:a/b"],naming:rn("a/b/gone")}; out("C1 drawn",draw(s)); s=press(s,R,"r","a/b"); out("C1 after press a/b",draw(s)+" naming="+JSON.stringify(s.naming));
s={expanded:["r:","r:a"],naming:rn("a/b/gone")}; out("C2 drawn",draw(s)); s=press(s,R,"r","a/b"); out("C2 after press 1",draw(s)); s=press(s,R,"r","a/b"); out("C2 after press 2",draw(s)+" naming="+JSON.stringify(s.naming));
s={expanded:["r:","r:a"],naming:rn("a/zz/gone")}; out("C3 drawn (a/zz not listed)",draw(s)+" naming="+JSON.stringify(s.naming));
s={expanded:["r:","r:a"],naming:rn("a/b/here")}; out("C5 drawn",draw(s));
s={expanded:["r:","r:a","r:a/b"],naming:rn("a/b/here")}; s=press(s,R,"r","a/b"); out("C6 after press a/b",draw(s)+" naming="+JSON.stringify(s.naming));
s={expanded:["r:","r:a","r:a/b"],naming:rn("a/b/here")}; s=press(s,R,"r","a"); out("C7 after press a",draw(s)+" naming="+JSON.stringify(s.naming)); s=press(s,R,"r","a"); out("C7 after reopening a",draw(s));
s={expanded:["r:","r:a","r:a/b"],naming:rn("a/b")}; s=press(s,R,"r","a/b"); out("C8 after press a/b",draw(s)+" naming="+JSON.stringify(s.naming));
s={expanded:["r:","r:a","r:a/b","r:a/bc"],naming:rn("a/bc/x")}; s=press(s,R,"r","a/b"); out("C9 after press a/b",draw(s)+" naming="+JSON.stringify(s.naming));
s={expanded:["r:","r:a","r:a/b","r:a/c"],naming:rn("a/b/here")}; s=press(s,R,"r","a/c"); out("C10 after press a/c",draw(s)+" naming="+JSON.stringify(s.naming));
s={expanded:["r:","r:a","r:a/b"],naming:rn("a/b/here")}; s=press(s,R,"r","a/c"); out("C11 after opening a/c",draw(s)+" naming="+JSON.stringify(s.naming));
const R2=[{key:"r1"},{key:"r2"}];
s={expanded:["r1:","r1:a","r1:a/b","r2:","r2:a"],naming:rn("a/b/here","r1")}; out("C12/C13 drawn",draw(s,R2)); let t=press(s,R2,"r1",""); out("C12 after press root r1",draw(t,R2)+" naming="+JSON.stringify(t.naming)); t=press(s,R2,"r2",""); out("C12 after press root r2",draw(t,R2)+" naming="+JSON.stringify(t.naming));
s={expanded:["r:","r:a","r:a/b"],naming:rn("a/b/here")}; t={expanded:collapsedAll(s.expanded,["r"],undefined,false),naming:s.naming}; out("C14 collapse all, a/b/here",JSON.stringify(t.expanded)+" "+draw(t)+" naming="+JSON.stringify(t.naming));
s={expanded:["r:","r:a"],naming:rn("here")}; t={expanded:collapsedAll(s.expanded,["r"],undefined,false),naming:s.naming}; out("C14 collapse all, top-level here, a open",JSON.stringify(t.expanded)+" "+draw(t)+" naming="+JSON.stringify(t.naming));
s={expanded:["r:"],naming:rn("here")}; t={expanded:collapsedAll(s.expanded,["r"],undefined,false),naming:s.naming}; out("C14 collapse all, top-level here, nothing open below the root",JSON.stringify(t.expanded)+" "+draw(t)+" naming="+JSON.stringify(t.naming));
const st=namingStarted(["r:","r:a","r:a/b"],"file",{root:"r",path:"a/b"}); s={expanded:st.expanded,naming:st.naming}; out("C15 drawn",draw(s)); s=press(s,R,"r","a/b"); out("C15 after press a/b",draw(s)+" naming="+JSON.stringify(s.naming));
const hub={root:"h",primary:true,folder:"notes",state:"ok",error:"",entries:[{path:"f",kind:"dir",modified:0},{path:"f/n.md",kind:"file",modified:0}]};
const tt=(k)=>k; const G=[{hub,root:{key:"h"}}];
out("C16 notes, rename f/n.md, f closed", show(noteRows(G,["h:notes"],{mode:"rename",root:"h",path:"notes/f/n.md"},tt)));
out("C16 notes, rename of a gone note f/gone.md, f closed", show(noteRows(G,["h:notes"],{mode:"rename",root:"h",path:"notes/f/gone.md"},tt)));
const Lh={"r:":[D("a")],"r:a":[F("y")]}; out("C17 dotfile .env renamed, listing without it (Show Hidden off)", show(treeRows(R,(r,p)=>Lh[r+":"+p]??[],["r:"],null,rn("a/.env"))));
'
```

Output as printed:

```
C1 drawn: r:[open] a[open] a/b[open] a/b/here a/b/other a/bc[closed] a/c[closed] here
C1 after press a/b: r:[open] a[open] a/b[open] a/b/here a/b/other a/bc[closed] a/c[closed] here naming={"mode":"rename","root":"r","path":"a/b/gone"}
C2 drawn: r:[open] a[open] a/b[open] a/b/here a/b/other a/bc[closed] a/c[closed] here
C2 after press 1: r:[open] a[open] a/b[open] a/b/here a/b/other a/bc[closed] a/c[closed] here
C2 after press 2: r:[open] a[open] a/b[open] a/b/here a/b/other a/bc[closed] a/c[closed] here naming={"mode":"rename","root":"r","path":"a/b/gone"}
C3 drawn (a/zz not listed): r:[open] a[open] a/b[closed] a/bc[closed] a/c[closed] here naming={"mode":"rename","root":"r","path":"a/zz/gone"}
C5 drawn: r:[open] a[open] a/b[open] a/b/here<rename> a/b/other a/bc[closed] a/c[closed] here
C6 after press a/b: r:[open] a[open] a/b[open] a/b/here<rename> a/b/other a/bc[closed] a/c[closed] here naming={"mode":"rename","root":"r","path":"a/b/here"}
C7 after press a: r:[open] a[closed] here naming={"mode":"rename","root":"r","path":"a/b/here"}
C7 after reopening a: r:[open] a[open] a/b[open] a/b/here<rename> a/b/other a/bc[closed] a/c[closed] here
C8 after press a/b: r:[open] a[open] a/b[closed]<rename> a/bc[closed] a/c[closed] here naming={"mode":"rename","root":"r","path":"a/b"}
C9 after press a/b: r:[open] a[open] a/b[closed] a/bc[open] a/bc/x<rename> a/c[closed] here naming={"mode":"rename","root":"r","path":"a/bc/x"}
C10 after press a/c: r:[open] a[open] a/b[open] a/b/here<rename> a/b/other a/bc[closed] a/c[closed] here naming={"mode":"rename","root":"r","path":"a/b/here"}
C11 after opening a/c: r:[open] a[open] a/b[open] a/b/here<rename> a/b/other a/bc[closed] a/c[open] a/c/x here naming={"mode":"rename","root":"r","path":"a/b/here"}
C12/C13 drawn: r1:[open] a[open] a/b[open] a/b/here<rename> r2:[open] a[open] a/b[closed]
C12 after press root r1: r1:[closed] r2:[open] a[open] a/b[closed] naming={"mode":"rename","root":"r1","path":"a/b/here"}
C12 after press root r2: r1:[open] a[open] a/b[open] a/b/here<rename> r2:[closed] naming={"mode":"rename","root":"r1","path":"a/b/here"}
C14 collapse all, a/b/here: ["r:"] r:[open] a[closed] here naming={"mode":"rename","root":"r","path":"a/b/here"}
C14 collapse all, top-level here, a open: ["r:"] r:[open] a[closed] here<rename> naming={"mode":"rename","root":"r","path":"here"}
C14 collapse all, top-level here, nothing open below the root: [] r:[closed] naming={"mode":"rename","root":"r","path":"here"}
C15 drawn: r:[open] a[open] a/b[open] a/b/<new> a/b/here a/b/other a/bc[closed] a/c[closed] here
C15 after press a/b: r:[open] a[open] a/b[closed] a/bc[closed] a/c[closed] here naming={"mode":"file","root":"r","path":"a/b"}
C16 notes, rename f/n.md, f closed: notes[open] notes/f[open] notes/f/n.md<rename>
C16 notes, rename of a gone note f/gone.md, f closed: notes[open] notes/f[open] notes/f/n.md
C17 dotfile .env renamed, listing without it (Show Hidden off): r:[open] a[open] a/y
```

Each case by its name, with what the run shows on the unchanged tree:

- Rename of `a/b/gone`, `a/b` open in `expanded`, no `gone` in its listing (C1): `a/b` is drawn open; after a press on `a/b` it is still drawn open and `naming` is kept. No code drops the rename (below).
- The same with `a/b` closed in `expanded`, the case on Axel's machine (C2): `a/b` is drawn open although `expanded` lacks it; two presses leave it open and `naming` kept.
- `a/b` itself gone (C3): the run stands for it with `a/zz`, which `a`'s listing lacks. No row `a/zz` is drawn and `naming` is kept; nothing on the tree reads a `missing` answer for a rename (below).
- `a/b`'s listing still loading, or failed with another error (C4): `naming` is kept, as in every case, since nothing on the tree drops a rename. `grep -n "naming"` over `rooted-tree.svelte.ts`, `tab-actions.ts` and `notes-section.svelte.ts` prints only `rooted-tree.svelte.ts:138: view.naming,` (passed to `treeRows`), `tab-actions.ts:19` and `:127` (`namingStarted`), and `notes-section.svelte.ts:33`, `:81`, `:129`, `:135`, `:201`: no line reads a listing for a rename or writes `naming: null`.
- `a/b/here` exists, `a/b` not in `expanded` (C5): `a/b` is drawn open with the rename row `a/b/here<rename>` in it.
- `a/b/here` drawn in its open folder, press on `a/b` (C6): `a/b` stays drawn open, `naming` kept.
- `a/b/here`, press closing `a` (C7): `a` closes, `naming` is kept, and reopening `a` draws `a/b` open with the rename again.
- Rename of the folder `a/b` itself, press closing `a/b` (C8): `a/b` closes, its row stays the rename row in `a`, `naming` unchanged.
- Rename of `a/bc/x`, press closing `a/b` (C9): `naming` unchanged.
- `a/b/here`, press closing the sibling `a/c` (C10): `naming` unchanged.
- `a/b/here`, press opening a closed folder (C11, `a/c`): `naming` unchanged.
- Rename under `r1`, press closing root `r1` (C12): `r1` closes, `naming` kept; closing `r2`: unchanged.
- Two roots holding the same relative path (C13): under `r2`, `a/b` is drawn closed while `r1`'s `a/b` is held open by the rename, so `r2` is not touched by `r1`'s rename.
- Collapse All with `a/b/here` (C14): `expanded` becomes `["r:"]`, the row is hidden, `naming` kept. With a top-level `here`: kept, the root open when `a` was open, the root closed when nothing below it was (the case under "The case the brief's rules get wrong").
- New file pending in `a/b`, press closing `a/b` (C15): `a/b` closes, `naming` unchanged (`{"mode":"file",...}`).
- The Notes section (C16): a rename of `notes/f/n.md` draws `f` open although `expanded` holds only the group; a rename of the gone `notes/f/gone.md` also draws `f` open, with no rename row, and nothing drops it.
- A dotfile renamed while Show Hidden is off (C17): the listing lacks `.env`, `a` is drawn open by `expanded`, no rename row is drawn; nothing drops `naming`.

## What the build does once the case is ruled

Nothing below is built yet; it is the plan the ruling resumes, stated so the ruling can correct it.

- `naming.ts` gains the pure functions: the folder that holds a rename's row; whether a rename's row lies strictly under a folder of its root; whether a rename's row is among a folder's entries, the entries read only for that folder; whether a saved rename is gone on a folder's answer (entries, `missing`, or no answer yet); and whether Collapse All hides a rename's row, written to the ruled reading.
- The Files view and a project card's tree judge the drop only on a settled answer of the tree's own pair of toggles (`settledEntries`), with `listing` called to ask the server and to read the error word. `listing` alone falls back to another pair's answer while this pair's is loading (`fs.svelte.ts` `otherForm`), which would drop a rename of a dotfile with Show Hidden on when another tree held the listing without it.
- The Notes section reads its answer from `fs.notes()`: no answer while loading or after a failed read, `missing` for a hub whose state is `none`, no answer for `refused` and `unreadable`, and the hub's entries for `ok`. A rename under a root the notes answer names no hub for is kept, since the roots may not be read yet.

## DONE / NOT DONE

| Item | State | Proof |
| --- | --- | --- |
| First run of every case | DONE | the command and output above |
| Items 1 to 5 of "What to build" | NOT DONE | stopped before any change; `git status --short` prints nothing |
| Verify checks 1 to 8 | NOT DONE | not run, no change made |

## Files

None changed. `.agents/scratch/unused-exports-base.txt`, the orchestrator's base list, is left in place for check 5 of the resumed step.
