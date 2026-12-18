from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api.routes import router
from app.core.gemini import gemini_ready
app = FastAPI(title='TalentFlow AI Service', version='1.0.0', description='Gemini-powered HR intelligence service')
app.add_middleware(CORSMiddleware, allow_origins=['http://localhost:5173'], allow_credentials=False, allow_methods=['*'], allow_headers=['*'])
app.include_router(router)
@app.get('/health')
def health():
    return {'status': 'ok', 'service': 'talentflow-ai', 'geminiConfigured': gemini_ready()}
