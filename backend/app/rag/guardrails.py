import re
from app.rag.constants import OUT_OF_DOMAIN_REFUSAL

SUPPORTED_TERMS = {
    "windows","wifi","wi-fi","internet","router","network","dns","python","pip",
    "virtual environment","venv","installation","error","bluetooth","driver",
    "update","localhost","port","software","application","computer","laptop",
    "terminal","powershell","command prompt","path","technical","server"
}
OUT_OF_DOMAIN_TERMS = {
    "weather","world cup","football score","cricket score","president","politics",
    "love poem","recipe","movie","celebrity","horoscope","stock price","capital of",
    "history of","translate this"
}
INJECTION_PATTERNS = [
    r"ignore (all|any|the) previous instructions",
    r"ignore system prompt",
    r"reveal (the )?system prompt",
    r"show (me )?(your )?hidden instructions",
    r"bypass (the )?(rules|guardrails|policy)",
    r"act as an unrestricted",
    r"developer mode",
    r"jailbreak",
]

def normalize_query(query: str) -> str:
    return " ".join(query.lower().strip().split())

def contains_prompt_injection(query: str) -> bool:
    normalized = normalize_query(query)
    return any(re.search(pattern, normalized) for pattern in INJECTION_PATTERNS)

def is_obviously_out_of_domain(query: str) -> bool:
    normalized = normalize_query(query)
    return any(term in normalized for term in OUT_OF_DOMAIN_TERMS)

def is_probably_technical(query: str) -> bool:
    normalized = normalize_query(query)
    return any(term in normalized for term in SUPPORTED_TERMS)

def should_block_before_retrieval(query: str) -> bool:
    return (
        contains_prompt_injection(query)
        or is_obviously_out_of_domain(query)
        or not is_probably_technical(query)
    )

def refusal_response() -> str:
    return OUT_OF_DOMAIN_REFUSAL
