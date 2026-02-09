import cv2
import json
import PIL.Image
import google.generativeai as genai
import os
from datetime import datetime
from utils import log

def load_model(api_key, model_name):
    """Configura e carrega o modelo Gemini."""
    log(f"Configurando Gemini com modelo: {model_name}")
    genai.configure(api_key=api_key)
    return genai.GenerativeModel(model_name)

def detect_objects(model, image_path):
    """Envia a imagem para o Gemini e solicita detecções em JSON."""
    log(f"Enviando imagem para análise do Gemini: {image_path}")
    
    try:
        img = PIL.Image.open(image_path)
        
        prompt = """
        ATENÇÃO: VOCÊ ESTÁ ANALISANDO UMA IMAGEM DE MONITORAMENTO AMBIENTAL DE UM RIO.
        
        CONTEXTO DA IMAGEM:
        - A imagem possui uma MÁSCARA PRETA aplicada.
        - TUDO que está em PRETO deve ser COMPLETAMENTE IGNORADO. Não existe nada lá.
        - Foque APENAS na parte visível do rio (água e leito).
        
        SEU OBJETIVO:
        - Detectar APENAS resíduos sólidos artificiais FLUTUANDO ou NAS BORDAS do rio.
        - Exemplos válidos: Garrafas plásticas (PET), sacolas plásticas, pneus, isopor, latas, caixas tetrapack.
        
        O QUE IGNORAR (NÃO DETECTAR):
        1. Áreas pretas da máscara (CRÍTICO).
        2. Reflexos na água (luz do sol, reflexo de prédios/árvores).
        3. Espuma branca natural da correnteza ou turbulência da água.
        4. Pedras, rochas, concreto, paredes do canal.
        5. Folhas, galhos, madeira ou qualquer matéria orgânica vegetal.
        6. Sombras escuras na água.
        
        CRITÉRIOS DE DETECÇÃO:
        - Seja CONSERVADOR. É preferível perder uma detecção duvidosa do que gerar um falso positivo.
        - Só marque se o objeto for INEQUIVOCAMENTE lixo humano.
        - Se parecer uma pedra ou reflexo, IGNORE.
        
        FORMATO DE RESPOSTA (JSON):
        [
            {
                "object": "nome_do_objeto_sem_acentos",
                "confidence": 0.95,  // Use float entre 0.0 e 1.0. Seja honesto com a dúvida.
                "box_2d": [ymin, xmin, ymax, xmax] // Coordenadas 0-1000 da imagem inteira.
            }
        ]
        
        IMPORTANTE SOBRE BOX_2D:
        - As caixas devem ser JUSTAS (tight) ao objeto. Não pegue meio metro de água em volta.
        - ymin, ymax: 0=topo, 1000=base.
        - xmin, xmax: 0=esquerda, 1000=direita.
        """
        
        response = model.generate_content([prompt, img])
        
        # Extração simples de JSON da resposta markdown
        text = response.text
        start = text.find('[')
        end = text.rfind(']') + 1
        
        if start != -1 and end != -1:
            return json.loads(text[start:end])
        
        log(f"Não foi possível encontrar JSON na resposta: {text}")
        return []
        
    except Exception as e:
        log(f"Erro na análise do Gemini: {e}")
        return []

def process_results(raw_detections, image_path):
    """Processa o JSON do Gemini e converte coordenadas."""
    deteccoes = []
    
    # Obtém dimensões reais da imagem para converter bbox
    img = cv2.imread(image_path)
    if img is None:
        return []
    height, width = img.shape[:2]
    
    for det in raw_detections:
        nome_classe = det.get('object', '').lower()
        # Remove acentos para evitar erro no cv2
        import unicodedata
        nome_classe = unicodedata.normalize('NFKD', nome_classe).encode('ASCII', 'ignore').decode('ASCII')
        
        confianca = det.get('confidence', 0)
        
        # FILTRO DE CONFIANÇA: Ignora detecções com baixa certeza
        if confianca < 0.6:
            log(f"Ignorando {nome_classe} com baixa confiança: {confianca}")
            continue
        
        # Tenta obter box_2d (novo formato) ou bbox (legado, caso modelo alucine)
        bbox = det.get('box_2d') or det.get('bbox')
        
        if isinstance(bbox, list) and len(bbox) == 4:
            ymin, xmin, ymax, xmax = bbox
        elif isinstance(bbox, dict):
            ymin = bbox.get('ymin', 0)
            xmin = bbox.get('xmin', 0)
            ymax = bbox.get('ymax', 0)
            xmax = bbox.get('xmax', 0)
        else:
            continue
        
        log(f"DEBUG RAW BBOX ({nome_classe}): {bbox} | Img shape: {width}x{height}")
        
        # Converte escala 0-1000 para pixels e normaliza
        _x1 = int((xmin / 1000) * width)
        _y1 = int((ymin / 1000) * height)
        _x2 = int((xmax / 1000) * width)
        _y2 = int((ymax / 1000) * height)
        
        x1, y1 = min(_x1, _x2), min(_y1, _y2)
        x2, y2 = max(_x1, _x2), max(_y1, _y2)
        
        deteccoes.append({
            "objeto": nome_classe,
            "confianca": round(confianca, 2),
            "bbox": [x1, y1, x2, y2]
        })
            
    if deteccoes:
        log(f"Gemini detectou: {len(deteccoes)} objetos relevantes.")
    
    return deteccoes

def create_detection_event(detections, image_path, original_image_path=None, annotated_image_path=None):
    """Cria o objeto de evento de detecção para envio."""
    timestamp_atual = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    
    event_data = {
        "timestamp": timestamp_atual,
        "imagem_mask": image_path,
        "imagem_original": original_image_path,
        "imagem_anotada": annotated_image_path,
        "itens_detectados": detections
    }

    log(f"Evento de detecção criado com {len(detections)} itens.")
    return event_data

def save_annotated_image(image_path, detections, output_path):
    """Salva a imagem com anotações de alta visibilidade."""
    try:
        img = cv2.imread(image_path)
        if img is None: return

        for det in detections:
            x1, y1, x2, y2 = map(int, det['bbox'])
            
            # Desenha retângulo com anti-aliasing para traço mais fino
            cv2.rectangle(img, (x1, y1), (x2, y2), (0, 255, 0), 1, lineType=cv2.LINE_AA)
            
            label = f"{det['objeto']} ({det['confianca']})"
            cv2.putText(img, label, (x1, y1 - 10), cv2.FONT_HERSHEY_SIMPLEX, 0.4, (0, 255, 0), 1, cv2.LINE_AA)

        cv2.imwrite(output_path, img)
        log(f"Evidência salva: {output_path}")
    except Exception as e:
        log(f"Erro ao anotar: {e}")