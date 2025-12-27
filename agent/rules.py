import time
from agent.memory import failed_logins, api_hits, user_locations

WINDOW = 60

def apply_rules(log):
    signals = []
    now = time.time()

    if log["event"] == "LOGIN_FAILED":
        failed_logins[log["ip"]].append(now)
        failed_logins[log["ip"]] = [t for t in failed_logins[log["ip"]] if now - t < WINDOW]
        signals.append("FAILED_LOGIN")

        if len(failed_logins[log["ip"]]) >= 5:
            signals.append("BRUTE_FORCE")

    if log["event"] == "API_REQUEST":
        api_hits[log["ip"]].append(now)
        api_hits[log["ip"]] = [t for t in api_hits[log["ip"]] if now - t < WINDOW]

        if len(api_hits[log["ip"]]) > 20:
            signals.append("API_ABUSE")

    if log["user"] and log["country"]:
        if log["country"] not in user_locations[log["user"]]:
            if len(user_locations[log["user"]]) > 0:
                signals.append("IMPOSSIBLE_TRAVEL")
        user_locations[log["user"]].add(log["country"])

    # SQL Injection Detection
    sqli_patterns = ["' or 1=1", "union select", "drop table", "--", "exec("]
    payload_str = str(log.get("payload", "")).lower() + str(log.get("query_params", "")).lower()
    if any(p in payload_str for p in sqli_patterns):
        signals.append("SQL_INJECTION")

    return signals

