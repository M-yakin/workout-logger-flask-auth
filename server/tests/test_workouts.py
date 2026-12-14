from conftest import signup

WORKOUT = {"exercise": "Bench Press", "duration_minutes": 45, "notes": "Heavy triples", "date": "2026-12-14"}


def create(client, **overrides):
    return client.post("/workouts", json={**WORKOUT, **overrides})


def test_workouts_require_login(client):
    assert client.get("/workouts").status_code == 401
    assert create(client).status_code == 401


def test_create_and_list_workouts(client):
    signup(client)
    res = create(client)
    assert res.status_code == 201
    assert res.get_json()["exercise"] == "Bench Press"

    listed = client.get("/workouts").get_json()
    assert len(listed) == 1


def test_create_validates_input(client):
    signup(client)
    assert create(client, exercise="").status_code == 422
    assert create(client, duration_minutes=0).status_code == 422
    assert create(client, date="14/12/2026").status_code == 422


def test_get_one_workout(client):
    signup(client)
    workout_id = create(client).get_json()["id"]
    res = client.get(f"/workouts/{workout_id}")
    assert res.status_code == 200
    assert res.get_json()["id"] == workout_id
    assert client.get("/workouts/999").status_code == 404


def test_update_workout(client):
    signup(client)
    workout_id = create(client).get_json()["id"]
    res = client.patch(f"/workouts/{workout_id}", json={"duration_minutes": 60, "notes": "New PR"})
    assert res.status_code == 200
    body = res.get_json()
    assert body["duration_minutes"] == 60
    assert body["notes"] == "New PR"
    assert client.patch(f"/workouts/{workout_id}", json={"duration_minutes": -5}).status_code == 422


def test_delete_workout(client):
    signup(client)
    workout_id = create(client).get_json()["id"]
    assert client.delete(f"/workouts/{workout_id}").status_code == 204
    assert client.get(f"/workouts/{workout_id}").status_code == 404


def test_users_only_see_their_own_workouts(client):
    signup(client, "alice")
    workout_id = create(client).get_json()["id"]
    client.delete("/logout")

    signup(client, "bob")
    assert client.get("/workouts").get_json() == []
    assert client.get(f"/workouts/{workout_id}").status_code == 404
    assert client.patch(f"/workouts/{workout_id}", json={"notes": "hacked"}).status_code == 404
    assert client.delete(f"/workouts/{workout_id}").status_code == 404


def test_pagination(client):
    signup(client)
    for day in range(1, 13):
        create(client, date=f"2026-12-{day:02d}")
    page1 = client.get("/workouts?page=1&per_page=10").get_json()
    page2 = client.get("/workouts?page=2&per_page=10").get_json()
    assert len(page1) == 10 and len(page2) == 2
    assert page1[0]["date"] == "2026-12-12"
