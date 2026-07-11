import httpx
from app.core.config import settings

class OllamaChatError(RuntimeError):
    pass

def generate_chat_response(system_prompt: str, user_prompt: str) -> str:
    try:
        response = httpx.post(
            f"{settings.ollama_base_url}/api/chat",
            json={
                "model": settings.ollama_chat_model,
                "stream": False,
                "options": {"temperature": 0.1},
                "messages": [
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": user_prompt},
                ],
            },
            timeout=180,
        )
        response.raise_for_status()
    except httpx.HTTPError as exc:
        raise OllamaChatError(
            f"Ollama could not generate a response. Confirm that "
            f"'{settings.ollama_chat_model}' is installed and Ollama is running."
        ) from exc
    content = response.json().get("message", {}).get("content")
    if not isinstance(content, str) or not content.strip():
        raise OllamaChatError("Ollama returned an empty or invalid response.")
    return content.strip()
