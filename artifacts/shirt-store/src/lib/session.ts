export function getSessionId(): string {
  let sessionId = localStorage.getItem("void_session_id");
  if (!sessionId) {
    sessionId = crypto.randomUUID();
    localStorage.setItem("void_session_id", sessionId);
  }
  return sessionId;
}
