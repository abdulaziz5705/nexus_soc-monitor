import re
from .sqli import DetectionResult

CMD_PATTERNS = [
    (r"[;&|`]\s*(ls|cat|whoami|id|uname|pwd|wget|curl|nc|bash|sh|python|perl)", 0.95),
    (r"\$\([^)]+\)", 0.85),             # $(command)
    (r"`[^`]+`", 0.80),                 # backtick execution
    (r"(?i)(\/bin\/|\/usr\/bin\/)", 0.85),
    (r"(?i)(cmd\.exe|powershell)", 0.95),
    (r"(?i)(net\s+user|net\s+localgroup)", 0.90),
    (r"(?i)(ping\s+-[cn]\s+\d+)", 0.75),
    (r"(?i)(wget|curl)\s+https?://", 0.80),
    (r">\s*\/dev\/null", 0.85),
    (r"(?i)(chmod|chown|chgrp)\s+[0-9]+", 0.80),
]


def detect(payload: str) -> DetectionResult:
    for pattern, confidence in CMD_PATTERNS:
        match = re.search(pattern, payload)
        if match:
            return DetectionResult(
                detected=True,
                attack_type="command_injection",
                confidence=confidence,
                evidence=match.group()[:120],
                severity="critical",
                block_recommended=True,
            )
    return DetectionResult(detected=False, attack_type="", confidence=0.0, evidence="")
