# The audit's messages, ruled 981 (b)

Every message of `config/text/views/system/audit.yml` becomes the line below. The finding's place, drawn beside the message, names the file or the field, so no message names a path, a list of files or folders, a date or long text. Backticks are left out. A placeholder's line says what it holds: number, word (a value from a fixed list), key (a field, a setting, an id or a place in a file), path, text (short text only).

## Projects and entries

- `msg_markers` one: "1 open marker: {1}"
    - {1} word
- `msg_markers` other: "{0} open markers, first {1}"
    - {0} number, {1} word
- `msg_entry_marker`: "open marker: {0}"
    - {0} word
- `msg_no_venue`: "no venue (stage {0})"
    - {0} word
- `msg_missing_field`: "missing {0}"
    - {0} key
- `msg_provisional` one: "1 provisional result"
- `msg_provisional` other: "{0} provisional results"
    - {0} number
- `msg_required_section`: "{0} set, no heading {2}"
    - {0} key, {2} text
- `msg_docs_ahead`: "docs {1}d newer than manifest"
    - {1} number
- `msg_no_lead`: "no lead"
- `msg_no_board`: "on no board ({0}, {1}, {2})"
    - {0} word, {1} word, {2} word
- `msg_terminal_lane_chip`: "stage {0} done, chip {1} keeps it on Focus"
    - {0} word, {1} word
- `msg_stage_folder`: "stage {0}: folder not in stage_folders"
    - {0} word
- `msg_too_long`: "{0}/{1} chars"
    - {0} number, {1} number
- `msg_result_too_long`: "{0}/{1} chars"
    - {0} number, {1} number
- `msg_missing`: "missing"
- `msg_collection_missing`: "collection file missing"
- `msg_entry_no_title`: "missing title"
- `msg_entry_no_status`: "missing status"
- `msg_entry_no_date`: "status {0}, no period"
    - {0} word
- `msg_entry_related`: "related {0}: unknown project"
    - {0} key
- `msg_required_file`: "missing"
- `msg_setting_shape`: "wrong shape, ignored"

## Deposits and reproduction

- `msg_deposit_behind` one: "deposit behind: 1 file"
- `msg_deposit_behind` other: "deposit behind: {0} files"
    - {0} number
- `msg_reproduction_no_commit`: "reproduced {0}, no reproduced.commit"
    - {0} word
- `msg_reproduction_not_a_hash`: "not a hash; quote it"
- `msg_reproduction_ambiguous`: "hash matches several commits"
- `msg_reproduction_not_held`: "commit not in deposit"
- `msg_reproduction_older` one: "reproduction 1 commit behind"
- `msg_reproduction_older` other: "reproduction {0} commits behind"
    - {0} number
- `msg_reproduced_undated`: "reproduced {0}, no reproduced.date"
    - {0} word

## Website and CV

- `msg_site_unreadable`: "unreadable at line {1}"
    - {1} number; the line where the YAML parser stopped, `?` for an error that carries no line
- `msg_site_differs`: "out of date"
- `msg_site_differs_whole`: "out of date"
- `msg_site_differs_no_cv`: "out of date; set {1}"
    - {1} key; the first CV setting that is unset
- `msg_site_differs_whole_no_cv`: "out of date; set {1}"
    - {1} key; the first CV setting that is unset
- `msg_site_no_folder`: "folder missing"
- `msg_site_bad_path`: "must be a file in the website folder"
- `msg_site_no_person`: "no self in local.yml"
- `msg_cv_self_names`: "people {0}: name must end with family"
    - {0} key
- `msg_site_stage`: "stage {0}: not on the website"
    - {0} word
- `msg_site_no_kind`: "no website.kinds row for {0}, {1}"
    - {0} word, {1} word
- `msg_site_no_self`: "you are not among the authors"
- `msg_site_program`: "line {0} not on the website"
    - {0} word
- `msg_site_no_word`: "{0}: word missing"
    - {0} key
- `msg_cv_unknown_person`: "row {0}: {1} not in people"
    - {0} key, {1} key
- `msg_cv_unknown_record`: "row {0}: {1} not a record"
    - {0} key, {1} key
- `msg_cv_key_twice`: "row {3}: {0} held by {1} and {2}"
    - {0} key, {1} key, {2} key, {3} key
- `msg_cv_empty_key`: "row {0}: empty key"
    - {0} key
- `msg_cv_unknown_section`: "row {0}: section {1} not in website.cv_sections"
    - {0} key, {1} word
- `msg_cv_weight`: "row {0}: weight in {1} not a whole number"
    - {0} key, {1} key
- `msg_cv_no_word`: "{0}: word missing"
    - {0} key

## Code the words need

- `msg_site_unreadable` gets the parser's line number, not its whole message.
- `msg_site_differs_no_cv` and `msg_site_differs_whole_no_cv` get the first unset CV setting (`website.cv_sections`, `website.cv_lists`, `website.cv_fields`, `website.paper_fields`, `website.paper_list`, in that order).
- `msg_markers` and `msg_entry_marker` get the marker word that matched, not the text around it.
- The audit's `where` for the readability check is the field without backticks (`server/content/audit/projects.ts:509`).
- The reproduction check's findings are filed under the place `reproduced.commit`, the field they are about; the deposit check's stay under `deposit` (`server/content/audit/freshness.ts`).
- The deposit and reproduction findings no longer carry the time of the check or the list of paths as arguments; their signatures read the count, the commit and every path as before.
- A finding's signature reads its place and its arguments, never its words (`server/content/audit/rules.ts:235`). The changed arguments above and the readability check's place therefore change those findings' signatures. No settings file of the workspace's folders holds an `audit_ignore:` list, so no mute is lost.
