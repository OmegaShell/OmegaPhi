# OmegaPhi integration for the phase 3 sandbox

The source-collection base 7ca425787d7d1bcf9ac9ff15c2b253b09074d9f2 contains a static accounting prototype and a pinned candidate OpenMeter submodule (see sources.json). No production account service was found here. The prototype is unchanged. The AI account API can display the counts returned by account(subject). This sandbox never moves money.

Use the gateway Python runtime and standard library. Run `python3 -m unittest -v test_phi`. Set PHI_DB to a writable persistent absolute SQLite path outside all web roots. PHI_QUOTA defaults to 100 completed requests per subject for the life of this database. One hold consumes one available unit. Settle once with engine metrics on success or None on failure. A failure releases the hold and emits a zero-unit event. The provider cost field is an engine estimate in provider units, never the debit amount. An unreported metric remains absent. Partial failures can incur untracked cost.

Assign globally unique request IDs on the trusted server and pass immutable identity subjects. SQLite serializes reservations across workers on one host. The first settlement wins. Investigate held requests after crashes using a private database console:

    SELECT id,subject,model,opened FROM ai_requests WHERE status='held';
    SELECT status,exported,count(*) FROM ai_requests GROUP BY status,exported;

Compare against engine records before calling settle with the original identifiers. Back up the stopped service's database before upgrades. Restore with workers stopped and reconcile missing events before resuming. Never clear a live ledger to reset quotas. New tables are created on first use.

## Optional OpenMeter ingestion

Set OPENMETER_URL to the trusted HTTPS origin without /api/v1 and inject OPENMETER_TOKEN from secret storage only into one exporter worker. Run `python3 phi.py` periodically with the same PHI_DB. Each run exports up to 100 CloudEvents via POST /api/v1/events and prints the accepted count. Nonzero exit requires investigation and retry. Failed rows remain pending and can block later rows. Retries preserve source and ID. Verify downstream deduplication and retention before relying on replays.

Configure OpenMeter SUM meters on type omega.ai.request.v1 with value properties $.requests, $.input, $.output and $.cost grouped by $.model, $.service and $.status. Optional counters tools, rpc, mcp and storage_bytes require measurements from the caller. Compare aggregated UTC event-time windows by subject with stored events. Acknowledgement does not prove aggregation. Verify on a dedicated test tenant. Never export production identifiers into a test tenant.

Tests exercise SQLite concurrency, subject checks, rollback of failed usage, duplicate handling and mocked HTTP retries. Live OpenMeter, real provider costs, paid entitlement checks, subscriptions, invoices and tariff management remain unverified or absent. Use OpenMeter's own billing and entitlement APIs before enabling paid traffic.
