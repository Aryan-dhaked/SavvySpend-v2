from fastapi.testclient import TestClient
from main import app

client = TestClient(app)


def test_root():
    res = client.get("/")
    assert res.status_code == 200
    assert res.json()["message"] == "Welcome to SavvySpend Backend"


def test_expense_crud_roundtrip():
    payload = {"description": "Dinner at a restaurant", "amount": 24.5, "date": "2026-01-01"}

    create_res = client.post("/api/expenses/", json=payload)
    assert create_res.status_code == 200
    created = create_res.json()
    assert created["description"] == "Dinner at a restaurant"
    # No category was given, so the backend should have auto-classified it.
    assert created["category"] == "Food & Drink"
    expense_id = created["id"]

    list_res = client.get("/api/expenses/")
    assert list_res.status_code == 200
    assert any(e["id"] == expense_id for e in list_res.json())

    delete_res = client.delete(f"/api/expenses/{expense_id}")
    assert delete_res.status_code == 200
    assert delete_res.json()["ok"] is True

    missing_res = client.delete(f"/api/expenses/{expense_id}")
    assert missing_res.status_code == 404


def test_explicit_category_is_respected():
    payload = {"description": "Random stuff", "amount": 10, "date": "2026-01-02", "category": "Shopping"}
    res = client.post("/api/expenses/", json=payload)
    assert res.status_code == 200
    assert res.json()["category"] == "Shopping"


def test_categories_endpoint():
    res = client.get("/api/expenses/categories")
    assert res.status_code == 200
    assert "Food & Drink" in res.json()["categories"]


def test_ml_train_and_predict():
    train_payload = {
        "features": [[1, 2], [2, 3], [3, 4], [4, 5], [5, 6]],
        "targets": [100, 200, 300, 400, 500],
    }
    train_res = client.post("/api/ml/train", json=train_payload)
    assert train_res.status_code == 200

    predict_res = client.post("/api/ml/predict", json={"features": [[6, 7]]})
    assert predict_res.status_code == 200
    assert len(predict_res.json()["predictions"]) == 1
