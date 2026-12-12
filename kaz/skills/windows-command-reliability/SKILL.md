---
name: windows-command-reliability
description: Handles Windows argument passing, paths, encoding and file access; use when writing Windows scripts or troubleshooting command execution.
---

# Windows command reliability

## Shell and argument boundaries

- Match syntax to the actual shell and interpreter. Set the working directory explicitly; do not assume another tool's directory change carries over.
- In PowerShell, use `$env:NAME` for environment variables; names are case-insensitive, so avoid automatic variables such as `$HOME`. Prefer `-LiteralPath` for paths and pass executable arguments separately, not as an evaluated command string.
- When crossing shells or unsure about quoting or encoding, test the actual entry point with a harmless path containing spaces and Chinese characters. Check received arguments and exit code; do not repeat covered checks.

## Encoding and entry points

- Choose encoding for the reader. Reopen with its intended decoder to distinguish display corruption from damaged content. Use the appropriate reader for binary or compressed files.
- Use encoding and line endings supported by the target CMD for batch files. Test the complete `cmd.exe` entry point, not only the script it launches.

## File access and output checks

- On write failure, check the path and parent first; then distinguish a lock, ACL failure, and sandbox denial. Before replacing a file or closing its application, check for unsaved changes.
- For ACL diagnosis, inspect the target and every parent; do not broadly relax permissions. For sandbox denial, use the documented authorization path, not another shell.
- If a successful command's output is missing, resolve its actual working directory and output path. After a write affected by quoting, encoding, or locking, reopen the new artifact with its intended reader and check the affected content.
