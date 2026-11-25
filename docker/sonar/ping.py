import os
import signal
import time
from threading import Event

import requests

TARGET_URL = os.getenv("SONAR_TARGET_URL", "http://app:80")
LOCAL_URL = os.getenv("SONAR_LOCAL_URL", "http://localhost:8080")
CHECK_INTERVAL = float(os.getenv("SONAR_CHECK_INTERVAL", "5"))
REQUEST_TIMEOUT = float(os.getenv("SONAR_REQUEST_TIMEOUT", "3"))

stop_event = Event()


def handle_interrupt(signal_number, stack_frame):
    """Stop the readiness check when the container is terminated."""
    stop_event.set()


def is_ok(url: str) -> bool:
    """
    Returns True if the provided URL responds with a 2XX
    when fetched via an HTTP GET request.
    """
    try:
        response = requests.get(
            url,
            timeout=REQUEST_TIMEOUT,
            allow_redirects=True,
        )
        return 200 <= response.status_code < 300
    except requests.RequestException:
        return False


def scan():
    """
    Wait until the application responds successfully,
    then notify the user that the local environment is ready.
    """
    print("")
    print("⚓️ Ahoy!")
    print("")
    print(
        "Your application is starting and will be available at "
        f"{LOCAL_URL} when it's ready."
    )
    print("")

    signal.signal(signal.SIGTERM, handle_interrupt)
    signal.signal(signal.SIGINT, handle_interrupt)

    while not stop_event.is_set():
        if is_ok(TARGET_URL):
            print("")
            print("✨ Your local environment is ready:")
            print("")
            print(f"     {LOCAL_URL}")
            print("")
            print("⛵️ Smooth sailing!")
            print("")
            return

        # Wait without busy-spinning, but remain interruptible.
        stop_event.wait(CHECK_INTERVAL)


if __name__ == "__main__":
    scan()
