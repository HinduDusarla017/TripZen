import json
import hashlib
from pathlib import Path

CACHE_DIR = Path(__file__).parent / "cache_data"
CACHE_DIR.mkdir(exist_ok=True)


def get_cache_path(user_data):
    content = json.dumps(user_data, sort_keys=True)
    key = hashlib.sha256(content.encode()).hexdigest()

    return CACHE_DIR / f"{key}.json"


def save_cache(user_data, result):
    path = get_cache_path(user_data)

    path.write_text(
        json.dumps(result, indent=4),
        encoding="utf-8"
    )


def load_cache(user_data):
    path = get_cache_path(user_data)

    if path.exists():
        return json.loads(
            path.read_text(encoding="utf-8")
        )

    return None
