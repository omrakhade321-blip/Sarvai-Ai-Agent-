import requests
import json
import sys

sys.stdout.reconfigure(encoding='utf-8')

BASE_URL = "http://localhost:8000"

def test_endpoints():
    print("=== 1. Testing Meaningless / Gibberish Prompt Rejection ===")
    gibberish_prompts = ["asdfghjk", ".......", "11111111", "qwertyuiop"]
    for prompt in gibberish_prompts:
        resp = requests.post(f"{BASE_URL}/api/v1/chat/message", json={
            "message": prompt,
            "language": "en"
        })
        assert resp.status_code == 200, f"Failed with {resp.status_code}"
        data = resp.json()
        print(f"Prompt: '{prompt}' -> Response snippet:")
        print(data["content"][:120].strip() + "...\n")
        assert "Please enter a meaningful question or request" in data["content"], "Did not reject gibberish!"

    print("=== 2. Testing Specific Meaningful Queries & Action Cards ===")
    test_queries = [
        "i want to buy a laptop",
        "how to calculate profit margin?",
        "how to control yellow rust on wheat?"
    ]
    for q in test_queries:
        resp = requests.post(f"{BASE_URL}/api/v1/chat/message", json={
            "message": q,
            "language": "en"
        })
        assert resp.status_code == 200
        data = resp.json()
        print(f"Query: '{q}'")
        print(f"Response: {data['content'][:150].strip()}...")
        print(f"Action card attached: {bool(data.get('action_card'))}")
        if data.get('action_card'):
            print(f"  -> Title: {data['action_card'].get('title')}")
            print(f"  -> Button: {data['action_card'].get('button_text')}")
        print()

    print("=== 3. Testing Automation APIs ===")
    tasks_resp = requests.get(f"{BASE_URL}/api/v1/automation/tasks")
    assert tasks_resp.status_code == 200
    tasks_data = tasks_resp.json()
    print(f"Total automated tasks: {tasks_data['count']}")
    for t in tasks_data['tasks'][:3]:
        print(f"  - [{t['id']}] {t['title']} ({t['schedule']}) - Status: {t['status']}")
    
    # Trigger an execution
    exec_resp = requests.post(f"{BASE_URL}/api/v1/automation/tasks/auto_mandi_monitor/execute")
    assert exec_resp.status_code == 200
    exec_data = exec_resp.json()
    print("\nTriggered execution result:")
    print(f"  Status: {exec_data['result']['execution_status']}")
    print(f"  Summary: {exec_data['result']['summary']}")

    # Get logs
    logs_resp = requests.get(f"{BASE_URL}/api/v1/automation/logs")
    assert logs_resp.status_code == 200
    logs_data = logs_resp.json()
    print(f"Total automation audit logs: {len(logs_data['logs'])}")

    print("=== 4. Testing Chat History Deduplication ===")
    conv_resp = requests.get(f"{BASE_URL}/api/v1/chat/conversations")
    assert conv_resp.status_code == 200
    conv_list = conv_resp.json()
    titles = [c['title'] for c in conv_list]
    print(f"Total conversation items returned: {len(titles)}")
    print(f"Unique titles count: {len(set(titles))}")
    assert len(titles) == len(set(titles)), "Duplicate conversation titles found in history!"
    print("History titles:", titles[:5])

    print("\nALL TESTS PASSED SUCCESSFULLY!")

if __name__ == "__main__":
    test_endpoints()
