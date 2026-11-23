import os
from typing import Optional

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ENV_PATH = os.path.join(BASE_DIR, ".env")

_ENV_LOADED = False


def _parse_dotenv_fallback(env_path: str, override: bool = False) -> None:
    """Pure-Python `.env` loader fallback when `python-dotenv` is not installed."""
    if not os.path.isfile(env_path):
        return
    with open(env_path, "r", encoding="utf-8") as fh:
        for raw_line in fh:
            line = raw_line.strip()
            if not line or line.startswith("#"):
                continue
            if line.startswith("export "):
                line = line[len("export "):].strip()
            if "=" not in line:
                continue
            key, val = line.split("=", 1)
            key = key.strip()
            val = val.strip()
            if not key:
                continue
            if len(val) >= 2 and val[0] == val[-1] and val[0] in ("'", '"'):
                val = val[1:-1]
            if override or key not in os.environ:
                os.environ[key] = val


def load_env_file(env_path: Optional[str] = None, override: bool = False) -> bool:
    """
    Loads environment variables from `.env` at the project root.
    Uses `python-dotenv` if installed, otherwise falls back to the built-in parser.
    """
    global _ENV_LOADED
    target_path = env_path or ENV_PATH
    if _ENV_LOADED and not override and env_path is None:
        return os.path.isfile(target_path)

    if not os.path.isfile(target_path):
        return False

    try:
        from dotenv import load_dotenv  # type: ignore

        load_dotenv(dotenv_path=target_path, override=override)
    except ImportError:
        _parse_dotenv_fallback(target_path, override=override)

    if env_path is None:
        _ENV_LOADED = True
    return True


def get_env(key: str, default: str = "") -> str:
    """Ensures `.env` is loaded and returns the trimmed environment value."""
    load_env_file()
    val = os.environ.get(key)
    if val is None:
        return default
    return val.strip()
