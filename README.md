# @ottili/contracts-core

The canonical, dependency-free Ottili contract source (blueprint chapter 18, workstream A).

- `src/contracts/*.schema.json` is the **single canonical schema source**. Everything else in
  this package and in `packages/py-contracts-core` is generated from it by
  `tooling/contracts/generate.mjs`.
- The runtime validator makes those schemas authority at both request boundaries. A 2xx body
  that does not satisfy its contract is `contract_violation`, never a typed cast.
- Canonical digests are RFC 8785 (JCS) over the schema bytes, so release manifests, signatures
  and the R0 contract reconciliation all bind to the same number.

This package performs no I/O and has no dependencies. Regenerate with:

```sh
node tooling/contracts/generate.mjs
node tooling/contracts/generate.mjs --check   # required gate
```
