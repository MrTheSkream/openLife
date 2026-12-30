# Security

openLife holds health data, so reports are welcome and taken seriously.

**Please do not open a public issue for a security problem.** Use **Security → Report a vulnerability** on this repository: only the maintainers see it. Say what you did, what happened and which version you used. A small example helps a lot.

Only the latest version gets fixes.

## What protects your data

- Passwords are hashed with scrypt. Session tokens, sign-in codes, invitations and coach links are stored as hashes only.
- Sign-in attempts are limited per address and per name.
- Cookies are `HttpOnly`, `Secure` and `SameSite=Lax`, and a change made with one must come from openLife's own pages. The Android app uses a token instead and never cookies.
- Assistants sign in with OAuth 2.1 and PKCE. Their access can be removed in Settings, Devices.
- A strict Content-Security-Policy: no script from elsewhere.
- Recipe links are fetched over HTTPS only, and never from private or local addresses.
- The container runs without root rights, with a read-only file system.

## What is up to you

- Keep HTTPS in front of openLife and leave the port on `127.0.0.1`.
- The database is not encrypted on disk. Encrypt the server's disk if someone else can reach it.
- Backups hold everything: keep them somewhere safe, and on another machine.
