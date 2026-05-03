import re
from urllib.parse import unquote
from .sqli import DetectionResult

TRAVERSAL_PATTERNS = [
    (r"\.\./", 0.90),
    (r"\.\.\\", 0.90),
    (r"%2e%2e%2f", 0.95),               # URL-encoded ../
    (r"%2e%2e/", 0.95),
    (r"\.\.%2f", 0.95),
    (r"%252e%252e", 0.97),              # Double-encoded
    (r"(?i)/etc/passwd", 0.99),
    (r"(?i)/etc/shadow", 0.99),
    (r"(?i)/proc/self", 0.95),
    (r"(?i)win(dows)?[/\\]system32", 0.98),
    (r"(?i)\.\.[/\\]{2,}", 0.92),
]


def detect(path: str, query: str = "") -> DetectionResult:
    combined = f"{path}?{query}" if query else path
    decoded = unquote(combined.lower())

    for pattern, confidence in TRAVERSAL_PATTERNS:
        if re.search(pattern, decoded, re.IGNORECASE):
            return DetectionResult(
                detected=True,
                attack_type="path_traversal",
                confidence=confidence,
                evidence=decoded[:120],
                severity="critical",
                block_recommended=True,
            )
    return DetectionResult(detected=False, attack_type="", confidence=0.0, evidence="")
