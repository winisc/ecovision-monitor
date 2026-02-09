from utils import openYaml
import google.generativeai as genai

config = openYaml("config.yaml")
api_key = config.get("gemini_api_key")

if not api_key:
    print("API Key not found in config.yaml")
else:
    genai.configure(api_key=api_key)
    print("Listing available models...")
    try:
        for m in genai.list_models():
            if 'generateContent' in m.supported_generation_methods:
                print(m.name)
    except Exception as e:
        print(f"Error listing models: {e}")
