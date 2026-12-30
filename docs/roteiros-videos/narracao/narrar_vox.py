"""Gera a narração em português com a voz 5b: VoxCPM2 (openbmb/VoxCPM2, Apache 2.0), voz inventada pelo próprio modelo.

Uso: <python com voxcpm, soundfile e num2words> narrar_vox.py <número> [cenas a refazer] [--semente N] [--texto]
VOZ_REF indica o trecho gravado que mantém sempre a mesma voz (padrão: material/voz/ref5b.flac).
Usa GPU se houver. Sem GPU, converte para float32, que nesta família de processadores é duas vezes mais rápido.
"""
import json, os, re, subprocess, sys, time
from pathlib import Path
from narrar import PAUSA, PAUSA_CENA, PAUSA_PERGUNTA, RAIZ, cenas, falado

REF = Path(os.environ.get("VOZ_REF", RAIZ / "material/voz/ref5b.flac"))
TEXTO_REF = "Sua planilha chegou bagunçada? Calma, isso acontece com todo mundo. Tem gente que escreveu a idade por extenso, tem erro de digitação, e as respostas vieram em palavras, como concordo e discordo."


def extenso(frase: str) -> str:
    from num2words import num2words

    def troca(m):
        s = num2words(int(m[0]), lang="pt_BR")
        fem = re.match(r"\s+(das|respostas|pessoas|perguntas|colunas|linhas|empresas)\b", frase[m.end():])
        return re.sub(r"entos\b", "entas", s).replace("quinhentos", "quinhentas") if fem and int(m[0]) >= 200 else s
    return re.sub(r"\d+", troca, frase)


def carrega():
    import gc, torch
    from voxcpm import VoxCPM
    m = VoxCPM.from_pretrained("openbmb/VoxCPM2", load_denoiser=False, optimize=False)
    t = m.tts_model
    if t.device == "cpu":
        torch.set_num_threads(os.cpu_count())
        for mod in t.modules():
            for n, p in list(mod._parameters.items()):
                if p is not None and p.dtype == torch.bfloat16:
                    mod._parameters[n] = torch.nn.Parameter(p.data.float(), requires_grad=False)
            for n, b in list(mod._buffers.items()):
                if b is not None and b.dtype == torch.bfloat16:
                    mod._buffers[n] = b.float()
        t.config.dtype = "float32"
        for lm in (t.base_lm, t.residual_lm):
            lm.setup_cache(1, 2048, "cpu", torch.float32)
        gc.collect()
    # A referência é sempre a mesma: basta codificar uma vez.
    original, guardado = t._encode_wav, {}
    def encode(*a, **k):
        chave = repr(a) + repr(k)
        if chave not in guardado:
            guardado[chave] = original(*a, **k)
        return guardado[chave].clone()
    t._encode_wav = encode
    return m


def apara(w, taxa):
    import numpy as np
    k = np.flatnonzero(np.abs(w) > 0.01)
    w = w[max(0, k[0] - int(0.05 * taxa)): k[-1] + int(0.12 * taxa)].copy()
    n = int(0.02 * taxa)
    w[:n] *= np.linspace(0, 1, n)
    w[-n:] *= np.linspace(1, 0, n)
    w[w == 0] = 1e-7  # zero exato só nas pausas: é o que tempos.py procura
    return w


def main() -> None:
    args = sys.argv[1:]
    semente = int(args.pop(args.index("--semente") + 1)) if "--semente" in args else 7
    nome, falas = cenas(args[0])
    if "--texto" in args:
        print("\n".join(f"[{i:02d}] {extenso(falado(f))}" for i, f in enumerate(falas, 1)))
        return
    import numpy as np, soundfile as sf, torch
    saida = RAIZ / "audio" / nome
    saida.mkdir(parents=True, exist_ok=True)
    comeco = time.time()
    m = carrega()
    taxa = m.tts_model.sample_rate
    print("modelo pronto em", round(time.time() - comeco), "s", flush=True)
    refazer = {int(a) for a in args[1:] if a.isdigit()}
    duracoes = []
    for i, fala in enumerate(falas, 1):
        arquivo = saida / f"{i:02d}.wav"
        if not refazer or i in refazer:
            partes, t0 = [], time.time()
            for frase in re.split(r"(?<=[.?!])\s+", falado(fala)):
                torch.manual_seed(semente)
                som = m.generate(text=extenso(frase), prompt_wav_path=str(REF), prompt_text=TEXTO_REF, reference_wav_path=str(REF), cfg_value=2.0, inference_timesteps=10)
                som = apara(np.asarray(som, dtype="float32").ravel(), taxa)
                partes += [som, np.zeros(int(taxa * (PAUSA_PERGUNTA if frase.endswith("?") else PAUSA)), dtype="float32")]
            cena = np.concatenate(partes)
            sf.write(arquivo, cena, taxa, subtype="FLOAT")
            print(nome, i, round(len(cena) / taxa, 1), "s de áudio em", round(time.time() - t0), "s", flush=True)
        duracoes.append(round(sf.info(arquivo).duration, 2))
    (saida / "duracoes.json").write_text(json.dumps(duracoes))
    print("pronto", nome, round(sum(duracoes) / 60, 1), "min de áudio em", round((time.time() - comeco) / 60, 1), "min", flush=True)


if __name__ == "__main__":
    main()
