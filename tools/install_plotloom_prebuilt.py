"""Validate a Linux build and reuse identical installed packages; never run npm."""
import hashlib
import json
import sys
import tarfile
from pathlib import Path


def install(archive, expected_hash, commit, target, previous):
    archive, target, previous = Path(archive), Path(target), Path(previous)
    digest = lambda path: hashlib.sha256(path.read_bytes()).hexdigest()
    if digest(archive) != expected_hash:
        raise ValueError('Prebuilt archive hash mismatch')
    for name in ('package.json', 'package-lock.json'):
        if digest(target / name) != digest(previous / name):
            raise ValueError('Installed dependencies differ; build matching dependencies away from production')
    if not (previous / 'node_modules/next/dist/bin/next').is_file():
        raise ValueError('Previous installed dependencies unavailable')
    with tarfile.open(archive, 'r:gz') as bundle:
        members = bundle.getmembers()
        names = [m.name for m in members]
        if len(names) != len(set(names)):
            raise ValueError('Duplicate archive members')
        for member in members:
            path = Path(member.name)
            if (not member.isfile() or path.is_absolute() or '..' in path.parts
                    or not (member.name == 'PLOTLOOM_BUILD.json' or member.name.startswith('.next/'))):
                raise ValueError('Unsafe prebuilt archive member')
        meta = json.load(bundle.extractfile('PLOTLOOM_BUILD.json'))
        if (meta['source_commit'] != commit or meta['platform'] != 'linux'
                or meta['architecture'] != 'x86_64' or not meta['node'].startswith('v24.')
                or meta['backend'] != 'http://127.0.0.1:8766'):
            raise ValueError('Build identity/runtime/backend mismatch')
        for name, expected in meta['source_files'].items():
            path = target / name
            if not path.resolve().is_relative_to(target.resolve()) or digest(path) != expected:
                raise ValueError('Build does not match source: ' + name)
        if set(names) != {'PLOTLOOM_BUILD.json', *meta['build_files']}:
            raise ValueError('Build manifest does not cover the archive')
        for member in members:
            content = bundle.extractfile(member).read()
            if member.name != 'PLOTLOOM_BUILD.json' and hashlib.sha256(content).hexdigest() != meta['build_files'][member.name]:
                raise ValueError('Build file hash mismatch: ' + member.name)
            path = target / member.name
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_bytes(content)
            path.chmod(0o644)
    (target / 'node_modules').symlink_to(previous / 'node_modules', target_is_directory=True)
    print('Prebuilt Linux source/build hashes verified; identical previous dependencies reused; npm install/build skipped.')


if __name__ == '__main__':
    install(*sys.argv[1:])
