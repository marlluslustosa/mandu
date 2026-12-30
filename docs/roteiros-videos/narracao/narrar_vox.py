"""Gera a narração em português com a voz 5b: VoxCPM2 (openbmb/VoxCPM2, Apache 2.0), voz inventada pelo próprio modelo.

Uso: <python com voxcpm, soundfile e num2words> narrar_vox.py <número> [cenas a refazer] [--semente N] [--texto]
     narrar_vox.py 10,11,12 --entrega <pasta>   um zip por vídeo, pulando os que já estão na pasta
VOZ_REF indica o trecho gravado que mantém sempre a mesma voz (padrão: material/voz/ref5b.flac).
Aceita vários números separados por vírgula (10,11,12), com o modelo carregado uma vez só.
Usa GPU se houver. No Google Colab, use narrar_colab.ipynb.
"""
import json, os, re, shutil, sys, time
from pathlib import Path
from narrar import PAUSA, PAUSA_PERGUNTA, RAIZ, cenas, falado

REF = Path(os.environ.get("VOZ_REF", RAIZ / "material/voz/ref5b.flac"))
TEXTO_REF = "Sua planilha chegou bagunçada? Calma, isso acontece com todo mundo. Tem gente que escreveu a idade por extenso, tem erro de digitação, e as respostas vieram em palavras, como concordo e discordo."


def extenso(frase: str) -> str:
    from num2words import num2words

    def ordinal(m):
        s = num2words(int(m[1]), lang="pt_BR", to="ordinal")
        return re.sub(r"o\b", "a", s) if m[2] == "ª" else s

    def troca(m):
        s = num2words(int(m[0]), lang="pt_BR").replace(",", "")
        fem = re.match(r"\s+(das|respostas|pessoas|perguntas|colunas|linhas|empresas|mulheres|crianças|trocas)\b", frase[m.end():])
        if not fem:
            return s
        s = re.sub(r"entos\b", "entas", s).replace("quinhentos", "quinhentas")
        return re.sub(r"\bdois$", "duas", re.sub(r"\bum$", "uma", s))
    frase = re.sub(r"(\d+)([ªº])", ordinal, frase)
    return re.sub(r"\d+", troca, frase)


def carrega():
    import gc, torch
    import voxcpm.model.voxcpm2 as v2
    from voxcpm import VoxCPM

    # Cada parte vai para bfloat16 assim que nasce, em vez de só no fim: o pico de memória cabe no Colab gratuito.
    def leve(classe):
        return lambda *a, **k: classe(*a, **k).to(torch.bfloat16)
    antes = {n: getattr(v2, n) for n in ("MiniCPMModel", "VoxCPMLocEnc", "VoxCPMLocDiTV2")}
    for n, c in antes.items():
        setattr(v2, n, leve(c))
    try:
        m = VoxCPM.from_pretrained("openbmb/VoxCPM2", load_denoiser=False, optimize=False)
    finally:
        for n, c in antes.items():
            setattr(v2, n, c)
    t = m.tts_model
    gc.collect()
    # Processador e placas como a T4 não fazem contas em bfloat16: float32 é mais rápido e tem a mesma qualidade.
    if t.device == "cpu" or not torch.cuda.is_bf16_supported(including_emulation=False):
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
            lm.setup_cache(1, 2048, t.device, torch.float32)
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
    w[np.abs(w) < 2e-7] = 2e-7  # zero exato só nas pausas: é o que tempos.py procura
    return w


def narra(m, numero: str, refazer=frozenset(), semente: int = 7) -> tuple[Path, float]:
    """Narra um roteiro. Cena que já existe só é refeita se estiver em `refazer`; devolve a pasta e os segundos de áudio."""
    import numpy as np, soundfile as sf, torch
    nome, falas = cenas(numero)
    saida = RAIZ / "audio" / nome
    saida.mkdir(parents=True, exist_ok=True)
    taxa, comeco = m.tts_model.sample_rate, time.time()
    for i, fala in enumerate(falas, 1):
        arquivo = saida / f"{i:02d}.wav"
        if arquivo.exists() and i not in refazer:
            continue
        partes, t0 = [], time.time()
        for frase in re.split(r"(?<=[.?!])\s+", falado(fala)):
            torch.manual_seed(semente)
            som = m.generate(text=extenso(frase), prompt_wav_path=str(REF), prompt_text=TEXTO_REF, reference_wav_path=str(REF), cfg_value=2.0, inference_timesteps=10)
            som = apara(np.asarray(som, dtype="float32").ravel(), taxa)
            partes += [som, np.zeros(int(taxa * (PAUSA_PERGUNTA if frase.endswith("?") else PAUSA)), dtype="float32")]
        cena = np.concatenate(partes)
        provisorio = arquivo.with_suffix(".parte.wav")  # se a sessão cair no meio, não sobra cena pela metade
        sf.write(provisorio, cena, taxa, subtype="PCM_24")
        provisorio.replace(arquivo)
        print(f"{nome}: cena {i} de {len(falas)}, {len(cena) / taxa:.1f} s de áudio em {time.time() - t0:.0f} s", flush=True)
    duracoes = [round(sf.info(saida / f"{i:02d}.wav").duration, 2) for i in range(1, len(falas) + 1)]
    (saida / "duracoes.json").write_text(json.dumps(duracoes))
    print(f"PRONTO {nome}: {sum(duracoes) / 60:.1f} min de áudio em {(time.time() - comeco) / 60:.1f} min", flush=True)
    return saida, sum(duracoes)


def entrega(pasta: Path, destino: Path) -> Path:
    """Junta as cenas de um vídeo em um zip, em FLAC (sem perda e bem menor que WAV). receber.py faz o caminho de volta."""
    import soundfile as sf, zipfile
    destino.mkdir(parents=True, exist_ok=True)
    pronto, provisorio = destino / f"{pasta.name}.zip", pasta / "entrega.parte"
    with zipfile.ZipFile(provisorio, "w") as z:
        z.write(pasta / "duracoes.json", f"{pasta.name}/duracoes.json")
        for w in sorted(pasta.glob("[0-9][0-9].wav")):
            som, taxa = sf.read(w, dtype="float64")
            f = w.with_suffix(".flac")
            sf.write(f, som, taxa, subtype="PCM_24")
            z.write(f, f"{pasta.name}/{f.name}")
            f.unlink()
    shutil.copyfile(provisorio, pronto)
    provisorio.unlink()
    return pronto


def main() -> None:
    args = sys.argv[1:]
    destino = Path(args.pop(args.index("--entrega") + 1)) if "--entrega" in args else None
    semente = int(args.pop(args.index("--semente") + 1)) if "--semente" in args else 7
    numeros = args[0].split(",")
    if "--texto" in args:
        for n in numeros:
            print("\n".join(f"[{i:02d}] {extenso(falado(f))}" for i, f in enumerate(cenas(n)[1], 1)))
        return
    refazer = {int(a) for a in args[1:] if a.isdigit()}
    if destino:
        # Sessão que caiu no meio: o que já foi entregue não é feito de novo.
        for n in [n for n in numeros if (destino / f"{cenas(n)[0]}.zip").exists()]:
            print("já estava pronto:", cenas(n)[0], flush=True)
            numeros.remove(n)
        if not numeros:
            return
    comeco, soma = time.time(), 0.0
    m = carrega()
    print(f"Modelo pronto em {time.time() - comeco:.0f} s", flush=True)
    comeco = time.time()
    if destino:
        for n in numeros:
            pasta, segundos = narra(m, n, refazer, semente)
            soma += segundos
            print("Guardado em", entrega(pasta, destino), flush=True)
        gasto = time.time() - comeco
        print(f"\nTOTAL: {soma / 60:.1f} min de áudio em {gasto / 60:.1f} min. Cada minuto de áudio levou {gasto / soma:.2f} min.", flush=True)
        return
    for n in numeros:
        # Sem cenas escolhidas, refaz o vídeo inteiro.
        narra(m, n, refazer or set(range(1, 1000)), semente)


if __name__ == "__main__":
    main()
