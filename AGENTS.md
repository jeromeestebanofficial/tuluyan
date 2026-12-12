# Tuluyan contributor rules

- Keep secrets out of code and commits. Example environment files must contain empty values only.
- Use fake data only. Never use real personal data.
- Enable row-level security (RLS) on every future database table.
- Never hold or process tenant money. Rent information may be tracked for reference only.
- Keep exact addresses and owner phone numbers private by default.
- Show a verified badge only after an admin has visited the property in person.
- Tests, typecheck, and lint must pass. Report every check's actual result, including any checks that could not run.
- Keep PRs small. Use one task per branch. Do not merge PRs.
- Make no production changes without Jerome's explicit word.
- Use no paid services without approval.
