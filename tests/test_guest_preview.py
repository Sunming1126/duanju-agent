"""Guest creation and ownership boundaries, using temporary data and a fake LLM."""
import asyncio
import pytest
from fastapi.testclient import TestClient
import studio_main
from agent import studio_api as api, studio_worker
from agent.studio_identity import COOKIE, AUTH_COOKIE
from agent.studio_store import StudioStore
from agent.studio_jobs import JobStore
from agent.studio_inspiration import InspirationStore
from test_plotloom_mvp import fake


@pytest.fixture
def browsers(tmp_path, monkeypatch):
    monkeypatch.delenv('PLOTLOOM_REQUIRE_LOGIN', raising=False)
    store = StudioStore(tmp_path / 'guest.sqlite3')
    monkeypatch.setattr(api, 'store', store)
    monkeypatch.setattr(api.llm, '_refresh_config', lambda: None)
    monkeypatch.setattr(api.llm, 'API_KEY', 'offline-only')
    monkeypatch.setattr(api.llm, 'chat', fake)
    monkeypatch.setattr(api, 'reference_context', lambda work: [])
    clients = [TestClient(studio_main.app, base_url='https://testserver') for _ in range(2)]
    for client in clients:
        response = client.get('/api/studio/session')
        assert response.json()['creation_login_required'] is False
        assert response.json()['user'] is None
        assert all(flag in response.headers['set-cookie'].lower() for flag in ['httponly', 'secure', 'samesite=lax'])
    return store, *clients


@pytest.mark.parametrize('kind', ['novel', 'short_drama'])
def test_guest_create_generate_adopt_export_and_cross_browser_isolation(browsers, kind):
    store, a, b = browsers
    a.cookies.set(AUTH_COOKIE, 'forged-account')
    world = a.post('/api/studio/worlds', json={'name': 'Private world'}).json()
    made = a.post('/api/studio/works', json={'title': 'Private story', 'content_type': kind, 'world_id': world['id']})
    assert made.status_code == 200, made.text
    work = made.json()
    queued = a.post(f"/api/studio/works/{work['id']}/jobs", json={'revision': 1, 'request_key': 'guest-generation'})
    assert queued.status_code == 202, queued.text
    task = queued.json()
    assert asyncio.run(studio_worker.run_once(JobStore(store), InspirationStore(store)))
    result = a.get(f"/api/studio/jobs/{task['id']}").json()
    assert result['status'] == 'completed', result
    assert a.post(f"/api/studio/jobs/{task['id']}/adopt", json={}).status_code == 200
    assert a.get(f"/api/studio/works/{work['id']}").json()['premise']
    for path in [f"/works/{work['id']}", f"/works/{work['id']}/backup", f"/works/{work['id']}/export", f"/worlds/{world['id']}", f"/jobs/{task['id']}", f"/jobs/{task['id']}/export"]:
        response = a.get('/api/studio' + path)
        assert response.status_code == 200
        assert response.headers['vary'] == 'Cookie'
        assert 'no-store' in response.headers['cache-control']
        assert b.get('/api/studio' + path).status_code == 404, path
    assert b.get('/api/studio/works').json()['items'] == []
    assert b.get('/api/studio/worlds').json()['items'] == []
    assert b.post(f"/api/studio/jobs/{task['id']}/adopt", json={}).status_code == 404
    assert b.delete(f"/api/studio/works/{work['id']}?revision=1").status_code == 404
    assert b.post('/api/studio/works', json={'title': 'Forgery', 'world_id': world['id']}).status_code == 404
    assert b.post('/api/studio/works', json={'title': 'Forgery', 'owner_id': 'legacy'}).status_code == 422
    assert a.post('/api/studio/works', json={'title': 'Cross site'}, headers={'Origin': 'https://evil.example'}).status_code == 403
    assert a.post('/api/studio/works', json={'title': 'Stale space'}, headers={'X-Plotloom-Space': b.get('/api/studio/session').json()['space_id']}).status_code == 409
    anonymous = TestClient(studio_main.app, base_url='https://testserver')
    assert anonymous.post('/api/studio/works', json={'title': 'No cookie'}).status_code == 401
    anonymous.cookies.set(COOKIE, a.get('/api/studio/session').json()['space_id'])
    assert anonymous.get('/api/studio/works').status_code == 401


def test_guest_inspiration_and_request_keys_remain_private(browsers):
    _, a, b = browsers
    payload = {'market': 'china', 'output_locale': 'zh-CN', 'content_type': 'novel', 'prompt': '寻找失踪的信', 'request_key': 'same-guest-request'}
    first = a.post('/api/studio/inspirations', json=payload)
    second = b.post('/api/studio/inspirations', json=payload)
    assert first.status_code == second.status_code == 202
    first, second = first.json(), second.json()
    assert first['id'] != second['id']
    assert b.get(f"/api/studio/inspirations/{first['id']}").status_code == 404
    assert b.post(f"/api/studio/inspiration-jobs/{first['job']['id']}/resume", json={}).status_code == 404
    assert a.post('/api/studio/inspirations', json=payload).json()['id'] == first['id']
