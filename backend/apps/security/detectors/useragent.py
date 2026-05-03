import re
from .sqli import DetectionResult

SCANNER_SIGNATURES = [
    (r"(?i)sqlmap", 0.99),
    (r"(?i)nikto", 0.99),
    (r"(?i)nmap", 0.95),
    (r"(?i)masscan", 0.95),
    (r"(?i)dirbuster", 0.95),
    (r"(?i)gobuster", 0.95),
    (r"(?i)wfuzz", 0.95),
    (r"(?i)hydra", 0.97),
    (r"(?i)medusa", 0.95),
    (r"(?i)burpsuite|burp suite", 0.90),
    (r"(?i)metasploit", 0.99),
    (r"(?i)zgrab", 0.92),
    (r"(?i)python-requests/[0-9]", 0.50),   # Low — scripted but common
    (r"(?i)go-http-client", 0.45),
    (r"(?i)curl/[0-9]", 0.30),
    (r"(?i)libwww-perl", 0.75),
    (r"(?i)scrapy", 0.65),
    (r"(?i)nuclei", 0.95),
    (r"(?i)acunetix", 0.99),
    (r"(?i)appscan", 0.99),
]


def detect(user_agent: str) -> DetectionResult:
    if not user_agent:
        return DetectionResult(
            detected=True,
            attack_type="suspicious_ua",
            confidence=0.55,
            evidence="Empty user-agent string",
            severity="low",
            block_recommended=False,
        )

    for pattern, confidence in SCANNER_SIGNATURES:
        if re.search(pattern, user_agent):
            severity = "critical" if confidence >= 0.95 else "medium" if confidence >= 0.70 else "low"
            return DetectionResult(
                detected=True,
                attack_type="suspicious_ua",
                confidence=confidence,
                evidence=user_agent[:120],
                severity=severity,
                block_recommended=confidence >= 0.90,
            )

    return DetectionResult(detected=False, attack_type="", confidence=0.0, evidence="")
