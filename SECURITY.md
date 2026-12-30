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
- Addresses people type (recipes, webhooks, backups) are reached over HTTPS only, never on the private network unless the server's owner lists the machine, and the address is checked again at the moment of connecting. Redirects are not followed when a password is involved.
- Passwords and keys of connected services are encrypted with AES-256-GCM. The key is a file of its own, outside the database and its backups.
- Limited tokens and coaches see records through one filter that only lets the allowed categories pass. Their rights are read again at every request.
- Single sign-on uses PKCE, a state tied to the browser, a nonce, and tokens checked with the provider's keys. It never opens an existing account by its name.
- Webhooks are signed. Calendar links, tokens and coach codes are stored as hashes only.
- The container runs without root rights, with a read-only file system.

## What is up to you

- Keep HTTPS in front of openLife and leave the port on `127.0.0.1`.
- The database is not encrypted on disk. Encrypt the server's disk if someone else can reach it.
- Backups hold everything: keep them somewhere safe, and on another machine.
