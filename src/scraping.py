from utils import log
from selenium import webdriver
from selenium.webdriver.chrome.options import Options
from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC
from time import sleep

def iniciar_driver(url_portal):
    chrome_options = Options()
    chrome_options.add_argument("--headless") # Roda sem abrir janela
    chrome_options.add_argument("--no-sandbox")
    
    # Suprimir logs
    chrome_options.add_argument("--log-level=3")
    chrome_options.add_experimental_option("excludeSwitches", ["enable-logging"])
    
    driver = webdriver.Chrome(options=chrome_options)
    driver.get(url_portal)
    return driver

def capturar_fluxo(driver, output_path="area_da_agua.png"):
    try:
        # Espera até que o elemento <video> apareça na página
        wait = WebDriverWait(driver, 20)
        video_element = wait.until(EC.presence_of_element_located((By.TAG_NAME, "video")))
        
        # Espera uns segundos extras para garantir que o stream começou
        # Em capturas subsequentes, o video ja deve estar la
        sleep(5) 
        
        # Salva o frame
        video_element.screenshot(output_path)
        log(f"Frame salvo em: {output_path}")
        
    except Exception as e:
        log(f"Erro ao capturar: {e}")
        raise e # Relança erro para o main decidir reiniciar o driver