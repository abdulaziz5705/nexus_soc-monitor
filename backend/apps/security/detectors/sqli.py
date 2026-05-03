import re
from dataclasses import dataclass


@dataclass
class DetectionResult:
    detected: bool
    attack_type: str
    confidence: float
    evidence: str
    severity: str = "critical"
    block_recommended: bool = False


SQLI_PATTERNS = [
    (r"(?i)(\bunion\b.{0,20}\bselect\b)", 0.97),
    (r"(?i)(drop\s+table|truncate\s+table|delete\s+from)", 0.99),
    (r"(?i)(insert\s+into|update\s+\w+\s+set)", 0.85),
    (r"(?i)(--\s*$|;\s*--|#\s*$)", 0.80),
    (r"(?i)('\s*or\s*'1'\s*=\s*'1|'\s*or\s*1\s*=\s*1)", 0.95),
    (r"(?i)(information_schema|sys\.tables|sysobjects)", 0.90),
    (r"(?i)(exec\s*\(|execute\s*\(|xp_cmdshell)", 0.99),
    (r"(?i)(benchmark\s*\(|sleep\s*\(\d+\))", 0.90),
    (r"(?i)(load_file\s*\(|into\s+outfile)", 0.95),
    (r"(?i)(\bor\b\s+\d+\s*=\s*\d+|\band\b\s+\d+\s*=\s*\d+)", 0.75),
]


def detect(payload: str) -> DetectionResult:
    for pattern, confidence in SQLI_PATTERNS:
        match = re.search(pattern, payload)
        if match:
            return DetectionResult(
                detected=True,
                attack_type="sql_injection",
                confidence=confidence,
                evidence=match.group()[:120],
                severity="critical",
                block_recommended=confidence >= 0.90,
            )
    return DetectionResult(detected=False, attack_type="", confidence=0.0, evidence="")
