import cv2
import numpy as np

from utils import log

def aplicar_mascara_rio(imagem_path, mask_path, pontos):
    img = cv2.imread(imagem_path)
    mask = np.zeros(img.shape[:2], dtype="uint8")
    
    # Converte seus pontos anotados para um formato que o OpenCV entende
    roi_pts = np.array([pontos], np.int32)
    
    # Preenche o polígono na máscara com a cor branca (255)
    cv2.fillPoly(mask, roi_pts, 255)
    
    # Recorta a imagem: mantém o original onde a máscara é branca, e fica preto onde é zero
    img_recortada = cv2.bitwise_and(img, img, mask=mask)
    cv2.imwrite(mask_path, img_recortada)
    log(f"Máscara salva em {mask_path}")
