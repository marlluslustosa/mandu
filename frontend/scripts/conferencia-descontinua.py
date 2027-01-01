# Referências da regressão descontínua, pelo pacote rdrobust dos próprios autores do método (em Python).
# Uso, na pasta frontend: python scripts/conferencia-descontinua.py
import json, os
import numpy as np, pandas as pd, rdrobust as rd
d = pd.read_csv(os.path.join(os.path.dirname(rd.__file__), 'data', 'rdrobust_RDsenate.csv'))[['margin', 'vote']].dropna().reset_index(drop=True)
x = d.margin.round(4); y = d.vote.round(4)
t = ((x >= 0) ^ (np.arange(len(x)) % 7 == 0)).astype(int)
out = lambda r: dict(h=float(r.bws.iloc[0, 0]), b=float(r.bws.iloc[1, 0]), coef=[float(v) for v in r.coef.iloc[:, 0]], se=[float(v) for v in r.se.iloc[:, 0]], n=[int(v) for v in r.N_h])
xr = x.round(0)
ref = dict(sharp=out(rd.rdrobust(y, x)), fuzzy=out(rd.rdrobust(y, x, fuzzy=t)), ties=out(rd.rdrobust(y, xr)), cut=out(rd.rdrobust(y, x, c=5)))
json.dump(dict(x=list(x), y=list(y), t=[int(v) for v in t], ref=ref), open('tests/golden/_descontinua.json', 'w'))
print(json.dumps(ref, indent=0))
