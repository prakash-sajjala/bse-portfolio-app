# bse-portfolio-app

Personal development project (BSE portfolio).

## GitHub

After you log in with GitHub CLI once (`gh auth login`), run:

```bash
./scripts/create-github-repo.sh
```

That creates the public remote repository under your account, sets `origin`, and pushes. You are the repository owner (full admin) on a personal account. To use a private repo instead, edit `scripts/create-github-repo.sh` and change `--public` to `--private`.
