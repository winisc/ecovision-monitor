import os
import datetime
import time
from scraping import capturar_fluxo, iniciar_driver
from mask import aplicar_mascara_rio
from utils import openYaml, log, send_webhook

from pollution_detection import load_model, detect_objects, process_results, create_detection_event, save_annotated_image

config = openYaml("config.yaml")

url = config.get("url_pagina", "")
output_dir = config.get("output_dir", "../captures")
mask_dir = config.get("mask_dir", "../masks")
record_dir = config.get("record_dir", "../record_ia")
time_sleep = config.get("time_sleep", 60)
points = config.get("points", [])
url_webhook = config.get("url_webhook", "")

# Configurações de detecção
gemini_model_name = config.get("gemini_model", "gemini-1.5-flash")
gemini_api_key = config.get("gemini_api_key", "")
log_file = config.get("log_file", "deteccoes_rio.json")

# Garante que o diretório de saída existe
if not os.path.exists(output_dir):
    os.makedirs(output_dir)
    log(f"Diretório de saída criado: {output_dir}")
if not os.path.exists(mask_dir):
    os.makedirs(mask_dir)
    log(f"Diretório de máscaras criado: {mask_dir}")
if not os.path.exists(record_dir):
    os.makedirs(record_dir)
    log(f"Diretório de registros criado: {record_dir}")

if __name__ == "__main__":
    if not gemini_api_key or "YOUR_API_KEY" in gemini_api_key:
        log("ATENÇÃO: gemini_api_key não configurada em config.yaml!")

    log(f"Iniciando captura a cada {time_sleep} segundos...")
    log(f"Diretório de saída: {output_dir}")
    log(f"Diretório de máscaras: {mask_dir}")
    
    # Carrega modelo uma única vez
    model = load_model(gemini_api_key, gemini_model_name)

    driver = None

    try:
        while True:
            # Se o driver não estiver rodando (primeira vez ou após erro), inicializa
            if driver is None:
                log("Iniciando navegador...")
                try:
                    driver = iniciar_driver(url)
                    log("Navegador iniciado!")
                    # Primeira espera pro video carregar bem
                    time.sleep(5) 
                except Exception as e:
                    log(f"Falha ao iniciar navegador: {e}")
                    time.sleep(10) # Espera antes de tentar de novo
                    continue

            try:
                # Gera nome do arquivo com timestamp
                now = datetime.datetime.now()
                filename = now.strftime("%Y-%m-%d_%H-%M-%S.png")
                file_path_capture = os.path.join(output_dir, filename)
                file_path_mask = os.path.join(mask_dir, f'mask_{filename}')

                log(f"Iniciando captura para {filename}...")
                capturar_fluxo(driver, file_path_capture)
                aplicar_mascara_rio(file_path_capture, file_path_mask, points)
                
                # Executa detecção na imagem mascarada
                raw_results = detect_objects(model, file_path_mask)
                deteccoes = process_results(raw_results, file_path_mask)
                
                if deteccoes:
                    annotated_filename = f"annotated_{filename}"
                    annotated_path = os.path.join(record_dir, annotated_filename)
                    data_now = create_detection_event(deteccoes, file_path_mask, file_path_capture, annotated_path)
                    save_annotated_image(file_path_capture, deteccoes, annotated_path)
                    send_webhook(data_now, url_webhook)            
                else:
                    log("Rio limpo neste frame.")
                
            except Exception as e:
                log(f"Erro: {e}")
                log("Reiniciando driver na próxima iteração...")
                try:
                    driver.quit()
                except:
                    pass
                driver = None # Força reinicialização
            
            # Aguarda tempo configurado
            log(f"Aguardando {time_sleep} segundos...")
            log(f"-")
            time.sleep(time_sleep)

    except KeyboardInterrupt:
        log(">> Execução interrompida pelo usuário <<\n")
    finally:
        if driver:
            log("Fechando navegador...")
            driver.quit()