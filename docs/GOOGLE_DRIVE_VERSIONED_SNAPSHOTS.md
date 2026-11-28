# Google Drive JSON snapshot versioning

The JSON mirror exporter now writes immutable table files named `table.r<revision>.<sha256-prefix>.json`. If a file with the exact versioned name and matching stored SHA-256 already exists, the exporter reuses it without downloading or uploading the file again. A name collision with a different digest fails closed.

The exporter uploads every changed table version first and updates `backup-manifest.json` only after all table versions have been uploaded and verified. Until the final manifest update succeeds, the previous manifest continues pointing at the previous complete snapshot set. Old versions are retained; pruning is intentionally a separate retention task and must not delete a version still referenced by the current manifest or a recovery point.

The runtime reader follows each manifest entry's `file` pointer and verifies its digest, schema, table identity, site key, revision and age. Legacy manifests that contain only `<table>.json` remain supported. The restore script accepts only the legacy fixed name or the strict revision/digest filename pattern.

The app's Drive OAuth scope is `drive.readonly`; backup/export scripts use their own broader scope. A real token/read test against the configured Shared Drive is still required after deployment.
