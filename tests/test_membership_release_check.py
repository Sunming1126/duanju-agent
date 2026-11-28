"""Release checks preserve the one-time VIP cutoff instead of granting later users."""
import re
import sqlite3
import subprocess
import sys
from pathlib import Path

import pytest


@pytest.mark.parametrize('already_migrated,old_vips,new_vips,success', [
    (True, ['old'], ['old'], True),
    (True, ['old'], [], False),
    (False, [], ['old', 'later'], True),
    (False, [], ['old'], False),
])
def test_cutoff_and_previously_granted_vip(tmp_path, already_migrated, old_vips, new_vips, success):
    before, after = tmp_path / 'before.sqlite3', tmp_path / 'after.sqlite3'
    for path, vips in [(before, old_vips), (after, new_vips)]:
        with sqlite3.connect(path) as db:
            db.executescript('CREATE TABLE studio_accounts(id TEXT); CREATE TABLE studio_identity_state(name TEXT,value TEXT); CREATE TABLE studio_lifetime_memberships(account_id TEXT,source TEXT);')
            db.executemany('INSERT INTO studio_accounts VALUES(?)', [('old',), ('later',)])
            db.executemany('INSERT INTO studio_lifetime_memberships VALUES(?,?)', [(name, 'original') for name in vips])
            if already_migrated or path == after:
                db.execute("INSERT INTO studio_identity_state VALUES('membership_lifetime_existing_v1','1')")
    source = (Path(__file__).parents[1] / 'tools/plotloom_deploy_release.sh').read_text(encoding='utf-8')
    checks = re.findall(r"<<'PY'\n(.*?)\nPY", source, re.S)
    check = next(block for block in checks if 'migrated_before =' in block)
    result = subprocess.run([sys.executable, '-c', check, after.resolve().as_uri()[5:], before.resolve().as_uri()[5:]], capture_output=True, text=True)
    assert (result.returncode == 0) is success, result.stderr
    if not success:
        assert 'AssertionError' in result.stderr
