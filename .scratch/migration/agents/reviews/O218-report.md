Everything in the brief is done

One check needs a note: under machine load (load average 13 to 16), `tests/checks/source/history.test.ts` "names no package id, date or session in any comment" timed out at its 5000 ms limit in the brief's run. Run alone with `--testTimeout=60000`, its assertion passes in 7366 ms. The test file is not changed by the step and no timeout in the tree was changed (check 4 below).

## Open items of the state file (verbatim)

"None."

## The cases

### The first run, on the unchanged tree

The first run is in the earlier version of this report, which the orchestrator read before ruling. Its command and output stand. What each case gave on the unchanged tree:

- C1: `a/b` drawn open, still open after a press, `naming` kept.
- C2: `a/b` drawn open though `expanded` lacks it, still open after two presses, `naming` kept.
- C3 and C4: `naming` kept, since no code read a listing for a rename. `grep -n "naming"` over the three view files printed no line that writes `naming: null` outside the input's own Escape and commit.
- C5: `a/b` drawn open with the rename row.
- C6: `a/b` stays open, `naming` kept.
- C7: `a` closes and `naming` is kept, and reopening `a` shows the rename again.
- C8 to C11 and C15: `naming` unchanged.
- C12: closing root `r1` keeps `naming`.
- C13: `r2` is untouched.
- C14: Collapse All keeps every rename, the one under `a/b` hidden. With a top-level `here` and nothing open below the root, the root closes (`[] r:[closed]`) and `naming` is kept.
- C16: the Notes folder `f` is drawn open for a rename, also for a gone note.
- C17: the dotfile rename is kept.

### The case the brief's rules got wrong, and the ruling

The rule, item 3: "Collapse All ends a rename whose row it hides, that is every rename except one of a root's top-level row." When nothing is open below the roots, `collapsedAll` closes the roots too, and the two halves then disagree for a top-level row. First run: `C14 collapse all, top-level here, nothing open below the root: [] r:[closed] naming={"mode":"rename","root":"r","path":"here"}`.

The orchestrator's ruling, `.scratch/migration/agents/briefs/O218-cases.md`: "Collapse All ends a rename whenever it hides the rename's row. A rename of a root's top-level row is kept when the root stays open, and ends when Collapse All closes the root itself." Case 14 then reads: with folder `a` open below the root, the rename of `here` is unchanged; with nothing open below the root, `naming` is null. The ruling also confirms the builder's notes:

- The drop in the Files view and a project card's tree is judged only on a settled answer for the tree's own toggles.
- The Notes section drops a rename on hub state `none`, or when the entries lack the note.
- The Notes section keeps a rename while loading, after a failed read, for `refused` and `unreadable`, and for a root with no notes group.

### The final run, after the last change

This command was typed on the command line. It writes no file in the step's diff.

- **Press:** modelled as `toggle` writes it now: `setExpanded` plus `namingOnToggle`.
- **Collapse All:** modelled as `collapseAll` writes it now: `collapsedAll` plus `renameCollapsed` over the heads.
- **The drop:** modelled as the effect in `rooted-tree.svelte.ts` runs it: `renameGone(naming, folderRead(listing, settledEntries))`.
- **The Notes section's answer:** given as `notesRead` builds it: `noteEntries(hub, folder)` for a hub in state `ok`, and `missing` for state `none`.

```
node --experimental-strip-types --no-warnings -e '
const {treeRows} = await import("./src/lib/state/sources/explorer/rows/tree-rows.ts");
const {setExpanded, collapsedAll, rowKey} = await import("./src/lib/state/sources/explorer/view/place.ts");
const N = await import("./src/lib/state/sources/explorer/naming.ts");
const {noteRows, noteEntries} = await import("./src/lib/state/sources/explorer/notes/note-tree.ts");
const D = (n)=>({name:n,kind:"dir",size:0}), F=(n)=>({name:n,kind:"file",size:0});
const L = {"r:":[D("a"),F("here")],"r:a":[D("b"),D("bc"),D("c")],"r:a/b":[F("here"),F("other")],"r:a/bc":[F("x")],"r:a/c":[F("x")],
  "r1:":[D("a")],"r1:a":[D("b")],"r1:a/b":[F("here")],"r2:":[D("a")],"r2:a":[D("b")],"r2:a/b":[F("here")]};
const e = (r,p)=>L[r+":"+p]??[];
const R = [{key:"r"}], R2=[{key:"r1"},{key:"r2"}];
const show = (rows)=>rows.map(x=>(x.path===""?x.root+":":x.path)+(x.kind==="dir"?(x.open?"[open]":"[closed]"):"")+(x.editing?"<"+x.editing+">":"")).join(" ");
const find=(rows,root,p)=>rows.find(x=>x.root===root&&x.path===p);
const press=(st,roots,root,p)=>{const rows=treeRows(roots,e,st.expanded,null,st.naming);const row=find(rows,root,p);return {expanded:setExpanded(st.expanded,rowKey(row),!row.open),naming:"naming" in N.namingOnToggle(st.naming,row)?null:st.naming};};
const collapse=(st,roots,from)=>{const ex=collapsedAll(st.expanded,roots.map(x=>x.key),from,false);const heads=roots.map(x=>({root:x.key,path:from??""}));return {expanded:ex,naming:N.renameCollapsed(st.naming,heads,ex)?null:st.naming};};
const drop=(st,answer,settled)=>N.renameGone(st.naming,N.folderRead(answer,settled))?{...st,naming:null}:st;
const draw=(st,roots=R)=>show(treeRows(roots,e,st.expanded,null,st.naming));
const out=(name,s)=>console.log(name+": "+s);
const nm=(st)=>" naming="+JSON.stringify(st.naming);
const rn=(path,root="r")=>({mode:"rename",root,path});
let s,t;
s={expanded:["r:","r:a","r:a/b"],naming:rn("a/b/gone")}; out("C1 drawn",draw(s)+" asks "+JSON.stringify(N.renamedFolder(s.naming))); s=drop(s,{error:""},e("r","a/b")); out("C1 after the answer",draw(s)+nm(s)); s=press(s,R,"r","a/b"); out("C1 after press a/b",draw(s));
s={expanded:["r:","r:a"],naming:rn("a/b/gone")}; out("C2 drawn",draw(s)+" asks "+JSON.stringify(N.renamedFolder(s.naming))); s=drop(s,{error:""},e("r","a/b")); out("C2 after the answer",nm(s)); s=press(s,R,"r","a/b"); out("C2 after press 1",draw(s)); s=press(s,R,"r","a/b"); out("C2 after press 2",draw(s));
s={expanded:["r:","r:a"],naming:rn("a/b/gone")}; out("C3 a/b answers missing",nm(drop(s,{error:"missing"},[])));
out("C4 still loading (no settled answer)",nm(drop(s,{error:""},null))); out("C4 failed with outside",nm(drop(s,{error:"outside"},[]))); out("C4 failed with a thrown sentence",nm(drop(s,{error:"Failed to fetch"},[])));
s={expanded:["r:","r:a"],naming:rn("a/b/here")}; out("C5 drawn",draw(s)+nm(drop(s,{error:""},e("r","a/b"))));
s={expanded:["r:","r:a"],naming:rn("a/b/here")}; t=press(s,R,"r","a/b"); out("C6 press a/b (open by the rename only)",draw(t)+nm(t)); s={expanded:["r:","r:a","r:a/b"],naming:rn("a/b/here")}; t=press(s,R,"r","a/b"); out("C6 press a/b (open in expanded)",draw(t)+nm(t));
s={expanded:["r:","r:a","r:a/b"],naming:rn("a/b/here")}; t=press(s,R,"r","a"); out("C7 press a",draw(t)+nm(t));
s={expanded:["r:","r:a","r:a/b"],naming:rn("a/b")}; t=press(s,R,"r","a/b"); out("C8 press a/b",draw(t)+nm(t));
s={expanded:["r:","r:a","r:a/b","r:a/bc"],naming:rn("a/bc/x")}; t=press(s,R,"r","a/b"); out("C9 press a/b",draw(t)+nm(t));
s={expanded:["r:","r:a","r:a/b","r:a/c"],naming:rn("a/b/here")}; t=press(s,R,"r","a/c"); out("C10 press a/c",draw(t)+nm(t));
s={expanded:["r:","r:a","r:a/b"],naming:rn("a/b/here")}; t=press(s,R,"r","a/c"); out("C11 press opening a/c",draw(t)+nm(t)); t=press({expanded:["r:"],naming:rn("a/b/here")},R,"r","a"); out("C11 press opening a",draw(t)+nm(t));
s={expanded:["r1:","r1:a","r1:a/b","r2:","r2:a","r2:a/b"],naming:rn("a/b/here","r1")}; t=press(s,R2,"r1",""); out("C12 press root r1",draw(t,R2)+nm(t)); t=press(s,R2,"r2",""); out("C12 press root r2",draw(t,R2)+nm(t));
t=press(s,R2,"r2","a/b"); out("C13 press closing r2 a/b",nm(t)); out("C13 folder the drop reads",JSON.stringify(N.renamedFolder(s.naming))+" listed in r2 a/b="+N.renameListed(s.naming,{root:"r2",path:"a/b"},()=>e("r2","a/b"))+" collapse of r2 alone="+N.renameCollapsed(s.naming,[{root:"r2",path:""}],[]));
out("C13 drawn",draw({expanded:["r1:","r1:a","r2:","r2:a"],naming:s.naming},R2));
s={expanded:["r:","r:a","r:a/b"],naming:rn("a/b/here")}; t=collapse(s,R); out("C14 collapse all, a/b/here",JSON.stringify(t.expanded)+" "+draw(t)+nm(t));
s={expanded:["r:","r:a"],naming:rn("here")}; t=collapse(s,R); out("C14 collapse all, top-level here, a open",JSON.stringify(t.expanded)+" "+draw(t)+nm(t));
s={expanded:["r:"],naming:rn("here")}; t=collapse(s,R); out("C14 collapse all, top-level here, nothing open below the root",JSON.stringify(t.expanded)+" "+draw(t)+nm(t));
s={expanded:["r:a","r:a/b"],naming:rn("a/b")}; t=collapse(s,R,"a"); out("C14 collapse all in a tab rooted at a, rename of a/b",JSON.stringify(t.expanded)+nm(t)); s={expanded:["r:a","r:a/b"],naming:rn("a/b/here")}; t=collapse(s,R,"a"); out("C14 collapse all in a tab rooted at a, rename of a/b/here",JSON.stringify(t.expanded)+nm(t));
const st=N.namingStarted(["r:","r:a","r:a/b"],"file",{root:"r",path:"a/b"}); s={expanded:st.expanded,naming:st.naming}; t=press(s,R,"r","a/b"); out("C15 new file in a/b, press a/b",draw(t)+nm(t)+" gone="+N.renameGone(s.naming,[])+" collapsed="+N.renameCollapsed(s.naming,[{root:"r",path:""}],[]));
const hub={root:"h",primary:true,folder:"notes",state:"ok",error:"",entries:[{path:"f",kind:"dir",modified:0},{path:"f/n.md",kind:"file",modified:0}]};
const tt=(k)=>k; const G=[{hub,root:{key:"h"}}];
const nrows=(ex,naming)=>noteRows(G,ex,naming,tt);
s={expanded:["h:notes"],naming:{mode:"rename",root:"h",path:"notes/f/n.md"}}; out("C16 notes drawn",show(nrows(s.expanded,s.naming)));
const nrow=find(nrows(s.expanded,s.naming),"h","notes/f"); t={expanded:setExpanded(s.expanded,rowKey(nrow),!nrow.open),naming:"naming" in N.namingOnToggle(s.naming,nrow)?null:s.naming}; out("C16 notes press f",show(nrows(t.expanded,t.naming))+nm(t));
const gone={mode:"rename",root:"h",path:"notes/f/gone.md"}; out("C16 notes gone note drawn",show(nrows(["h:notes"],gone))+" gone="+N.renameGone(gone,noteEntries(hub,"notes/f"))+" kept-note gone="+N.renameGone(s.naming,noteEntries(hub,"notes/f"))+" hub none gone="+N.renameGone(gone,"missing"));
s={expanded:["r:"],naming:rn("a/.env")}; const Lh={"r:":[D("a")],"r:a":[F("y")]}; out("C17 dotfile, Show Hidden off answered",show(treeRows(R,(r,p)=>Lh[r+":"+p]??[],s.expanded,null,s.naming))+nm(drop(s,{error:""},Lh["r:a"]))); out("C17 dotfile, Show Hidden off not answered yet",nm(drop(s,{error:""},null)));
out("item 5 namingStarted rename",JSON.stringify(N.namingStarted(["r:"],"rename",{root:"r",path:"a/b/here"})));
'
```

Output as printed:

```
C1 drawn: r:[open] a[open] a/b[open] a/b/here a/b/other a/bc[closed] a/c[closed] here asks {"root":"r","path":"a/b"}
C1 after the answer: r:[open] a[open] a/b[open] a/b/here a/b/other a/bc[closed] a/c[closed] here naming=null
C1 after press a/b: r:[open] a[open] a/b[closed] a/bc[closed] a/c[closed] here
C2 drawn: r:[open] a[open] a/b[closed] a/bc[closed] a/c[closed] here asks {"root":"r","path":"a/b"}
C2 after the answer:  naming=null
C2 after press 1: r:[open] a[open] a/b[open] a/b/here a/b/other a/bc[closed] a/c[closed] here
C2 after press 2: r:[open] a[open] a/b[closed] a/bc[closed] a/c[closed] here
C3 a/b answers missing:  naming=null
C4 still loading (no settled answer):  naming={"mode":"rename","root":"r","path":"a/b/gone"}
C4 failed with outside:  naming={"mode":"rename","root":"r","path":"a/b/gone"}
C4 failed with a thrown sentence:  naming={"mode":"rename","root":"r","path":"a/b/gone"}
C5 drawn: r:[open] a[open] a/b[open] a/b/here<rename> a/b/other a/bc[closed] a/c[closed] here naming={"mode":"rename","root":"r","path":"a/b/here"}
C6 press a/b (open by the rename only): r:[open] a[open] a/b[closed] a/bc[closed] a/c[closed] here naming=null
C6 press a/b (open in expanded): r:[open] a[open] a/b[closed] a/bc[closed] a/c[closed] here naming=null
C7 press a: r:[open] a[closed] here naming=null
C8 press a/b: r:[open] a[open] a/b[closed]<rename> a/bc[closed] a/c[closed] here naming={"mode":"rename","root":"r","path":"a/b"}
C9 press a/b: r:[open] a[open] a/b[closed] a/bc[open] a/bc/x<rename> a/c[closed] here naming={"mode":"rename","root":"r","path":"a/bc/x"}
C10 press a/c: r:[open] a[open] a/b[open] a/b/here<rename> a/b/other a/bc[closed] a/c[closed] here naming={"mode":"rename","root":"r","path":"a/b/here"}
C11 press opening a/c: r:[open] a[open] a/b[open] a/b/here<rename> a/b/other a/bc[closed] a/c[open] a/c/x here naming={"mode":"rename","root":"r","path":"a/b/here"}
C11 press opening a: r:[open] a[open] a/b[open] a/b/here<rename> a/b/other a/bc[closed] a/c[closed] here naming={"mode":"rename","root":"r","path":"a/b/here"}
C12 press root r1: r1:[closed] r2:[open] a[open] a/b[open] a/b/here naming=null
C12 press root r2: r1:[open] a[open] a/b[open] a/b/here<rename> r2:[closed] naming={"mode":"rename","root":"r1","path":"a/b/here"}
C13 press closing r2 a/b:  naming={"mode":"rename","root":"r1","path":"a/b/here"}
C13 folder the drop reads: {"root":"r1","path":"a/b"} listed in r2 a/b=false collapse of r2 alone=false
C13 drawn: r1:[open] a[open] a/b[open] a/b/here<rename> r2:[open] a[open] a/b[closed]
C14 collapse all, a/b/here: ["r:"] r:[open] a[closed] here naming=null
C14 collapse all, top-level here, a open: ["r:"] r:[open] a[closed] here<rename> naming={"mode":"rename","root":"r","path":"here"}
C14 collapse all, top-level here, nothing open below the root: [] r:[closed] naming=null
C14 collapse all in a tab rooted at a, rename of a/b: ["r:a"] naming={"mode":"rename","root":"r","path":"a/b"}
C14 collapse all in a tab rooted at a, rename of a/b/here: ["r:a"] naming=null
C15 new file in a/b, press a/b: r:[open] a[open] a/b[closed] a/bc[closed] a/c[closed] here naming={"mode":"file","root":"r","path":"a/b"} gone=false collapsed=false
C16 notes drawn: notes[open] notes/f[open] notes/f/n.md<rename>
C16 notes press f: notes[open] notes/f[closed] naming=null
C16 notes gone note drawn: notes[open] notes/f[closed] gone=true kept-note gone=false hub none gone=true
C17 dotfile, Show Hidden off answered: r:[open] a[closed] naming=null
C17 dotfile, Show Hidden off not answered yet:  naming={"mode":"rename","root":"r","path":"a/.env"}
item 5 namingStarted rename: {"naming":{"mode":"rename","root":"r","path":"a/b/here"},"filter":"","expanded":["r:","r:a","r:a/b"]}
```

Each case by its name, with the result and the code line that wires the view's part:

- **C1:** rename of `a/b/gone`, `a/b` open in `expanded`, no `gone` in its listing. Met. `naming` is null once the listing is read, `a/b` stays open (it is in `expanded`), and a press closes it. Wired by the effect at `rooted-tree.svelte.ts:216-228`; the look checks it on screen.
- **C2:** the same with `a/b` closed, the case on Axel's machine. Met. `a/b` is drawn closed at once, and the folder read for the drop is `a/b` (`asks {"root":"r","path":"a/b"}`) although it is closed. `naming` is null on the answer, a press opens `a/b`, and a second press closes it. The read of the closed folder is the `listing(holder.root, holder.path, listed)` call at `rooted-tree.svelte.ts:223`.
- **C3:** `a/b` itself gone. Met. A `missing` answer gives `naming` null.
- **C4:** listing still loading, or failed with another error. Met. No settled answer, error `outside` and a thrown request's sentence all keep `naming`.
- **C5:** `a/b/here` exists and `a/b` is not in `expanded`. Met. `a/b` is drawn open with the rename row, and the drop keeps `naming`.
- **C6:** `a/b/here` drawn in its open folder, then a press on `a/b`. Met. `a/b` closes and `naming` is null, whether the folder was open by the rename alone or by `expanded`.
- **C7:** `a/b/here`, then a press that closes `a`. Met. `a` closes and `naming` is null.
- **C8:** rename of the folder `a/b` itself, then a press that closes `a/b`. Met. `naming` is unchanged and its row is still drawn in `a`.
- **C9:** rename of `a/bc/x`, then a press that closes `a/b`. Met. Unchanged.
- **C10:** `a/b/here`, then a press that closes the sibling `a/c`. Met. Unchanged.
- **C11:** `a/b/here`, then a press that opens a closed folder (`a/c`, and `a` from a closed state). Met. Unchanged.
- **C12:** closing root `r1`'s row. Met. `naming` is null. Closing `r2`'s row leaves it unchanged.
- **C13:** two roots holding the same relative path. Met. The drop reads only `r1`'s `a/b`, `r2`'s listing does not count as `r1`'s, closing `r2`'s `a/b` writes nothing, a Collapse All over `r2` alone leaves `r1`'s rename, and `r2`'s `a/b` is drawn closed.
- **C14:** Collapse All. Met under the ruling:
  - `a/b/here`: `naming` is null.
  - A top-level `here` with `a` open: unchanged, the root kept open.
  - A top-level `here` with nothing open below the root: the root closes and `naming` is null.
  - In a tab rooted at `a`: a rename of the head's own entry `a/b` is kept, and one of `a/b/here` ends.
- **C15:** a new file pending in `a/b`, then a press that closes `a/b`. Met. `naming` is unchanged, and the drop and Collapse All do not touch it (`gone=false collapsed=false`).
- **C16:** the Notes section. Met:
  - A rename under `f` draws `f` open, and a press on `f` closes it and ends the rename.
  - The gone note `gone.md` no longer holds `f` open, and its rename is gone on the hub's entries (`gone=true`).
  - An existing note's rename is kept (`kept-note gone=false`).
  - A hub in state `none` (`missing`) drops it.
  - The press is wired at `notes-section.svelte.ts:242-247`, and the drop at `notes-section.svelte.ts:121-139` (`notesRead` and its effect). The look checks both on screen.
- **C17:** a dotfile renamed while Show Hidden is off. Met. The listing without `.env` gives `naming` null, `a` is no longer held open, and while the hidden-off listing has not answered, the rename is kept.
- **Item 5:** `namingStarted` for a rename still opens every folder above the row (`["r:","r:a","r:a/b"]`).
  - Escape and Enter are not changed: `Tree.svelte:362` and `row-ops.ts:455-461` are not in the diff (`git diff --stat` names only the five files).
  - A press while a filter is typed still returns before writing (`tab-actions.ts:77`, `if (deps.filtering()) return;`).

No test is added or changed by this step.

## DONE / NOT DONE

| Item | State | Proof (last line of the final run) |
| --- | --- | --- |
| 1. Saved rename dropped when its row is gone | DONE | case run C1 to C4, C16, C17 above; on screen at the look |
| 2. A rename forces a folder open only when its row is listed | DONE | case run C2 (`a/b[closed]`), C5 (`a/b[open] a/b/here<rename>`), C16 |
| 3. Closing a folder, or Collapse All, ends a rename it hides | DONE | case run C6 to C14, C16 |
| 4. A pending new item is not touched | DONE | case run C15 |
| 5. Start, Escape, Enter, filter press unchanged | DONE | case run item 5; the four places above unchanged |
| Rule held once in `naming.ts` | DONE | `renamedFolder`, `renameListed`, `folderRead`, `renameGone`, `namingOnToggle`, `renameCollapsed`, local `renameUnder`; the views call them |
| Check 1, prettier | DONE | `All matched files use Prettier code style!` |
| Check 1, eslint | DONE | no output, `eslint exit 0` |
| Check 2, ASCII gate over the five files | DONE | no output, `ascii exit 0` |
| Check 3, `npm run check` | DONE | `1797275354238 COMPLETED 4787 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS` |
| Check 4, the four tree and source checks | DONE, with the timeout note | `Test Files  1 failed \| 3 passed (4)` with `Error: Test timed out in 5000ms.` on the history comment test; that test alone with `--testTimeout=60000`: `Tests  1 passed \| 5 skipped (6)` |
| Check 5, unused exports against the base list | DONE | `unused-exports diff exit 0` |
| Check 6, case runs | DONE | quoted above |
| Check 7, `naming` grep read | DONE | 93 hits outside `naming.ts`, read; see "Comments and documents" |
| Check 8, list items and sentence length | DONE | see "Comments and documents" |

How the last round ran:

- **Rounds:** the last round of checks ran twice. The first round's `sh utils/unused-exports.sh` added the line `src/lib/state/sources/explorer/naming.ts: pendingPath, renameUnder`. `renameUnder` was made local to `naming.ts`, and the second round ran over the final state.
- **Timeouts:** in the first round `tests/checks/tree/boundaries.test.ts` "holds across src/lib" also timed out at 5000 ms with four workers. Run alone with one worker it passed in 3802 ms (`<check mark> |unit| tests/checks/tree/boundaries.test.ts > layer boundaries > holds across src/lib 3802ms`), and in the second round's four-file run it passed.
- **The history test:** its 5000 ms limit was exceeded in every run under load. `uptime` before the second round printed `load averages: 15.97 10.27 9.24`. The longer timeout was given on the command line only, to read the assertion. Whether the test passes at 5000 ms on an idle machine is not verified; the landing's `npm run test:quick` runs it.
- **Whole-suite commands:** none run (`npm run test:quick`, `npm test`, `npm run test:checks`, `npx vitest run` with no file: zero times).

## Files

From `git diff --numstat` and `wc -l` after the last change:

| File | Lines now | Added / removed |
| --- | --- | --- |
| `src/lib/state/sources/explorer/naming.ts` | 180 | +102 / -0 |
| `src/lib/state/sources/explorer/rows/tree-rows.ts` | 237 | +5 / -6 |
| `src/lib/views/shared/explorer/rooted-tree.svelte.ts` | 277 | +19 / -1 |
| `src/lib/views/shared/explorer/control/tab-actions.ts` | 152 | +24 / -13 |
| `src/lib/views/sources/files/sections/notes-section.svelte.ts` | 277 | +37 / -2 |
| `.scratch/migration/agents/reviews/O218-report.md` | this report | new |

Every path is on the write list. `.scratch/migration/agents/briefs/O218-cases.md` shows as untracked in `git status`; the orchestrator wrote it. `.agents/scratch/` holds only the orchestrator's `unused-exports-base.txt`; the builder's own files there are removed.

## Judgment calls the brief left open

1. **The drop runs continuously.** It is an effect that runs whenever the rename or the answer for its folder changes, not only at the first read. The Show Hidden case needs this. It also drops a rename being typed when another process deletes its row meanwhile, since the row has then left the tree.
2. **A rename under a root that has left the workspace.** `listing` answers such a root without a request (`fs.svelte.ts:429`), and `settledEntries` gives what the query cache last held for it, or null. So such a rename is judged on the last listing held, or kept. The tree draws no row for that root, so the rename holds nothing open. Not verified by a run.
3. **Collapse All while a filter is typed.** It writes `expanded` today, and now also ends a rename whose row that hides once the filter is cleared. Starting a rename clears the filter, so this needs a filter typed after the rename began.
4. **A file that holds nested files (decision 3).** Closing it does not end a rename of a nested file. That rename holds nothing open, since a nested file's parent file is never drawn open by a rename (`tree-rows.ts:108-113` checks the folder that holds the path).
5. **`renameUnder` is module-local.** Its one caller outside `naming.ts` would have been the toggles, which take `namingOnToggle` instead, so both toggles share one function for "a close ends a rename under it".
6. **The Notes mapping lives in `notes-section.svelte.ts` (`notesRead`).** `naming.ts` does not import the notes tree, because `note-tree.ts` imports `tree-rows.ts`, which imports `naming.ts`.

## Comments and documents

Each comment the change touches, and its state:

- **Rewritten:**
  - `naming.ts` head comment (a paragraph on how a rename ends).
  - `tree-rows.ts` comment above `named`.
  - `rooted-tree.svelte.ts` head comment (the drop).
  - `tab-actions.ts` head comment and the `toggle` and `collapseAll` doc comments.
  - `notes-section.svelte.ts` head comment (a paragraph on the close and the drop).
- **Still true:**
  - `tree-rows.ts` head comment and the `treeRows` doc comment.
  - `note-tree.ts` `noteRows` doc comment.
  - `files-view.ts:231-232`.
  - `Tree.svelte:42`.
  - `row-ops.ts:452-461`.

The rest of the 93 `naming` hits from check 7 are code, or the word "naming" in its everyday sense (`Timeline.svelte`, `editor-closing.ts`, `open-editors.ts`, `Failed.svelte`, `Bookmarks.svelte`).

`src/lib/views/sources/files/Files.svelte:26-27` says: "A folder is read one level at a time, when it is opened". A closed folder that holds a saved rename's row is now read too. The sentence does not say "only", so it is incomplete rather than false. It is outside the write list and left unchanged, for the orchestrator to judge.

`docs/` and `README.md`: `grep -rn -i "renam" docs README.md config/text` shows no sentence about a rename holding a folder open or how a rename ends.

History words: `git diff -U0 | grep -E "^\+" | grep -nE "before|used to|no longer|still|always|as before|previously|the step adds|after this|O218|20[0-9]{2}-"` prints one line: `+     * it writes nothing, so clearing the filter gives back the folders that were open before it.` This is the `toggle` doc comment's existing sentence about the filter, rewrapped with the paragraph. It describes the folders open before a filter, not code history.

Check 8: `agents/spec.md`, the one standards page, has no rule on list items or sentence length. Its rules that apply here are plain ASCII prose, no history, and comments rewrapped at 100 columns. The comment-width check passed. The longest new sentence is the `naming.ts` head comment's "A rename ends when ... (`renameGone`).", at about fifty words. It names the three ways a rename ends with the function for each, so the reader finds all three in one place.

## Before and after, for the look

1. **The Files view, the folder holding a stale rename.**
   - State: a saved rename whose row is gone. On Axel's machine that is `projects/manuscripts/linfoot-estimator/admin/tmp` under `research-hub`, with `admin` closed or open.
   - Before: `admin` stays open after every press, while its child `circle` opens and closes.
   - After: once `admin`'s listing is read, `naming` leaves the Files view's record (null in `~/.oculus/views.json` after the next save). `admin` is drawn open exactly when the open folders say so: a press opens it and a second press closes it.
2. **A rename in a folder, then a press closing the folder.**
   - State: start a rename (F2) on a file in `a/b`, then press `a/b`, or a folder above it, or the root's row.
   - Before: `a/b` stays open, or the rename input comes back when the folder reopens.
   - After: the folder closes and the input is gone; reopening shows the plain row with its old name.
   - Unchanged: closing a sibling folder, closing the renamed folder itself (its input stays in its parent), and opening any folder.
3. **Collapse All with a rename pending.**
   - State: a rename of a row inside a folder, then Collapse All.
   - Before: the rename stays and comes back when the folders reopen.
   - After: the input is gone.
   - A rename of a top-level row stays while the root stays open. When Collapse All closes the root too (nothing open below it), the rename ends.
4. **The Notes section.**
   - State: a rename of a note in a notes folder, then a press closing that folder. The folder closes and the input is gone.
   - State: a saved rename of a note deleted on disk. Its folder no longer stays open, and the rename leaves the Notes record once the hub's notes are read.
5. **A pending New File or New Folder in a folder, then a press closing the folder.** Same as before: the pending name is kept and its row shows again when the folder reopens.

## Anything in the brief that was wrong or impossible

The rule of item 3 for Collapse All gave two answers when Collapse All closes the roots (the first run's C14). The orchestrator ruled it as above, and the build follows the ruling. Nothing else in the brief was wrong or impossible.
