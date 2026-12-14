from conftest import signup


def test_signup_creates_user_and_logs_in(client):
    res = signup(client)
    assert res.status_code == 201
    assert res.get_json()["username"] == "yakin"
    assert client.get("/me").status_code == 200


def test_signup_requires_username_and_password(client):
    res = client.post("/signup", json={"username": "yakin"})
    assert res.status_code == 422


def test_signup_rejects_duplicate_username(client):
    signup(client)
    res = signup(client)
    assert res.status_code == 422


def test_password_hash_is_not_exposed(client):
    data = signup(client).get_json()
    assert "password" not in data and "_password_hash" not in data


def test_login_and_logout(client):
    signup(client)
    client.delete("/logout")
    assert client.get("/me").status_code == 401

    bad = client.post("/login", json={"username": "yakin", "password": "wrong"})
    assert bad.status_code == 401

    good = client.post("/login", json={"username": "yakin", "password": "secret123"})
    assert good.status_code == 200
    assert client.get("/check_session").status_code == 200
