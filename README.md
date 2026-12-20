<p align="center">
  <img src="assets/omega-phi.svg" alt="OmegaPhi logo" width="120" />
</p>

<!-- omega-product-overview -->
<h1 align="center">Ω.Φ — OmegaPhi</h1>
<p align="center"><strong>Finance &amp; Billing</strong></p>

OmegaPhi manages customer accounts, credits, service pricing, usage metering, billing and financial reconciliation across Omega products.

<!-- omega-maturity-v2 -->

## Development at a glance

<img src="https://raw.githubusercontent.com/OmegaShell/.github/main/profile/assets/maturity-3.svg" width="156" alt="Application — 3/6"/> **Application · 3/6** — Financial application prototype

Accounting UI and isolated SQLite proof of concept tested. Existing chat market radar reads market data, not customer credit, account ledgers or invoices from OmegaPhi. No OpenMeter tool or working Phi billing integration was verified.

**Source strategy:** [Pinned OpenMeter source](https://github.com/OmegaShell/OmegaPhi/tree/source-collection/sources). [OmegaPhi-OpenMeter](https://github.com/OmegaShell/OmegaPhi-OpenMeter)

**Next step:** Deploy and test an isolated OpenMeter integration using synthetic accounts and settlement events.

**Commercial launch:** separate product-owner acceptance; not certified by this review.

[Six-stage maturity model](https://github.com/OmegaShell#six-stage-product-maturity) · Updated 2026-12-21

<!-- end omega-maturity-v2 -->

## Capabilities & Development Goals

- Blockchain-based payment management
- Transaction classification
- Digital asset accounting
- Balance and ledger management
- Financial reporting and reconciliation
- Service billing and resource accounting.

## Ecosystem Integration

OmegaPhi is designed to receive transaction information from OmegaPi, OmegaTheta and OmegaTau, with analytical support from OmegaPsi.

## Current Status

Accounting interface and isolated billing prototype; OpenMeter selected for integration.

## Origin & License

Derived from the existing Omega accounting interface prototype.

[OmegaShell ecosystem](https://github.com/OmegaShell)


<!-- end omega-product-overview -->

## Prototype access

Static accounting interface prototype. Serve the repository with a local static web server.

Published interface: https://soheil.info/accounting/

Repository: https://github.com/OmegaShell/OmegaPhi
