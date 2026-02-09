import yaml
import requests
import json
from datetime import datetime

def openYaml(path):
    with open(path, "r") as f:
        return yaml.safe_load(f)

def log(msg):
    timestamp = datetime.now().strftime("%H:%M:%S")
    print(f"[{timestamp}] {msg}")

def send_webhook(data, url_webhook):
    try:
        if not url_webhook:
            log("URL do Webhook não encontrada nas configurações.")
            return

        # Se data for uma lista (todos os logs), envia apenas o último evento
        payload = data
        if isinstance(data, list) and len(data) > 0:
            payload = data[-1]
            
        headers = {'Content-Type': 'application/json'}
        response = requests.post(url_webhook, json=payload, headers=headers, timeout=10)
        
        if response.status_code >= 200 and response.status_code < 300:
             log(f"Webhook enviado com sucesso! Status: {response.status_code}")
        else:
             log(f"Falha no Webhook: {response.status_code} - {response.text}")

    except Exception as e:
        log(f"Erro ao enviar webhook: {e}")    
