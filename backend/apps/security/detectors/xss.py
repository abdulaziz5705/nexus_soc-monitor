import re
from .sqli import DetectionResult

XSS_PATTERNS = [
    (r"(?i)<script[\s>]", 0.98),
    (r"(?i)</script>", 0.95),
    (r"(?i)\bon\w+\s*=", 0.85),          # onerror=, onload=, onclick=
    (r"(?i)javascript\s*:", 0.90),
    (r"(?i)<iframe[\s>]", 0.88),
    (r"(?i)document\.(cookie|write|location)", 0.85),
    (r"(?i)eval\s*\(", 0.80),
    (r"(?i)<img[^>]+src\s*=\s*[\"']?javascript", 0.92),
    (r"(?i)alert\s*\(", 0.70),
    (r"(?i)String\.fromCharCode\s*\(", 0.88),
    (r"(?i)&#x[0-9a-f]+;", 0.65),        # HTML hex encoding evasion
    (r"(?i)<svg[\s>].*?on\w+", 0.90),
]


def detect(payload: str) -> DetectionResult:
    for pattern, confidence in XSS_PATTERNS:
        match = re.search(pattern, payload)
        if match:
            return DetectionResult(
                detected=True,
                attack_type="xss",
                confidence=confidence,
                evidence=match.group()[:120],
                severity="high",
                block_recommended=confidence >= 0.90,
            )
    return DetectionResult(detected=False, attack_type="", confidence=0.0, evidence="")
