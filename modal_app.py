"""Modal worker for publicmain.dev.

POST a message -> Claude Code edits main.md in a fresh clone -> commit + push
-> Vercel redeploys the site. Returns the main.md diff to the page.

Deploy:  modal deploy modal_app.py
Secrets: publicmain-github (GITHUB_DEPLOY_KEY, PUBLICMAIN_PASSWORD)
         publicmain-claude (CLAUDE_CODE_OAUTH_TOKEN from `claude setup-token`)
"""

import hmac
import json
import os
import subprocess
import tempfile

import modal

REPO = "git@github.com:ricsaez/publicmain.dev.git"
ORIGINS = r"https://(www\.)?publicmain\.dev|https://publicmain[\w.-]*\.vercel\.app|http://localhost(:\d+)?"

SYSTEM = (
    "You are editing main.md, the only content file of the website publicmain.dev. "
    "Every message comes from its owner. Make the changes they ask for in main.md. "
    "Never create or edit any other file. If they only ask a question, answer briefly "
    "without editing. Keep your final reply to one short sentence."
)

image = (
    modal.Image.debian_slim(python_version="3.12")
    .apt_install("git", "curl", "ca-certificates", "openssh-client")
    .run_commands("curl -fsSL https://claude.ai/install.sh | bash")
    .env({"PATH": "/root/.local/bin:/usr/local/bin:/usr/bin:/bin"})
    .pip_install("fastapi[standard]")
)

app = modal.App("publicmain", image=image)


def git(*args, cwd, env=None):
    return subprocess.run(
        ["git", *args], cwd=cwd, env=env, check=True, capture_output=True, text=True
    ).stdout


@app.function(
    secrets=[
        modal.Secret.from_name("publicmain-github"),
        modal.Secret.from_name("publicmain-claude"),
    ],
    timeout=300,
    max_containers=1,  # one message at a time, so pushes never collide
)
@modal.asgi_app()
def web():
    from fastapi import FastAPI, Header, HTTPException
    from fastapi.middleware.cors import CORSMiddleware
    from pydantic import BaseModel

    api = FastAPI()
    api.add_middleware(
        CORSMiddleware,
        allow_origin_regex=ORIGINS,
        allow_methods=["POST"],
        allow_headers=["Authorization", "Content-Type"],
    )

    class Message(BaseModel):
        message: str

    @api.post("/")
    def message(msg: Message, authorization: str = Header("")):
        password = os.environ["PUBLICMAIN_PASSWORD"]
        if not hmac.compare_digest(authorization.removeprefix("Bearer "), password):
            raise HTTPException(401, "wrong password")
        text = msg.message.strip()
        if not text or len(text) > 8000:
            raise HTTPException(400, "message must be 1-8000 characters")

        with tempfile.TemporaryDirectory() as tmp:
            key = os.path.join(tmp, "deploy_key")
            with open(key, "w") as f:
                f.write(os.environ["GITHUB_DEPLOY_KEY"].strip() + "\n")
            os.chmod(key, 0o600)
            env = {
                **os.environ,
                "GIT_SSH_COMMAND": f"ssh -i {key} -o IdentitiesOnly=yes -o StrictHostKeyChecking=accept-new",
            }
            repo = os.path.join(tmp, "repo")
            git("clone", "--depth", "1", REPO, repo, cwd=tmp, env=env)

            run = subprocess.run(
                [
                    "claude", "-p",
                    "--tools", "Read,Edit,Write",
                    "--permission-mode", "acceptEdits",
                    "--output-format", "json",
                    "--append-system-prompt", SYSTEM,
                ],
                input=text, cwd=repo, capture_output=True, text=True, timeout=240,
            )
            try:
                reply = json.loads(run.stdout).get("result", "")
            except json.JSONDecodeError:
                reply = ""
            if run.returncode != 0:
                detail = (reply or run.stderr or run.stdout)[-1000:]
                raise HTTPException(502, f"Claude Code failed: {detail}")

            # Only main.md is ever committed, whatever else Claude touched.
            git("add", "--", "main.md", cwd=repo)
            diff = git("diff", "--cached", "--", "main.md", cwd=repo)
            commit = None
            if diff:
                subject = text.splitlines()[0][:60]
                git(
                    "-c", "user.name=ricsaez",
                    "-c", "user.email=333872679+ricsaez@users.noreply.github.com",
                    "commit", "-m", f"main.md: {subject}",
                    "-m", "Co-Authored-By: Claude <noreply@anthropic.com>",
                    cwd=repo,
                )
                git("push", "origin", "HEAD:main", cwd=repo, env=env)
                commit = git("rev-parse", "--short", "HEAD", cwd=repo).strip()

            with open(os.path.join(repo, "main.md")) as f:
                content = f.read()

        return {"diff": diff, "reply": reply, "content": content, "commit": commit}

    return api
