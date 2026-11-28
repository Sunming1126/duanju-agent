#!/bin/bash
# Build away from production. Input is a committed git archive, never a worktree.
set -euo pipefail
archive=${1:?source ZIP required}
source_commit=${2:?commit required}
output=${3:?output tar.gz required}
[[ "$source_commit" =~ ^[a-f0-9]{40}$ ]]
test "$(uname -s)" = Linux
node -e 'if (Number(process.versions.node.split(".")[0]) < 24) process.exit(1)'
build=$(mktemp -d /tmp/plotloom-linux-build-XXXXXXXX)
python3 - "$archive" "$build" <<'PY'
import hashlib, json, sys, zipfile
from pathlib import Path
root = Path(sys.argv[2]).resolve()
with zipfile.ZipFile(sys.argv[1]) as source:
    for entry in source.infolist():
        path = Path(entry.filename)
        assert not path.is_absolute() and '..' not in path.parts
        assert (root / path).resolve().is_relative_to(root)
        assert (entry.external_attr >> 16) & 0o170000 != 0o120000
    source.extractall(root)
    prefix = 'ai-website-cloner-template/'
    manifest = {e.filename[len(prefix):]: hashlib.sha256(source.read(e)).hexdigest()
                for e in source.infolist() if e.filename.startswith(prefix) and not e.is_dir()}
    (root / 'SOURCE_FILES.json').write_text(json.dumps(manifest))
PY
cd "$build/ai-website-cloner-template"
npm ci --no-audit --no-fund
npm run lint
node --test scripts/*.test.mjs
DUANJU_BACKEND_URL=http://127.0.0.1:8766 NEXT_TELEMETRY_DISABLED=1 NODE_OPTIONS=--max-old-space-size=3072 npm run build -- --webpack
python3 - "$source_commit" "$output" <<'PY'
import hashlib, json, platform, subprocess, sys, tarfile
from pathlib import Path
root = Path.cwd()
files = sorted(p for p in (root / '.next').rglob('*') if p.is_file()
               and p.relative_to(root).parts[1] not in {'cache', 'standalone'})
digest = lambda p: hashlib.sha256(p.read_bytes()).hexdigest()
source = json.loads((root.parent / 'SOURCE_FILES.json').read_text())
meta = {'source_commit': sys.argv[1], 'platform': 'linux', 'architecture': platform.machine(),
        'node': subprocess.check_output(['node', '--version'], text=True).strip(),
        'backend': 'http://127.0.0.1:8766',
        'source_files': source,
        'build_files': {str(p.relative_to(root)): digest(p) for p in files}}
manifest = root / 'PLOTLOOM_BUILD.json'
manifest.write_text(json.dumps(meta, sort_keys=True))
with tarfile.open(sys.argv[2], 'w:gz') as archive:
    archive.add(manifest, arcname=manifest.name, recursive=False)
    for p in files:
        archive.add(p, arcname=str(p.relative_to(root)), recursive=False)
print('PREBUILT_OK', sys.argv[2], digest(Path(sys.argv[2])))
PY
