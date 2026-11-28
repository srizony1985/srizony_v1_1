# Database target confirmation for maintenance scripts

Database maintenance and recovery scripts display the target database name and hostname before connecting. They refuse to run until the exact target is supplied with `--confirm-target DATABASE@HOST`.

Example (replace both values after verifying the target printed by the script):

```sh
npm run db:migrate -- --confirm-target appdb@ep-example.ap-southeast-1.aws.neon.tech
npm run db:seed -- --confirm-target appdb@ep-example.ap-southeast-1.aws.neon.tech
npm run backup:google-drive:full -- --confirm-target appdb@ep-example.ap-southeast-1.aws.neon.tech
npm run db:restore -- --confirm-target appdb@ep-example.ap-southeast-1.aws.neon.tech --replace-existing
```

When both `DATABASE_URL` and `BACKUP_DATABASE_URL` are configured, the script prints both and requires confirmation for each distinct database/host pair, even when the command will select only one URL. Credentials and URL query parameters are never displayed. Chained workflows (`db:bootstrap`, `db:content:bootstrap`, `db:rebuild-cms`) forward each `--confirm-target` to every child command. For direct maintenance steps, pass the target token(s) to the command shown above.

The HTTP-based demo content scripts also write through the CMS API, so they display the `CMS_API_BASE_URL` origin and require `--confirm-target HOST:PORT` before login or mutation. Example for the default local endpoint: `npm run api:seed:ui-demo -- --confirm-target localhost:3000`. Remote targets still require the separate `ALLOW_REMOTE_DEMO_API=YES_REMOTE_DEMO` opt-in.

The same option is required for destructive reset workflows (in addition to the reset script’s separate destructive confirmation). This confirms the target identity visible in the URL; it does not replace a separate backup verification, production-change approval, or least-privilege database role.
