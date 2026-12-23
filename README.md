# DRAXIS plugin for Claude Code and Codex

Plans, builds, reviews and deploys Zoho Creator apps from a requirement. Claude or Codex does
the work on your own plan; the DRAXIS desktop app and web console aren't needed. Runs started
here don't appear in them.

## Before you install

- **Node 20 or later** and **Java 21 or later**.
- **Zoho's official Creator plugin.** DRAXIS uses its compiler, docs and command-line tool.
  Its licence forbids shipping it with DRAXIS, so it is a separate install (below).

## Claude Code

```bash
claude plugin marketplace add zoho/ZohoCreator-ClaudeCode-plugin
```
```bash
claude plugin install zoho-creator@zoho-creator-marketplace
```
```bash
claude plugin marketplace add Akz06/Draxis-plugin
```
```bash
claude plugin install draxis@draxis
```

A folder path works in place of `Akz06/Draxis-plugin`. Start a new session, then type
`/draxis:draxis` or "DRAXIS: build a visitor log app".

## Codex

Clone Zoho's plugin somewhere permanent, and set `DRAXIS_ZOHO_KIT` to that folder in your
shell profile:

```bash
git clone https://github.com/zoho/ZohoCreator-ClaudeCode-plugin
```
```bash
codex plugin marketplace add Akz06/Draxis-plugin
```
```bash
codex plugin add draxis@draxis
```

If Zoho's plugin is already installed in Claude Code on the same computer, skip the clone:
DRAXIS finds it there. Codex asks before commands that need the network, such as signing in
to Creator or pushing.

## Reviews before a push

DRAXIS tells the AI to show the plan and the changes and to wait for your yes. In Claude Code,
Zoho's plugin also asks you to confirm every command that touches your Creator account. Codex
has no such check, so read what it is about to run.

## Changing the plugin

The plugin is in `plugins/draxis/`. After a change, raise `version` in both
`.claude-plugin/plugin.json` and `.codex-plugin/plugin.json` there, or installed copies won't
update. Some notes mention `web/server/...` files: those belong to the DRAXIS web console, which
isn't part of this repository, and the plugin doesn't need them. The two marketplace files are at the top of the repository:
`.claude-plugin/marketplace.json` (Claude Code) and `.agents/plugins/marketplace.json` (Codex).

If DRAXIS can't find Zoho's plugin, run `node plugins/draxis/skills/draxis/scripts/find-toolkit.mjs`: it says
what is missing.
