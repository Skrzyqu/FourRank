import hashlib

def hash_pin(pin: str) -> str:
    pin = hashlib.sha256(pin.encode()).hexdigest()
    return pin