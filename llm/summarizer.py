import os

def summarize_safe(alert):
    try:
        import google.generativeai as genai
        genai.configure(api_key=os.getenv("GEMINI_API_KEY"))

        model = genai.GenerativeModel("gemini-1.5-flash")
        prompt = f"""
        Explain this security incident:
        Signals: {alert['signals']}
        Risk Score: {alert['risk_score']}
        Severity: {alert['severity']}
        """

        response = model.generate_content(prompt)
        return response.text

    except Exception:
        return "Suspicious behavior detected based on security rules and anomaly analysis."
