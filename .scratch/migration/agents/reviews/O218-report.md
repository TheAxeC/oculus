Everything in the brief and in repair round 1 is done

One check needs a note. Under machine load (load average 13), `tests/checks/source/history.test.ts` "names no package id, date or session in any comment" and `tests/checks/tree/boundaries.test.ts` "holds across src/lib" timed out at their 5000 ms limit in the brief's check-4 run. The same two files run with `--testTimeout=60000` pass: `Tests  17 passed (17)`. No test file and no timeout in the tree is changed (check 4 below).

## Open items of the state file (verbatim)

The worktree's copy of `.scratch/migration/orchestrator-state.md` holds "None.". The state file in the main checkout, read at the time of writing, holds:

- Open item 869 (2026-12-14, step O216, its brief check): the screen list of the Sessions view and the Terminal panel after step O216, for your yes before the step is prepared. Sessions view, top to bottom: the toolbar and the workspace groups of sessions as now; then the Terminals group, its rows being every terminal oculus runs that is no task (a shell, a shell opened in the website's folder, a Claude or Codex session, an app's own terminal), its head count counting those rows only; a task terminal (a LaTeX build, clean or citation check, a project command, Write the website, an app's task, a scheduled command) is never a row there; with only tasks running the group is not drawn. Terminal panel: its tabs and its tab list on the right as now, a task's tab included while it runs; after the task ends, its tab stays and shows the task's last output, with its exit status, until you close it; run again (a save, Rerun, Restart, Write the website again), the same tab shows the new run; after an app restart an ended task's tab is gone. Model: VS Code's terminal panel, where a task's terminal is a tab of the panel and its list, and a task closed is gone. (a) Yes, as listed. (b) As listed, but an ended task's tab also survives an app restart with its last output; pros: the output of a build that ended just before a restart can still be read; cons: against the ruling's "nothing of it is restored after a restart". Recommended (a), a judgment: it is ruling 861 (a) drawn out; (b) is shown only because it is the one other shape that keeps your wish to have tasks off the Terminals list.
- Open item 870 (2026-12-14, step O216, its brief check): a test for the one new thing that can lose work. After step O216 the server ends a tmux session on its own when a task's line ends. A fault there could end a session you work in. The spec keeps a test only as the test of a guarded entry, and a new entry needs your ruling. (a) A new guarded entry: oculus ends a tmux session only when it is a session oculus started with the task mark and its line has ended; it ends no other session, never a session started again under the same id after the end was seen, and never a session another oculus server started; its tests run tmux on a private socket. Pros: the one change that could end a session you work in is held by a test that runs on every check. Cons: one more test file to keep. (b) No new entry; the rewritten rows of G35, G140 and G46 cover what they cover. Cons: nothing tests that a shell or an agent session is never ended. Recommended (a); (b) is the lazy option.
- Open item 871 (2026-12-14, step O216, its brief check): which oculus server ends a task when two run on one machine (the app on 8790 and the server on 8787 share the default tmux server). (a) The server that started the task ends it: the task's mark names its server, another server lists the ended task as tmux holds it and never ends it, and once the starting server has read and ended it, it leaves the other server's list and that server's tab closes. Pros: no server takes another's output or ends another's session. Cons: a task started by a server that is no longer running stays in tmux until that server runs again. (b) The first server to see the end reads and ends it. Cons: a build you watch in one window can vanish from it because the other server ended it. Recommended (a), a judgment; (b) is the lazy option.

## Repair round 1

Each ruling of `.scratch/migration/agents/briefs/O218-round-1.md`, and the change that closes it:

1. **`folderRead` reads the refusal word from `refused`.**
   - The change: `folderRead` (`src/lib/state/sources/explorer/naming.ts:112-119`) now takes `answer: { error: string; refused?: string }` and checks in this order:
     ```
     if (settled === null) return null;
     if (answer.refused === 'missing') return 'missing';
     return answer.error === '' ? settled : null;
     ```
   - Why this order: a failed read's `settled` is `[]`. A settled refusal `missing` gives `'missing'`. Any other failed read (a refusal such as `outside`, or a thrown request) has a non-empty `error` and gives null.
   - The proof: C3 and C4 rerun through the real answer shape, built by `listingAnswer` (the function the store's fetcher calls, `fs.svelte.ts:503`) from a 404 `{error:"missing"}`, a 404 `{error:"outside"}`, a thrown request and a 200 listing ("C3 and C4 through the real answer shape", below). `missing` now gives `folderRead="missing" renameGone=true`; `outside` and the thrown request give `renameGone=false`.
2. **The two comments are made true.**
   - The `folderRead` doc comment (`naming.ts:105-111`) now says that `refused` holds the server's refusal word, `missing` for a folder that is not there, and `error` the sentence a failed read is shown with, empty for a listing. It also says that `settled` is the empty list after a failed read.
   - The head comment of `rooted-tree.svelte.ts` (lines 10-15) now says the rename is dropped on a refusal `missing` or a listing without the row. It is kept while the answer is to come, after a read refused for another reason, and after one that threw.
   - The doc comments of every function the step touched were read again: `renamedFolder`, `renameUnder`, `renameListed`, `FolderRead`, `folderRead`, `renameGone`, `namingOnToggle`, `renameCollapsed`, the head comment of `naming.ts`, the comment above `named` in `tree-rows.ts`, the effect's comment in `rooted-tree.svelte.ts:218-220`, `toggle` and `collapseAll` in `tab-actions.ts`, and `notesRead` and the head comment in `notes-section.svelte.ts`. Each is true of the code after item 1.
3. **The first run of every case is quoted.** The section "The first run, on the unchanged tree" now quotes the command and its output as printed, case by case, C1 to C17. It was run against base copies written by `git show c77023455:<path>` into `.agents/scratch/base/`. C3 and C4 on the base use the real answer shape from `listingAnswer`. The base copies are removed (`ls .agents/scratch` prints `unused-exports-base.txt` only).
4. **The brief's checks ran again after the last change**, quoted in the DONE / NOT DONE table. Check 4 timed out at 5000 ms under load and passed with `--testTimeout=60000`; both runs are quoted.

## The cases

### The first run, on the unchanged tree

How the base copies were made:

- `git diff --stat c77023455 -- src tests config` names only the five files of the step (`5 files changed`). So `src` was copied to `.agents/scratch/base/src`.
- The five files were overwritten there with `git show c77023455:<path>`.
- `git show c77023455:<path> | diff -q - <copy>` printed `base ... ok` for `naming.ts` and `tree-rows.ts`.
- `diff -rq src .agents/scratch/base/src` named exactly the five files.

The program imports the base `treeRows`, `namingStarted`, `noteRows` and `listingAnswer` from those copies. It models a press as the base `toggle` writes it (`setExpanded` alone, `naming` untouched) and Collapse All as the base `collapseAll` writes it (`collapsedAll` alone). `grep -c "naming: null"` over the base copies of `rooted-tree.svelte.ts`, `tab-actions.ts` and `notes-section.svelte.ts` prints `0` for each, so no code on the base drops or ends a rename. For C3 and C4, the folder `a/b` is drawn from the real held listing that `listingAnswer` gives for each answer; `a`'s listing still names `b`, as a listing held from before `b` went.

```
SRC=.agents/scratch/base/src node --experimental-strip-types --no-warnings -e '
const S = "./"+process.env.SRC+"/lib/state";
globalThis.$state = (v) => v;
const {setCatalog} = await import(S+"/shared/words/text.ts"); setCatalog({"files.refused_missing":"It is not there any more.","files.refused_outside":"It is not inside a served root."});
const {listingAnswer} = await import(S+"/sources/fs-transport.ts");
const reply = {missing:()=>new Response(JSON.stringify({error:"missing"}),{status:404,headers:{"content-type":"application/json"}}), outside:()=>new Response(JSON.stringify({error:"outside"}),{status:404,headers:{"content-type":"application/json"}}), thrown:()=>{throw new TypeError("Failed to fetch");}, listed:()=>new Response(JSON.stringify({entries:[{name:"here",kind:"file",size:0,mtime:0},{name:"other",kind:"file",size:0,mtime:0}]}),{status:200,headers:{"content-type":"application/json"}})};
const answer = async (k)=>{globalThis.fetch = async ()=>reply[k](); return listingAnswer("/api/fs?root=r&path=a/b");};
const {treeRows} = await import(S+"/sources/explorer/rows/tree-rows.ts");
const {setExpanded, collapsedAll, rowKey} = await import(S+"/sources/explorer/view/place.ts");
const {namingStarted} = await import(S+"/sources/explorer/naming.ts");
const {noteRows} = await import(S+"/sources/explorer/notes/note-tree.ts");
const D = (n)=>({name:n,kind:"dir",size:0}), F=(n)=>({name:n,kind:"file",size:0});
const L = {"r:":[D("a"),F("here")],"r:a":[D("b"),D("bc"),D("c")],"r:a/b":[F("here"),F("other")],"r:a/bc":[F("x")],"r:a/c":[F("x")],
  "r1:":[D("a")],"r1:a":[D("b")],"r1:a/b":[F("here")],"r2:":[D("a")],"r2:a":[D("b")],"r2:a/b":[F("here")]};
const e = (r,p)=>L[r+":"+p]??[];
const R = [{key:"r"}], R2=[{key:"r1"},{key:"r2"}];
const show = (rows)=>rows.map(x=>(x.path===""?x.root+":":x.path)+(x.kind==="dir"?(x.open?"[open]":"[closed]"):"")+(x.editing?"<"+x.editing+">":"")).join(" ");
const find=(rows,root,p)=>rows.find(x=>x.root===root&&x.path===p);
// the base toggle (tab-actions.ts toggle at c77023455) writes only expanded
const press=(st,roots,root,p,ent=e)=>{const rows=treeRows(roots,ent,st.expanded,null,st.naming);const row=find(rows,root,p);return {expanded:setExpanded(st.expanded,rowKey(row),!row.open),naming:st.naming};};
// the base collapseAll writes only expanded
const collapse=(st,roots,from)=>({expanded:collapsedAll(st.expanded,roots.map(x=>x.key),from,false),naming:st.naming});
const draw=(st,roots=R,ent=e)=>show(treeRows(roots,ent,st.expanded,null,st.naming));
const out=(name,s)=>console.log(name+": "+s);
const nm=(st)=>" naming="+JSON.stringify(st.naming);
const rn=(path,root="r")=>({mode:"rename",root,path});
let s,t;
s={expanded:["r:","r:a","r:a/b"],naming:rn("a/b/gone")}; out("C1 drawn",draw(s)+nm(s)); s=press(s,R,"r","a/b"); out("C1 after press a/b",draw(s)+nm(s));
s={expanded:["r:","r:a"],naming:rn("a/b/gone")}; out("C2 drawn",draw(s)+nm(s)); s=press(s,R,"r","a/b"); out("C2 after press 1",draw(s)); s=press(s,R,"r","a/b"); out("C2 after press 2",draw(s)+nm(s));
for (const k of ["missing","outside","thrown"]) { const a = await answer(k); const ent=(r,p)=>p==="a/b"?a.entries:e(r,p); s={expanded:["r:","r:a"],naming:rn("a/b/gone")}; out((k==="missing"?"C3":"C4")+" a/b answers "+k+" "+JSON.stringify(a),draw(s,R,ent)+nm(s)); }
s={expanded:["r:","r:a"],naming:rn("a/b/gone")}; out("C4 a/b still loading (no entries yet)",draw(s,R,(r,p)=>p==="a/b"?[]:e(r,p))+nm(s));
s={expanded:["r:","r:a"],naming:rn("a/b/here")}; out("C5 drawn",draw(s)+nm(s));
s={expanded:["r:","r:a"],naming:rn("a/b/here")}; t=press(s,R,"r","a/b"); out("C6 press a/b (open by the rename only)",draw(t)+nm(t)); s={expanded:["r:","r:a","r:a/b"],naming:rn("a/b/here")}; t=press(s,R,"r","a/b"); out("C6 press a/b (open in expanded)",draw(t)+nm(t));
s={expanded:["r:","r:a","r:a/b"],naming:rn("a/b/here")}; t=press(s,R,"r","a"); out("C7 press a",draw(t)+nm(t)); t=press(t,R,"r","a"); out("C7 reopening a",draw(t));
s={expanded:["r:","r:a","r:a/b"],naming:rn("a/b")}; t=press(s,R,"r","a/b"); out("C8 press a/b",draw(t)+nm(t));
s={expanded:["r:","r:a","r:a/b","r:a/bc"],naming:rn("a/bc/x")}; t=press(s,R,"r","a/b"); out("C9 press a/b",draw(t)+nm(t));
s={expanded:["r:","r:a","r:a/b","r:a/c"],naming:rn("a/b/here")}; t=press(s,R,"r","a/c"); out("C10 press a/c",draw(t)+nm(t));
s={expanded:["r:","r:a","r:a/b"],naming:rn("a/b/here")}; t=press(s,R,"r","a/c"); out("C11 press opening a/c",draw(t)+nm(t)); t=press({expanded:["r:"],naming:rn("a/b/here")},R,"r","a"); out("C11 press opening a",draw(t)+nm(t));
s={expanded:["r1:","r1:a","r1:a/b","r2:","r2:a","r2:a/b"],naming:rn("a/b/here","r1")}; t=press(s,R2,"r1",""); out("C12 press root r1",draw(t,R2)+nm(t)); t=press(s,R2,"r2",""); out("C12 press root r2",draw(t,R2)+nm(t));
t=press(s,R2,"r2","a/b"); out("C13 press closing r2 a/b",nm(t)); out("C13 drawn",draw({expanded:["r1:","r1:a","r2:","r2:a"],naming:s.naming},R2));
s={expanded:["r:","r:a","r:a/b"],naming:rn("a/b/here")}; t=collapse(s,R); out("C14 collapse all, a/b/here",JSON.stringify(t.expanded)+" "+draw(t)+nm(t));
s={expanded:["r:","r:a"],naming:rn("here")}; t=collapse(s,R); out("C14 collapse all, top-level here, a open",JSON.stringify(t.expanded)+" "+draw(t)+nm(t));
s={expanded:["r:"],naming:rn("here")}; t=collapse(s,R); out("C14 collapse all, top-level here, nothing open below the root",JSON.stringify(t.expanded)+" "+draw(t)+nm(t));
const st=namingStarted(["r:","r:a","r:a/b"],"file",{root:"r",path:"a/b"}); s={expanded:st.expanded,naming:st.naming}; out("C15 drawn",draw(s)); t=press(s,R,"r","a/b"); out("C15 new file in a/b, press a/b",draw(t)+nm(t));
const hub={root:"h",primary:true,folder:"notes",state:"ok",error:"",entries:[{path:"f",kind:"dir",modified:0},{path:"f/n.md",kind:"file",modified:0}]};
const tt=(k)=>k; const G=[{hub,root:{key:"h"}}]; const nrows=(ex,naming,g=G)=>noteRows(g,ex,naming,tt);
s={expanded:["h:notes"],naming:{mode:"rename",root:"h",path:"notes/f/n.md"}}; out("C16 notes drawn",show(nrows(s.expanded,s.naming)));
const nrow=find(nrows(s.expanded,s.naming),"h","notes/f"); t={expanded:setExpanded(s.expanded,rowKey(nrow),!nrow.open),naming:s.naming}; out("C16 notes press f",show(nrows(t.expanded,t.naming))+nm(t));
const gone={mode:"rename",root:"h",path:"notes/f/gone.md"}; out("C16 notes gone note drawn",show(nrows(["h:notes"],gone))+nm({naming:gone}));
const none=[{hub:{...hub,state:"none",entries:[]},root:{key:"h"}}]; out("C16 notes, hub with no notes folder",show(nrows(["h:notes"],gone,none))+nm({naming:gone}));
s={expanded:["r:"],naming:rn("a/.env")}; const Lh={"r:":[D("a")],"r:a":[F("y")]}; out("C17 dotfile, Show Hidden off answered",show(treeRows(R,(r,p)=>Lh[r+":"+p]??[],s.expanded,null,s.naming))+nm(s));
out("item 5 namingStarted rename",JSON.stringify(namingStarted(["r:"],"rename",{root:"r",path:"a/b/here"})));
'; grep -c "naming: null" .agents/scratch/base/src/lib/views/shared/explorer/rooted-tree.svelte.ts .agents/scratch/base/src/lib/views/shared/explorer/control/tab-actions.ts .agents/scratch/base/src/lib/views/sources/files/sections/notes-section.svelte.ts
```

Output as printed. The one NUL byte in the path of the Notes section's sentence row is written `<NUL>`:

```
C1 drawn: r:[open] a[open] a/b[open] a/b/here a/b/other a/bc[closed] a/c[closed] here naming={"mode":"rename","root":"r","path":"a/b/gone"}
C1 after press a/b: r:[open] a[open] a/b[open] a/b/here a/b/other a/bc[closed] a/c[closed] here naming={"mode":"rename","root":"r","path":"a/b/gone"}
C2 drawn: r:[open] a[open] a/b[open] a/b/here a/b/other a/bc[closed] a/c[closed] here naming={"mode":"rename","root":"r","path":"a/b/gone"}
C2 after press 1: r:[open] a[open] a/b[open] a/b/here a/b/other a/bc[closed] a/c[closed] here
C2 after press 2: r:[open] a[open] a/b[open] a/b/here a/b/other a/bc[closed] a/c[closed] here naming={"mode":"rename","root":"r","path":"a/b/gone"}
C3 a/b answers missing {"entries":[],"error":"It is not there any more.","refused":"missing","loading":false}: r:[open] a[open] a/b[open] a/bc[closed] a/c[closed] here naming={"mode":"rename","root":"r","path":"a/b/gone"}
C4 a/b answers outside {"entries":[],"error":"It is not inside a served root.","refused":"outside","loading":false}: r:[open] a[open] a/b[open] a/bc[closed] a/c[closed] here naming={"mode":"rename","root":"r","path":"a/b/gone"}
C4 a/b answers thrown {"entries":[],"error":"Failed to fetch","loading":false}: r:[open] a[open] a/b[open] a/bc[closed] a/c[closed] here naming={"mode":"rename","root":"r","path":"a/b/gone"}
C4 a/b still loading (no entries yet): r:[open] a[open] a/b[open] a/bc[closed] a/c[closed] here naming={"mode":"rename","root":"r","path":"a/b/gone"}
C5 drawn: r:[open] a[open] a/b[open] a/b/here<rename> a/b/other a/bc[closed] a/c[closed] here naming={"mode":"rename","root":"r","path":"a/b/here"}
C6 press a/b (open by the rename only): r:[open] a[open] a/b[open] a/b/here<rename> a/b/other a/bc[closed] a/c[closed] here naming={"mode":"rename","root":"r","path":"a/b/here"}
C6 press a/b (open in expanded): r:[open] a[open] a/b[open] a/b/here<rename> a/b/other a/bc[closed] a/c[closed] here naming={"mode":"rename","root":"r","path":"a/b/here"}
C7 press a: r:[open] a[closed] here naming={"mode":"rename","root":"r","path":"a/b/here"}
C7 reopening a: r:[open] a[open] a/b[open] a/b/here<rename> a/b/other a/bc[closed] a/c[closed] here
C8 press a/b: r:[open] a[open] a/b[closed]<rename> a/bc[closed] a/c[closed] here naming={"mode":"rename","root":"r","path":"a/b"}
C9 press a/b: r:[open] a[open] a/b[closed] a/bc[open] a/bc/x<rename> a/c[closed] here naming={"mode":"rename","root":"r","path":"a/bc/x"}
C10 press a/c: r:[open] a[open] a/b[open] a/b/here<rename> a/b/other a/bc[closed] a/c[closed] here naming={"mode":"rename","root":"r","path":"a/b/here"}
C11 press opening a/c: r:[open] a[open] a/b[open] a/b/here<rename> a/b/other a/bc[closed] a/c[open] a/c/x here naming={"mode":"rename","root":"r","path":"a/b/here"}
C11 press opening a: r:[open] a[open] a/b[open] a/b/here<rename> a/b/other a/bc[closed] a/c[closed] here naming={"mode":"rename","root":"r","path":"a/b/here"}
C12 press root r1: r1:[closed] r2:[open] a[open] a/b[open] a/b/here naming={"mode":"rename","root":"r1","path":"a/b/here"}
C12 press root r2: r1:[open] a[open] a/b[open] a/b/here<rename> r2:[closed] naming={"mode":"rename","root":"r1","path":"a/b/here"}
C13 press closing r2 a/b:  naming={"mode":"rename","root":"r1","path":"a/b/here"}
C13 drawn: r1:[open] a[open] a/b[open] a/b/here<rename> r2:[open] a[open] a/b[closed]
C14 collapse all, a/b/here: ["r:"] r:[open] a[closed] here naming={"mode":"rename","root":"r","path":"a/b/here"}
C14 collapse all, top-level here, a open: ["r:"] r:[open] a[closed] here<rename> naming={"mode":"rename","root":"r","path":"here"}
C14 collapse all, top-level here, nothing open below the root: [] r:[closed] naming={"mode":"rename","root":"r","path":"here"}
C15 drawn: r:[open] a[open] a/b[open] a/b/<new> a/b/here a/b/other a/bc[closed] a/c[closed] here
C15 new file in a/b, press a/b: r:[open] a[open] a/b[closed] a/bc[closed] a/c[closed] here naming={"mode":"file","root":"r","path":"a/b"}
C16 notes drawn: notes[open] notes/f[open] notes/f/n.md<rename>
C16 notes press f: notes[open] notes/f[open] notes/f/n.md<rename> naming={"mode":"rename","root":"h","path":"notes/f/n.md"}
C16 notes gone note drawn: notes[open] notes/f[open] notes/f/n.md naming={"mode":"rename","root":"h","path":"notes/f/gone.md"}
C16 notes, hub with no notes folder: notes[open] notes/<NUL> naming={"mode":"rename","root":"h","path":"notes/f/gone.md"}
C17 dotfile, Show Hidden off answered: r:[open] a[open] a/y naming={"mode":"rename","root":"r","path":"a/.env"}
item 5 namingStarted rename: {"naming":{"mode":"rename","root":"r","path":"a/b/here"},"filter":"","expanded":["r:","r:a","r:a/b"]}
.agents/scratch/base/src/lib/views/shared/explorer/rooted-tree.svelte.ts:0
.agents/scratch/base/src/lib/views/sources/files/sections/notes-section.svelte.ts:0
.agents/scratch/base/src/lib/views/shared/explorer/control/tab-actions.ts:0
```

Each case by its name, on the unchanged tree:

- **C1**, rename of `a/b/gone`, `a/b` open, no `gone` listed: `a/b` is drawn open and is still open after a press; `naming` is kept.
- **C2**, the same with `a/b` closed: `a/b` is drawn open though `expanded` lacks it, two presses leave it open, and `naming` is kept.
- **C3**, `a/b` itself gone: the real held answer is `{"entries":[],"error":"It is not there any more.","refused":"missing","loading":false}`. `a/b` is drawn open with nothing under it, and `naming` is kept.
- **C4**, still loading, or failed with another error: for `outside`, a thrown request and an answer still to come, `naming` is kept and `a/b` is drawn open.
- **C5**, `a/b/here` exists, `a/b` not in `expanded`: `a/b` is drawn open with the rename row.
- **C6**, press on `a/b` with `a/b/here` renamed: `a/b` stays open and `naming` is kept, whether the folder was open by the rename alone or by `expanded`.
- **C7**, press closing `a`: `a` closes, `naming` is kept, and reopening `a` shows the rename again.
- **C8**, rename of `a/b` itself, press closing `a/b`: `a/b` closes and `naming` is unchanged.
- **C9**, rename of `a/bc/x`, press closing `a/b`: unchanged.
- **C10**, press closing the sibling `a/c`: unchanged.
- **C11**, press opening `a/c`, or opening `a` from closed: unchanged.
- **C12**, press closing root `r1`: `r1` closes and `naming` is kept. Closing `r2`: unchanged.
- **C13**, two roots: `r2`'s `a/b` is drawn closed, and closing it leaves `naming`.
- **C14**, Collapse All: every rename is kept. Under `a/b` the rename is hidden. A top-level `here` with `a` open stays drawn. With nothing open below the root, the root closes and the rename is hidden but kept.
- **C15**, a new file pending in `a/b`, press closing `a/b`: `a/b` closes and `naming` is unchanged.
- **C16**, the Notes section: a press on `f` with a rename under it leaves `f` open and `naming` kept. A rename of the gone `gone.md` holds `f` open and is kept. A hub with no notes folder keeps it too.
- **C17**, a dotfile renamed with Show Hidden off: the listing lacks `.env`, `a` is drawn open by the rename, and `naming` is kept.
- **Item 5**: `namingStarted` for a rename opens every folder above the row.

### The case the brief's rules got wrong, and the ruling

The rule, item 3: "Collapse All ends a rename whose row it hides, that is every rename except one of a root's top-level row." When nothing is open below the roots, `collapsedAll` closes the roots too, and the two halves then disagree for a top-level row (the first run's C14, last line).

The orchestrator's ruling, `.scratch/migration/agents/briefs/O218-cases.md`: "Collapse All ends a rename whenever it hides the rename's row. A rename of a root's top-level row is kept when the root stays open, and ends when Collapse All closes the root itself." Case 14 then reads: with folder `a` open below the root, the rename of `here` is unchanged; with nothing open below the root, `naming` is null. The ruling also confirms the builder's notes:

- The drop in the Files view and a project card's tree is judged only on a settled answer for the tree's own toggles.
- The Notes section drops a rename on hub state `none`, or when the entries lack the note.
- The Notes section keeps a rename while loading, after a failed read, for `refused` and `unreadable`, and for a root with no notes group.

### C1, C3 and C4 through the real answer shape, after the last change

`listingAnswer` (`src/lib/state/sources/fs-transport.ts:444`, unchanged) is the function the store's fetcher calls (`fs.svelte.ts:503`). The run gives it a stubbed `fetch` and passes its answer to `folderRead`, with `settled` set to the answer's own entries, which is what `settledEntries` gives for a settled answer (`fs.svelte.ts:576-579`, `held.data?.entries`). `$state` is stubbed because `answers.ts` imports a module that uses it, and the two catalog lines are set so `error` holds the real sentence.

```
node --experimental-strip-types --no-warnings -e '
globalThis.$state = (v) => v;
const {setCatalog} = await import("./src/lib/state/shared/words/text.ts"); setCatalog({"files.refused_missing":"It is not there any more.","files.refused_outside":"It is not inside a served root."});
const {listingAnswer} = await import("./src/lib/state/sources/fs-transport.ts");
const N = await import("./src/lib/state/sources/explorer/naming.ts");
const reply = {missing:()=>new Response(JSON.stringify({error:"missing"}),{status:404,headers:{"content-type":"application/json"}}), outside:()=>new Response(JSON.stringify({error:"outside"}),{status:404,headers:{"content-type":"application/json"}}), thrown:()=>{throw new TypeError("Failed to fetch");}, listed:()=>new Response(JSON.stringify({entries:[{name:"here",kind:"file",size:0,mtime:0},{name:"other",kind:"file",size:0,mtime:0}]}),{status:200,headers:{"content-type":"application/json"}})};
const naming = {mode:"rename",root:"r",path:"a/b/gone"};
for (const k of ["listed","missing","outside","thrown"]) {
  globalThis.fetch = async () => reply[k]();
  const a = await listingAnswer("/api/fs?root=r&path=a/b");
  // settledEntries gives held.data.entries for a settled answer, null while loading or read again
  const read = N.folderRead(a, a.entries);
  console.log(k+": "+JSON.stringify(a)+" folderRead="+JSON.stringify(read)+" renameGone="+N.renameGone(naming,read));
}
console.log("loading: folderRead="+JSON.stringify(N.folderRead({entries:[],error:"",loading:true},null))+" renameGone="+N.renameGone(naming,N.folderRead({entries:[],error:"",loading:true},null)));
const kept = {mode:"rename",root:"r",path:"a/b/here"};
globalThis.fetch = async () => reply.listed(); const l = await listingAnswer("/api/fs?root=r&path=a/b");
console.log("listed, row present: renameGone="+N.renameGone(kept,N.folderRead(l,l.entries)));
'
```

Output as printed:

```
listed: {"entries":[{"name":"here","kind":"file","size":0,"mtime":0},{"name":"other","kind":"file","size":0,"mtime":0}],"error":"","loading":false} folderRead=[{"name":"here","kind":"file","size":0,"mtime":0},{"name":"other","kind":"file","size":0,"mtime":0}] renameGone=true
missing: {"entries":[],"error":"It is not there any more.","refused":"missing","loading":false} folderRead="missing" renameGone=true
outside: {"entries":[],"error":"It is not inside a served root.","refused":"outside","loading":false} folderRead=null renameGone=false
thrown: {"entries":[],"error":"Failed to fetch","loading":false} folderRead=null renameGone=false
loading: folderRead=null renameGone=false
listed, row present: renameGone=false
```

### The other cases, after the last change

This command was typed on the command line, writes no file, and models each part as the code now writes it:

- **Press:** `setExpanded` plus `namingOnToggle`.
- **Collapse All:** `collapsedAll` plus `renameCollapsed` over the heads.
- **The drop:** `renameGone(naming, folderRead(listing, settledEntries))`, with a listed answer (`error` empty).
- **The Notes section's answer:** `noteEntries(hub, folder)` for a hub in state `ok`, and `missing` for state `none`, as `notesRead` builds it.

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

Each case by its name, with the result after the change and the code line that wires the view's part:

- **C1:** rename of `a/b/gone`, `a/b` open in `expanded`, no `gone` in its listing. Met. `naming` is null once the listing is read, `a/b` stays open (it is in `expanded`), and a press closes it. A real 200 listing through `listingAnswer` gives `renameGone=true`. Wired by the effect at `rooted-tree.svelte.ts:218-230`; the look checks it on screen.
- **C2:** the same with `a/b` closed, the case on Axel's machine. Met. `a/b` is drawn closed at once, and the folder read for the drop is `a/b` although it is closed. `naming` is null on the answer, a press opens `a/b`, and a second press closes it. The read of the closed folder is the `listing(holder.root, holder.path, listed)` call at `rooted-tree.svelte.ts:225`.
- **C3:** `a/b` itself gone. Met. The real held answer `{"entries":[],"error":"It is not there any more.","refused":"missing","loading":false}` gives `folderRead="missing" renameGone=true`.
- **C4:** still loading, or failed with another error. Met. The real answers for a refusal `outside` and for a thrown request, and an answer still to come, all give `renameGone=false`.
- **C5:** `a/b/here` exists and `a/b` is not in `expanded`. Met. `a/b` is drawn open with the rename row, and the drop keeps `naming`. A real listing holding the row gives `renameGone=false`.
- **C6:** `a/b/here` drawn in its open folder, then a press on `a/b`. Met. `a/b` closes and `naming` is null, whether the folder was open by the rename alone or by `expanded`.
- **C7:** `a/b/here`, then a press that closes `a`. Met. `a` closes and `naming` is null.
- **C8:** rename of the folder `a/b` itself, then a press that closes `a/b`. Met. `naming` is unchanged and its row is still drawn in `a`.
- **C9:** rename of `a/bc/x`, then a press that closes `a/b`. Met. Unchanged.
- **C10:** `a/b/here`, then a press that closes the sibling `a/c`. Met. Unchanged.
- **C11:** `a/b/here`, then a press that opens a closed folder (`a/c`, and `a` from a closed state). Met. Unchanged.
- **C12:** closing root `r1`'s row. Met. `naming` is null. Closing `r2`'s row leaves it unchanged.
- **C13:** two roots holding the same relative path. Met:
  - The drop reads only `r1`'s `a/b`, and `r2`'s listing does not count as `r1`'s.
  - Closing `r2`'s `a/b` writes nothing, and a Collapse All over `r2` alone leaves `r1`'s rename.
  - `r2`'s `a/b` is drawn closed.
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
- **C17:** a dotfile renamed while Show Hidden is off. Met. The listing without `.env` gives `naming` null and `a` is no longer held open. While the hidden-off listing has not answered, the rename is kept.
- **Item 5:** `namingStarted` for a rename still opens every folder above the row (`["r:","r:a","r:a/b"]`).
  - Escape and Enter are not changed: `Tree.svelte:362` and `row-ops.ts:455-461` are not in the diff (`git diff --numstat` names only the five files).
  - A press while a filter is typed still returns before writing (`tab-actions.ts:77`, `if (deps.filtering()) return;`).

No test is added or changed by this step.

## DONE / NOT DONE

| Item | State | Proof (last line of the final run) |
| --- | --- | --- |
| 1. Saved rename dropped when its row is gone | DONE | real answer shape: `missing: ... folderRead="missing" renameGone=true`, `listed: ... renameGone=true`; case run C16, C17; on screen at the look |
| 1. Kept while pending or after another failed read | DONE | `outside: ... folderRead=null renameGone=false`, `thrown: ... renameGone=false`, `loading: folderRead=null renameGone=false` |
| 2. A rename forces a folder open only when its row is listed | DONE | case run C2 (`a/b[closed]`), C5 (`a/b[open] a/b/here<rename>`), C16 |
| 3. Closing a folder, or Collapse All, ends a rename it hides | DONE | case run C6 to C14, C16 |
| 4. A pending new item is not touched | DONE | case run C15 |
| 5. Start, Escape, Enter, filter press unchanged | DONE | case run item 5; the places named under item 5 unchanged |
| Rule held once in `naming.ts` | DONE | `renamedFolder`, `renameListed`, `folderRead`, `renameGone`, `namingOnToggle`, `renameCollapsed`, local `renameUnder`; the views call them |
| Repair 1, `folderRead` reads `refused` | DONE | `naming.ts:117`, `if (answer.refused === 'missing') return 'missing';`; real answer shape run above |
| Repair 2, comments made true | DONE | `naming.ts:105-111`, `rooted-tree.svelte.ts:10-15`; see "Repair round 1" |
| Repair 3, first run quoted case by case | DONE | "The first run, on the unchanged tree" |
| Check 1, prettier | DONE | `All matched files use Prettier code style!` |
| Check 1, eslint | DONE | no output, `eslint exit 0` |
| Check 2, ASCII gate over the five files | DONE | no output, `ascii exit 0` |
| Check 3, `npm run check` | DONE | `1797276424181 COMPLETED 4787 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS` |
| Check 4, the four tree and source checks | DONE, with the timeout note | four files at 5000 ms: `Test Files  2 failed \| 2 passed (4)`, both failures `Error: Test timed out in 5000ms.`; the two files with `--testTimeout=60000`: `Test Files  2 passed (2)`, `Tests  17 passed (17)` |
| Check 5, unused exports against the base list | DONE | `unused-exports diff exit 0` |
| Check 6, case runs | DONE | quoted above |
| Check 7, `naming` grep read | DONE | 93 hits outside `naming.ts`, read; see "Comments and documents" |
| Check 8, list items and sentence length | DONE | see "Comments and documents" |

How the checks ran:

- **Check 4 at 5000 ms:** in the run after repair round 1, with four workers, `uptime` printed `load averages: 13.26 12.23 11.33`. It failed two tests, both on the limit:
  - `FAIL  |unit| tests/checks/source/history.test.ts > no history in code > names no package id, date or session in any comment`, `Error: Test timed out in 5000ms.`
  - `FAIL  |unit| tests/checks/tree/boundaries.test.ts > layer boundaries > holds across src/lib`, `Error: Test timed out in 5000ms.`
- **The same two files with `--testTimeout=60000`** (the longer timeout given on the command line only): `Test Files  2 passed (2)`, `Tests  17 passed (17)`. `uptime` then printed `load averages: 13.41 12.36 11.41`. Whether they pass at 5000 ms on an idle machine is not verified; the landing's `npm run test:quick` runs them. `size.test.ts` and `comment-width.test.ts` passed at 5000 ms.
- **Rounds:** the build ran the last round twice: its first run of `sh utils/unused-exports.sh` added a line for `renameUnder`, which was then made local to `naming.ts`. Repair round 1 ran the checks once more, after its last change.
- **Whole-suite commands:** none run (`npm run test:quick`, `npm test`, `npm run test:checks`, `npx vitest run` with no file: zero times).

## Files

From `git diff --numstat` and `wc -l` after the last change:

| File | Lines now | Added / removed |
| --- | --- | --- |
| `src/lib/state/sources/explorer/naming.ts` | 182 | +104 / -0 |
| `src/lib/state/sources/explorer/rows/tree-rows.ts` | 237 | +5 / -6 |
| `src/lib/views/shared/explorer/rooted-tree.svelte.ts` | 279 | +21 / -1 |
| `src/lib/views/shared/explorer/control/tab-actions.ts` | 152 | +24 / -13 |
| `src/lib/views/sources/files/sections/notes-section.svelte.ts` | 277 | +37 / -2 |
| `.scratch/migration/agents/reviews/O218-report.md` | this report | new |

Every path is on the write list. `git status` also lists three of the orchestrator's files as untracked: `.scratch/migration/agents/briefs/O218-cases.md`, `.scratch/migration/agents/briefs/O218-round-1.md` and `.scratch/migration/agents/reviews/O218-refuter.md`. `.agents/scratch/` holds only the orchestrator's `unused-exports-base.txt`; the base copies and the builder's other files there are removed.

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
  - The `folderRead` doc comment (`naming.ts:105-111`, repair round 1).
  - `tree-rows.ts` comment above `named`.
  - `rooted-tree.svelte.ts` head comment (the drop, lines 10-15, repair round 1).
  - `tab-actions.ts` head comment and the `toggle` and `collapseAll` doc comments.
  - `notes-section.svelte.ts` head comment (a paragraph on the close and the drop).
- **Still true:**
  - `tree-rows.ts` head comment and the `treeRows` doc comment.
  - `note-tree.ts` `noteRows` doc comment.
  - `files-view.ts:231-232`.
  - `Tree.svelte:42`.
  - `row-ops.ts:452-461`.

The rest of the 93 `naming` hits from check 7 are code, or the word "naming" in its everyday sense (`Timeline.svelte`, `editor-closing.ts`, `open-editors.ts`, `Failed.svelte`, `Bookmarks.svelte`).

`src/lib/views/sources/files/Files.svelte:26-27` says: "A folder is read one level at a time, when it is opened". A closed folder that holds a saved rename's row is now read too. The sentence does not say "only", so it is incomplete rather than false. It is outside the write list and left unchanged. The review judged it still true, since closed folders were already read outside the tree's walk on the base.

`docs/` and `README.md`: `grep -rn -i "renam" docs README.md config/text` shows no sentence about a rename holding a folder open or how a rename ends.

History words: `git diff -U0 | grep -E "^\+" | grep -nE "before|used to|no longer|still|always|as before|previously|the step adds|after this|O218|20[0-9]{2}-"` prints one line: `+     * it writes nothing, so clearing the filter gives back the folders that were open before it.` This is the `toggle` doc comment's existing sentence about the filter, rewrapped with the paragraph. It describes the folders open before a filter, not code history.

Check 8: `agents/spec.md`, the one standards page, has no rule on list items or sentence length. Its rules that apply here are plain ASCII prose, no history, and comments rewrapped at 100 columns. The comment-width check passed. The longest new sentence is the `naming.ts` head comment's "A rename ends when ... (`renameGone`).", at about fifty words. It names the three ways a rename ends with the function for each, so the reader finds all three in one place.

## Before and after, for the look

1. **The Files view, the folder holding a stale rename.**
   - State: a saved rename whose row is gone. On Axel's machine that is `projects/manuscripts/linfoot-estimator/admin/tmp` under `research-hub`, with `admin` closed or open.
   - Before: `admin` stays open after every press, while its child `circle` opens and closes.
   - After: once `admin`'s listing is read, `naming` leaves the Files view's record (null in `~/.oculus/views.json` after the next save). `admin` is drawn open exactly when the open folders say so: a press opens it and a second press closes it.
   - The same holds when the folder holding the row is itself deleted (the refusal `missing`).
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

1. **Item 3's rule for Collapse All** gave two answers when Collapse All closes the roots (the first run's C14). The orchestrator ruled it as above, and the build follows the ruling.
2. **The premise "A failed read is held as `{ entries: [], error }` ... the server answers the error `missing`"** is true of the server's body, not of the held listing. The held listing keeps the refusal word in `refused` (`fs-transport.ts:41`, set at `fs-transport.ts:448-449`), and `error` holds the catalog sentence: the real answer above is `{"entries":[],"error":"It is not there any more.","refused":"missing","loading":false}`. `folderRead` reads `refused`, as repair round 1 ruled.
