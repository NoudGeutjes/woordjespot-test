#!/bin/sh
# laad schema.sql (zonder pg_cron/pg_net-extensies) in de lokale nep-Supabase
sed -e 's/^create extension if not exists pg_cron;//' -e 's/^create extension if not exists pg_net;//' "$1" > /tmp/wp-schema-test.sql && chmod 644 /tmp/wp-schema-test.sql
su postgres -c "psql -q -d wp -v ON_ERROR_STOP=1 -f /tmp/wp-schema-test.sql" 2>&1 | grep -v NOTICE || true
