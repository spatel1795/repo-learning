# Provenance

This repo contains tooling only. It must never contain a Source's proprietary code, names, data, or copy.

- **Design and generic runtime code** originate with the repo author and are not specific to any employer's product.
- **Source material** (the repos and notes courses are generated from) is private to whoever runs the generator. Generated courses are written to `./course/` (gitignored by default).
- **Sample fixtures** under `examples/` are original, written for this repo.

## Before committing

Review the diff and new files for private names, credentials, customer data and generated courses. CI runs lint and tests, not a private-term scan. If you port a file from a private build, remove all source-specific material and note the generic feature in [PORTING.md](PORTING.md).
