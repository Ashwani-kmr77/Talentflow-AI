import json
from app.core.gemini import generate_text
from app.services.rag import retrieve, retrieve_from_company_documents

def learning_path(target_role: str, skills: list[str], level: str) -> dict:
    prompt = f"""Create a practical 4-week learning plan for someone targeting {target_role}. Current skills: {skills}. Level: {level}. Return ONLY JSON: {{"summary":"...","skillGaps":["..."],"weeks":[{{"week":1,"focus":"...","tasks":["..."],"deliverable":"..."}}],"successMetrics":["..."]}}. Provide exactly four weeks. Use achievable portfolio-oriented tasks."""
    raw = generate_text(prompt).strip().removeprefix('```json').removesuffix('```').strip()
    return json.loads(raw)

def make_quiz(topic: str, difficulty: str) -> dict:
    prompt = f"""Create a 5-question multiple-choice learning quiz about {topic}, difficulty {difficulty}. Return ONLY JSON in this shape: {{"title":"...","questions":[{{"question":"...","options":["A...","B...","C...","D..."],"correctIndex":0,"explanation":"..."}}]}}. Exactly 5 questions. correctIndex is 0 to 3."""
    raw = generate_text(prompt).strip().removeprefix('```json').removesuffix('```').strip()
    return json.loads(raw)

def policy_answer(message: str, company_policies: list[dict] | None = None) -> dict:
    # If this tenant has uploaded policies, retrieval uses only those documents.
    # Otherwise, use the generic demo policy pack shipped with the application.
    sources = retrieve_from_company_documents(message, company_policies or []) if company_policies else retrieve(message)
    context = '\n\n'.join(f"Source: {s['source']}\n{s['text']}" for s in sources)
    if not context:
        context = 'No relevant company policy document was retrieved.'
    prompt = f"""You are TalentFlow's HR policy assistant. Answer using ONLY the supplied policy context. If the context does not answer the question, say that you cannot confirm it from the documents and direct the employee to HR. Do not invent policy terms, legal conclusions, or entitlements. Be concise and respectful.
POLICY CONTEXT:\n{context}\n\nEMPLOYEE QUESTION: {message}"""
    return {'answer': generate_text(prompt), 'sources': [{'file': s['source'], 'chunk': s['chunk']} for s in sources], 'grounded': bool(sources)}

def interview_assist(role: str, candidate_name: str, skills: list[str], stage: str) -> dict:
    prompt = f"""Prepare an interview planning brief for an HR interviewer. Role: {role}. Candidate: {candidate_name}. Job-related skills on resume: {skills}. Stage: {stage}. Return ONLY JSON: {{"agenda":["..."],"questions":[{{"question":"...","whatToListenFor":"..."}}],"evaluationAreas":["..."],"fairnessReminder":"..."}}. Create 5 questions, assess only role-related evidence, avoid personal/protected-attribute questions, and do not infer suitability from demographics."""
    raw = generate_text(prompt).strip().removeprefix('```json').removesuffix('```').strip()
    return json.loads(raw)
