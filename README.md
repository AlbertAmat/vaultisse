<div align="center">

# Vaultisse

**The easiest way to track, organize, and share all your books.**

An open-source, self-hosted library manager for your home, your school or your small lending library.

[Website](https://vaultisse.com) · [Video tutorials](https://www.youtube.com/@Vaultisse/videos) · [Quick start](#quick-start) · [Documentation](#documentation)

[![Tests](https://github.com/AlbertAmat/vaultisse/actions/workflows/test.yml/badge.svg)](https://github.com/AlbertAmat/vaultisse/actions/workflows/test.yml)
[![Latest release](https://img.shields.io/github/v/release/AlbertAmat/vaultisse)](https://github.com/AlbertAmat/vaultisse/releases)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue)](LICENSE)

<img src="assets/screenshots/dashboard.png" alt="Vaultisse dashboard with new books and shelves by category" width="90%">

</div>

## Why Vaultisse?

*Do I already own this one? Which shelf is it on? Who did I lend it to?*

Vaultisse answers those questions. Scan a barcode and the book is in your catalog, with its
cover and details. From then on you know where every copy is, who has it and what you have read.
It runs on your own server, so your library and the list of people you lend to stay with you.

## What you can do

### Build your catalog in minutes

- **Scan or type an ISBN** and the title, author, cover and details are filled in for you
- **Bring your Goodreads library with you**, or import a CSV from a template
- Add anything else by hand, and search for missing covers later

### Know where every book is

- Track **each physical copy** separately: available, on loan, damaged or not available
- Assign copies to **shelves and locations**, and move them in batches by scanning
- **Print barcode labels** for your shelves and books
- Browse by category, author, language or format, and search the whole collection

<p align="center">
  <img src="assets/screenshots/library.png" alt="Vaultisse library view showing book covers" width="90%">
</p>

### Lend with confidence

- Keep a directory of borrowers, organized in **groups** such as classes or clubs
- Lend and return by scanning, and see at a glance what is out
- Export the **loan history** as a spreadsheet
- Make **library cards** for your borrowers

### Share it and enjoy it

- **Shared libraries:** invite family or colleagues and choose what each person can do
- **Reading status:** want to read, reading and read, personal to each member
- **Ebooks:** keep the files next to your books and get them on readers such as KOReader through an **OPDS feed**

### Run it your way

- **Self-hosted** with Docker, including a one-click [Unraid](docs/DEPLOYMENT.md#d-unraid-one-click-add-container) template
- **Six languages:** English, Spanish, Catalan, Italian, French and German
- **Secure by default:** two-factor authentication, single sign-on (OIDC), session control and rate limiting
- An optional [**admin panel**](docs/ADMIN.md) to manage settings, accounts, security and GDPR requests
  without ever seeing what is inside someone's library

## Quick start

You need [Docker](https://docs.docker.com/get-docker/) with the Compose plugin.

```bash
mkdir -p vaultisse/assets/db && cd vaultisse
base=https://raw.githubusercontent.com/AlbertAmat/vaultisse/main
curl -O $base/docker-compose.yml
curl -o assets/db/databaseSchema.sql $base/assets/db/databaseSchema.sql
curl -o .env $base/.env.minimal.example

# fill in DB_PASSWORD, JWT_SECRET and SETTINGS_ENCRYPTION_KEY in .env
docker compose up -d
```

Open <http://localhost:3000/register>, create your account and add your first book.

The admin panel is at <http://localhost:3001>; `docker compose logs app` shows its first
username and password. To put Vaultisse on your network or the internet, follow the
[deployment guide](docs/DEPLOYMENT.md).

## Documentation

| I want to... | Read |
|---|---|
| Deploy it (local, reverse proxy, Cloudflare Tunnel, Unraid) | [Deployment](docs/DEPLOYMENT.md) |
| Change settings or environment variables | [Configuration](docs/CONFIGURATION.md) |
| Manage an installation | [Admin panel](docs/ADMIN.md) |
| Run it from source or cut a release | [Development](docs/DEVELOPMENT.md) |
| Understand how the code is organized | [Project structure](docs/PROJECT-STRUCTURE.md) |
| Dive into a specific module | [Developer docs](docs/README.md) |

## Contributing

Contributions are welcome, from bug reports and translations to new features. Start with
[CONTRIBUTING.md](CONTRIBUTING.md), and pick an idea from the [roadmap](docs/ROADMAP.md) if you
are looking for one. All participants are expected to follow the [Code of Conduct](CODE_OF_CONDUCT.md).

Found a security problem? Please **do not** open a public issue; see [SECURITY.md](SECURITY.md).

## Contributors

Thanks to everyone who has helped build Vaultisse:

<p>
  <a href="https://github.com/AlbertAmat"><img src="https://github.com/AlbertAmat.png?size=128" alt="AlbertAmat" title="AlbertAmat" width="64" height="64"></a>
  <a href="https://github.com/Silver-Golden"><img src="https://github.com/Silver-Golden.png?size=128" alt="Silver-Golden" title="Silver-Golden" width="64" height="64"></a>
  <a href="https://github.com/TimothyWright95"><img src="https://github.com/TimothyWright95.png?size=128" alt="TimothyWright95" title="TimothyWright95" width="64" height="64"></a>
  <a href="https://github.com/RoigetVictor"><img src="https://github.com/RoigetVictor.png?size=128" alt="RoigetVictor" title="RoigetVictor" width="64" height="64"></a>
  <a href="https://github.com/sheyabernstein"><img src="https://github.com/sheyabernstein.png?size=128" alt="sheyabernstein" title="sheyabernstein" width="64" height="64"></a>
  <a href="https://github.com/axxes8"><img src="https://github.com/axxes8.png?size=128" alt="axxes8" title="axxes8" width="64" height="64"></a>
</p>

## License

Vaultisse is released under the [MIT License](LICENSE).
