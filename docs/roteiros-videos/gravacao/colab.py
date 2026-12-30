"""Grava no Google Colab os vídeos cuja voz já está pronta: prepara a ferramenta, abre-a e chama gravar.mjs.

Uso: <python com soundfile> colab.py <números, separados por vírgula> --voz <pasta dos zips da narração> --saida <pasta dos vídeos>
O que gravar.mjs diz de cada cena fica em <saida>/<roteiro>.txt, para conferir atrasos.
"""
import hashlib, os, re, shutil, subprocess, sys, tarfile, time, urllib.request
from pathlib import Path

AQUI = Path(__file__).resolve().parent
RAIZ, SITE = AQUI.parent, AQUI.parents[2] / "frontend"
NODE, PORTA = Path.home() / ".mandu-node", 5187
ENDERECO = f"http://127.0.0.1:{PORTA}/"


def roda(*c, pasta=SITE) -> None:
    """Quieto quando dá certo; quando dá errado, mostra o fim do que o programa disse."""
    r = subprocess.run([str(x) for x in c], cwd=pasta, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True)
    if r.returncode:
        sys.exit(f"{r.stdout[-3000:]}\nNão deu certo: {' '.join(map(str, c))}")


def pega_node() -> None:
    """O Node do Colab muda de versão sem aviso; aqui é sempre o 22, conferido pela soma publicada."""
    if not (NODE / "bin/node").exists():
        base = "https://nodejs.org/dist/latest-v22.x/"
        somas = urllib.request.urlopen(base + "SHASUMS256.txt").read().decode()
        soma, nome = re.search(r"^(\w{64})\s+(node-v[\d.]+-linux-x64\.tar\.gz)$", somas, re.M).groups()
        pacote = Path(f"{NODE}.tar.gz")
        urllib.request.urlretrieve(base + nome, pacote)
        if hashlib.sha256(pacote.read_bytes()).hexdigest() != soma:
            sys.exit("O Node baixado veio diferente do publicado. Aperte de novo.")
        with tarfile.open(pacote) as t:
            t.extractall(f"{NODE}.parte", filter="data")
        shutil.rmtree(NODE, ignore_errors=True)
        next(Path(f"{NODE}.parte").iterdir()).rename(NODE)
        shutil.rmtree(f"{NODE}.parte")
        pacote.unlink()
    os.environ["PATH"] = f"{NODE}/bin:{os.environ['PATH']}"


def prepara() -> None:
    pronto = SITE / "dist/.pronto-para-gravar"
    pega_node()
    if pronto.exists():
        return
    print("Baixando o que o Mandu usa...", flush=True)
    roda("npm", "ci", "--no-audit", "--no-fund")
    print("Montando o Mandu...", flush=True)
    roda("npm", "run", "build")
    # Os mesmos lugares em que gravar.mjs procura; sem nenhum, ele usa o do Playwright.
    if not any(Path(p).exists() for p in ("/usr/bin/google-chrome-stable", "/usr/bin/chromium", "/opt/pw-browsers/chromium")):
        print("Instalando o navegador da gravação...", flush=True)
        roda("npx", "playwright", "install", "--with-deps", "chromium")
    pronto.touch()


def no_ar() -> bool:
    try:
        return b"Mandu" in urllib.request.urlopen(ENDERECO, timeout=2).read()
    except OSError:
        return False


def main() -> None:
    a = sys.argv[1:]
    voz, saida = (Path(a.pop(a.index(x) + 1)) for x in ("--voz", "--saida"))
    numeros = [n.zfill(2) for n in a[0].split(",")]
    zips = {n: next(iter(sorted(voz.glob(f"{n}-*.zip"))), None) for n in numeros}
    if sem := [n for n in numeros if not zips[n]]:
        sys.exit(f"Ainda não há voz para: {', '.join(sem)}. Rode o passo 2 com esses números.")
    # Já gravado com a voz que está na pasta: se o Colab caiu, segue do ponto em que parou.
    for n in [n for n in numeros if (v := saida / f"{zips[n].stem}.mp4").exists() and v.stat().st_mtime >= zips[n].stat().st_mtime]:
        print("já estava gravado:", zips[n].stem, flush=True)
        numeros.remove(n)
    if not numeros:
        return
    prepara()
    saida.mkdir(parents=True, exist_ok=True)
    os.environ["PLSWEB_URL"] = ENDERECO
    servidor = None
    if not no_ar():
        servidor = subprocess.Popen(["node", "node_modules/vite/bin/vite.js", "preview", "--host", "127.0.0.1", "--port", str(PORTA), "--strictPort"], cwd=SITE, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    try:
        for _ in range(60):
            if no_ar():
                break
            time.sleep(1)
        else:
            sys.exit("O Mandu não abriu para a gravação.")
        falhou = [n for n in numeros if not grava(n, zips[n], saida)]
    finally:
        if servidor:
            servidor.terminate()
    if falhou:
        sys.exit(f"Com falha: {', '.join(falhou)}.")


def grava(n: str, pacote: Path, saida: Path) -> bool:
    roda(sys.executable, RAIZ / "narracao/receber.py", pacote)
    roda(sys.executable, AQUI / "tempos.py", n)
    print(f"Gravando o vídeo {int(n)}. Leva o tempo do vídeo e mais um pouco...", flush=True)
    inicio, linhas = time.time(), []
    p = subprocess.Popen(["node", "gravar.mjs", str(int(n))], cwd=AQUI, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True)
    for linha in p.stdout:
        linhas.append(linha)
        print(linha, end="", flush=True)
    certo = p.wait() == 0
    nome = pacote.stem
    tudo = "".join(linhas)
    atrasos = [float(x) for x in re.findall(r"atrasado ([\d.]+) s", tudo)]
    resumo = f"RESUMO {nome}: {(time.time() - inicio) / 60:.1f} min para gravar, {len(atrasos)} atraso(s) acima de 1,2 s" + (f", o maior de {max(atrasos)} s" if atrasos else "") + f", {tudo.count('ESTOUROU')} cena(s) mais longa(s) que a voz, {len(os.sched_getaffinity(0))} processadores"
    print(resumo, flush=True)
    (saida / f"{nome}.txt").write_text(tudo + resumo + "\n")
    if certo:
        for f in (RAIZ / "video").glob(f"{nome}.*"):
            shutil.copyfile(f, saida / f"{f.name}.parte")
            (saida / f"{f.name}.parte").replace(saida / f.name)
    return certo


if __name__ == "__main__":
    main()
