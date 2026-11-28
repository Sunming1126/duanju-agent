"""Reject mismatched/unsafe release artifacts before touching installed packages."""
import hashlib
import importlib.util
import io
import json
import os
import tarfile
from pathlib import Path

import pytest

spec = importlib.util.spec_from_file_location('prebuilt', Path(__file__).parents[1] / 'tools/install_plotloom_prebuilt.py')
module = importlib.util.module_from_spec(spec)
spec.loader.exec_module(module)


def artifact(tmp_path, *, extra=None, commit='a' * 40):
    target, previous = tmp_path / 'target', tmp_path / 'previous'
    for root in (target, previous):
        root.mkdir()
        (root / 'package.json').write_text('{}')
        (root / 'package-lock.json').write_text('{}')
    executable = previous / 'node_modules/next/dist/bin/next'
    executable.parent.mkdir(parents=True)
    executable.write_text('existing runtime')
    sha = lambda b: hashlib.sha256(b).hexdigest()
    meta = {'source_commit': commit, 'platform': 'linux', 'architecture': 'x86_64', 'node': 'v24.22.1',
            'backend': 'http://127.0.0.1:8766', 'source_files': {'package.json': sha(b'{}')},
            'build_files': {'.next/BUILD_ID': sha(b'build-id')}}
    path = tmp_path / 'artifact.tar.gz'
    with tarfile.open(path, 'w:gz') as bundle:
        for name, content in [('PLOTLOOM_BUILD.json', json.dumps(meta).encode()), ('.next/BUILD_ID', b'build-id')]:
            entry = tarfile.TarInfo(name)
            entry.size = len(content)
            bundle.addfile(entry, io.BytesIO(content))
        if extra:
            entry = tarfile.TarInfo(extra)
            entry.size = 4
            bundle.addfile(entry, io.BytesIO(b'evil'))
    return path, sha(path.read_bytes()), target, previous


@pytest.mark.skipif(os.name == 'nt', reason='Production installer uses native Linux directory symlinks; run this case under WSL/Linux')
def test_valid_build_installs_and_reuses_identical_runtime(tmp_path):
    path, digest, target, previous = artifact(tmp_path)
    module.install(path, digest, 'a' * 40, target, previous)
    assert (target / '.next/BUILD_ID').read_text() == 'build-id'
    assert (target / 'node_modules').is_symlink()
    assert (target / 'node_modules').resolve() == (previous / 'node_modules').resolve()


@pytest.mark.parametrize('name', ['../outside', '.next/../../outside', '/tmp/outside', '.env', '.next/BUILD_ID', '.next/unlisted'])
def test_unsafe_or_unlisted_members_are_rejected(tmp_path, name):
    path, digest, target, previous = artifact(tmp_path, extra=name)
    with pytest.raises(ValueError):
        module.install(path, digest, 'a' * 40, target, previous)
    assert not (target / 'node_modules').exists()
    assert not (tmp_path / 'outside').exists()


@pytest.mark.parametrize('mismatch', ['archive', 'commit', 'source', 'dependencies'])
def test_identity_or_dependency_mismatch_is_rejected(tmp_path, mismatch):
    path, digest, target, previous = artifact(tmp_path)
    commit = 'a' * 40
    if mismatch == 'archive':
        digest = '0' * 64
    if mismatch == 'commit':
        commit = 'b' * 40
    if mismatch == 'source':
        (target / 'package.json').write_text('{"changed":true}')
        (previous / 'package.json').write_text('{"changed":true}')
    if mismatch == 'dependencies':
        (previous / 'package-lock.json').write_text('{"other":true}')
    with pytest.raises(ValueError):
        module.install(path, digest, commit, target, previous)
    assert not (target / 'node_modules').exists()
