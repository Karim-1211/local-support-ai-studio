# Security Policy

## Supported Version

The latest `main` branch is the supported examination release.

## Reporting a Vulnerability

Do not open a public issue containing credentials, tokens, personal information, or an exploitable security defect.

Contact the repository owner privately through the contact method listed on the GitHub profile.

## Secret-Handling Rules

Never commit:

- `.env`
- PostgreSQL passwords
- JWT secrets
- administrator passwords
- private database backups
- runtime uploads containing personal data

Before publishing, rotate any credential that has appeared in terminal output, screenshots, chat messages, or commit history.

## Authentication

- User passwords are stored as Argon2 hashes.
- Protected API routes require a JWT bearer token.
- Administrator endpoints verify the authenticated user's role.
- Public registration can be disabled through `ALLOW_PUBLIC_REGISTRATION=false`.

## Local Deployment

This project uses local services. Keep PostgreSQL and Ollama bound to trusted interfaces and do not expose development servers directly to the public internet.
