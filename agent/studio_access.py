"""Temporary guest preview policy; identity and ownership remain mandatory."""
import os


def login_required():
    return os.environ.get("PLOTLOOM_REQUIRE_LOGIN", "false").strip().lower() in {"1", "true", "yes", "on"}
