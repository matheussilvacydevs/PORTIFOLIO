"""Cria as duas tabelas de ruído que dão textura ao gás do disco.

O ruído nasce no espaço de frequências: fios compridos no sentido do giro e finos no sentido do raio.
"""
import numpy as np

LINHAS, COLUNAS = 768, 4096


def tabela(semente):
    sorte = np.random.default_rng(semente).standard_normal((LINHAS, COLUNAS))
    no_raio = np.fft.fftfreq(LINHAS)[:, None] * LINHAS
    no_giro = np.fft.rfftfreq(COLUNAS)[None] * COLUNAS
    escala = np.sqrt((no_raio / 9) ** 2 + (no_giro / 2.2) ** 2) + 1
    t = np.fft.irfft2(np.fft.rfft2(sorte) * escala**-1.55, s=(LINHAS, COLUNAS))
    t -= t.mean()
    return (t / t.std()).astype("<f4")


for i, semente in enumerate((3, 11)):
    tabela(semente).tofile(f"ruido{i}.bin")
