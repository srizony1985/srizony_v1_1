# Private database export directory

This directory is reserved for temporary local database snapshots and recovery files.
It is intentionally excluded from Git except for this README. Do not commit exports,
raw production rows, user records, credential material, audit logs, or uploaded ZIPs.

The cleaned source archive does not ship a local snapshot manifest or table exports.
To create a fresh local export, first review the displayed database host and name, then
run `npm run drive-data:export -- --confirm-target DATABASE@HOST`. When both
`DATABASE_URL` and `BACKUP_DATABASE_URL` are configured, pass a confirmation token
for each distinct target.

Full disaster-recovery backups are separate and are not deleted by cleaning this
working directory. Keep them in the approved restricted backup location.
