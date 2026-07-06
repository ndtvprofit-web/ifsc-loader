import sys
from unittest.mock import MagicMock

# 1. Mock Django settings to bypass imports
sys.modules['django'] = MagicMock()
sys.modules['django.conf'] = MagicMock()

# 2. Mock psycopg to bypass database connection
psycopg_mock = MagicMock()
sys.modules['psycopg'] = psycopg_mock
sys.modules['psycopg.rows'] = MagicMock()

# 3. Import our API (now safe since dependencies are mocked)
import api

# 4. Mock the connection and cursor
mock_conn = MagicMock()
mock_cursor = MagicMock()

# Setup context managers for `with _connect() as conn:`
mock_conn.__enter__.return_value = mock_conn
mock_cursor.__enter__.return_value = mock_cursor
psycopg_mock.connect.return_value = mock_conn
mock_conn.cursor.return_value = mock_cursor

# 5. Define fake data to return for each query type
def fake_execute(query, params=None):
    print(f"\n[DB QUERY]: {query.strip().split(chr(10))[0]} ...")
    if params:
        print(f"[DB PARAMS]: {params}")
        
    if "FROM banks" in query:
        mock_cursor.fetchall.return_value = [{"id": 1, "name": "BANK OF INDIA"}]
    elif "FROM states" in query:
        mock_cursor.fetchall.return_value = [{"id": 1, "name": "TAMIL NADU", "iso3166": "IN-TN"}]
    elif "FROM districts" in query:
        mock_cursor.fetchall.return_value = [{"id": 1, "name": "Chennai"}]
    elif "FROM branches" in query and "ifsc," in query:
        mock_cursor.fetchall.return_value = [{
            "ifsc": "BKID0008066", 
            "branch_name": "EAST TAMBARAM", 
            "city": "CHENNAI",
            "imps": True,
            "neft": True
        }]
    elif "FROM branches b" in query and "LEFT JOIN banks" in query:
        mock_cursor.fetchone.return_value = {
            "ifsc": "BKID0008066", 
            "bank_name": "BANK OF INDIA", 
            "state_name": "TAMIL NADU", 
            "district_name": "Chennai", 
            "branch_name": "EAST TAMBARAM"
        }

mock_cursor.execute.side_effect = fake_execute

print("=========================================")
print("        TESTING IFSC API MOCKS           ")
print("=========================================")

print("\n--- 1. GET /banks ---")
print(api.get_banks())

print("\n--- 2. GET /states?bank_id=1 ---")
print(api.get_states(1))

print("\n--- 3. GET /districts?bank_id=1&state_id=1 ---")
print(api.get_districts(1, 1))

print("\n--- 4. GET /branches?bank_id=1&state_id=1&district_id=1 ---")
print(api.get_branches(1, 1, 1))

print("\n--- 5. GET /ifsc?branch_id=BKID0008066 ---")
print(api.get_ifsc("BKID0008066"))
