from app.api.deps import get_current_user
from fastapi import APIRouter,Depends,HTTPException
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.schemas.chat import ChatRequest,ChatResponse
from app.services.chat_service import process_chat
from app.services.ollama_chat import OllamaChatError
from app.services.ollama_embeddings import OllamaEmbeddingError
from app.services.streaming_chat_service import stream_chat
router=APIRouter(prefix='/chat',tags=['AI Chat'])
@router.post('',response_model=ChatResponse)
def chat(payload:ChatRequest,db:Session=Depends(get_db)):
    try:return process_chat(db,payload.message,payload.conversation_id)
    except ValueError as exc:raise HTTPException(404,str(exc)) from exc
    except (OllamaChatError,OllamaEmbeddingError) as exc:raise HTTPException(503,str(exc)) from exc
    except Exception as exc:
        db.rollback(); raise HTTPException(500,'The chat request could not be completed.') from exc
@router.post('/stream')
def stream_chat_endpoint(payload:ChatRequest,db:Session=Depends(get_db)):
    try:
        return StreamingResponse(stream_chat(db,payload.message,payload.conversation_id),media_type='application/x-ndjson',headers={'Cache-Control':'no-cache','X-Accel-Buffering':'no'})
    except ValueError as exc: raise HTTPException(404,str(exc)) from exc
