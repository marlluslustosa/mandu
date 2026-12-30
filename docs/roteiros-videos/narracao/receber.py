"""Recebe os zips feitos no Colab: põe as cenas em audio/<roteiro>/NN.wav, prontas para tempos.py e gravar.mjs.

Uso: <python com soundfile> receber.py <arquivo.zip> [<arquivo.zip>...]
"""
import io, json, re, sys, zipfile
from pathlib import Path
import soundfile as sf

AUDIO = Path(__file__).resolve().parent.parent / "audio"


def recebe(z: zipfile.ZipFile) -> None:
    feitos = set()
    for nome in z.namelist():
        if nome.endswith(".zip"):
            recebe(zipfile.ZipFile(io.BytesIO(z.read(nome))))
        elif m := re.fullmatch(r"(\d\d-[\w-]+)/(\d\d\.flac|duracoes\.json)", nome):
            pasta = AUDIO / m[1]
            pasta.mkdir(parents=True, exist_ok=True)
            if m[2].endswith(".json"):
                (pasta / m[2]).write_text(json.dumps(json.loads(z.read(nome))))
            else:
                som, taxa = sf.read(io.BytesIO(z.read(nome)), dtype="float64")
                sf.write(pasta / m[2].replace(".flac", ".wav"), som, taxa, subtype="PCM_24")
            feitos.add(m[1])
    for f in sorted(feitos):
        print("recebido", f, len(list((AUDIO / f).glob("[0-9][0-9].wav"))), "cenas")


for arquivo in sys.argv[1:]:
    recebe(zipfile.ZipFile(arquivo))
