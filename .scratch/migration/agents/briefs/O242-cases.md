# O242, round 0: the rulings on the cases' first run

Ruled by the orchestrator in automode, from the builder's first run. Each carries out open items 1012 and 1013 as Axel ruled them. The brief stands but for what is written here.

1. **Push Tags where no branch line carries a push remote (C25, item 5): option (a).**
   - The read that fills the held remotes also reads the push remote git is configured with for what is checked out: on a detached HEAD `remote.pushDefault`; on a branch with no commit `branch.<name>.pushRemote`, then `remote.pushDefault`, then `branch.<name>.remote`.
   - It is held and read again with the remotes, on the same changes, and starts no process on a refresh with nothing changed. One that is an address is carried in its shown form alone, marked as an address.
   - The remote of Push Tags is the branch's push remote, else this one, else `origin`, else the only remote. The Deposits view names `origin`, as item 5 says.
   - New rows of C25: a detached HEAD with `remote.pushDefault` set to `fork` beside `origin`, and a branch with no commit with `branch.<name>.pushRemote` set to `fork`: both name `fork`, and the tags go there.
2. **A push to another branch of the same remote (visible change 6, item 5): option (a).**
   - `REFS_FORMAT` also asks `%(push:short)`. Where it is not empty and is not the upstream, it is the place in the question, for another remote too: the push goes to that branch, whatever its name. Where it is empty and the push remote is another than the upstream's, the place is `<remote>/<branch>` as item 5 says.
   - The question then has the form item 5 gives a push that goes elsewhere: no counts, `Nothing is forced.` and the address sentence, asked at 0 commits ahead too, in push, Commit and Push and the status bar's push alike.
   - A sync keeps the upstream as its place and leaves out the counts there too. When it pulls from one branch and pushes to another of the same remote, its sentence is the one for two places, with the branches as the places: `It pulls from origin/dev at github.com/o/r and pushes to origin/main at github.com/o/r.` Without it the question would name a branch the push does not reach.
   - New case C31: `main` tracks `origin/dev` with `push.default` `current`: `Push main to origin/main?`, at 0 ahead too; the sync question as above. With `push.default` `upstream`, and in the usual setting where the two are one branch, each question is as item 5 has it. With `remote.origin.push` `main:review`, the push question names `origin/review`.
3. **A token in the query of an address (C24, item 2): option (a).**
   - The query of an http address is taken out of git's lines as its user part is, and out of what the deposit's `webAddress` answers, so out of `code_availability.url`. In a line of git the query ends where the address ends: at a quote, at a blank or at the line's end. The rest of the line stays.
   - The table of the address module has a row for it, and C24 has the failed fetch of the first run: `X` is in no line the page is given.
4. **The two narrow readings** are accepted: `http://u:12/TOK@<host>/...` is read as git reads it, host `u` and port 12, and stays whole; a host in brackets is a host and never a user part. The report says both beside the text for the guarded entry.

Now build items 1 to 6 whole and write the report over again in the brief's order, with the first run and these rulings in it. git's push is never run in a shell command, a scratch repository included.
