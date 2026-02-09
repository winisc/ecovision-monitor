import cv2
import os

# Carrega a imagem que você capturou
# Garante que o caminho da imagem seja relativo ao script
script_dir = os.path.dirname(os.path.abspath(__file__))
image_path = os.path.join(script_dir, "test.png")

img = cv2.imread(image_path)
if img is None:
    print(f"Erro: Não foi possível carregar a imagem em {image_path}")
    exit(1)

def clicar_ponto(event, x, y, flags, param):
    if event == cv2.EVENT_LBUTTONDOWN:
        print(f"Ponto selecionado: [{x}, {y}]")
        # Desenha um círculo onde você clicou para marcar
        cv2.circle(img, (x, y), 5, (0, 255, 0), -1)
        cv2.imshow("Selecione a Area do Rio", img)

cv2.imshow("Selecione a Area do Rio", img)
cv2.setMouseCallback("Selecione a Area do Rio", clicar_ponto)

print("Clique nos cantos do rio. Pressione qualquer tecla para sair.")
cv2.waitKey(0)
cv2.destroyAllWindows()