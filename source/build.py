"""Build the standalone web game. No dependencies."""
from pathlib import Path
p=Path(__file__).resolve().parent
html=(p/'shell.html').read_text(encoding='utf-8')
for k,f in [('CSS','styles.css'),('ENGINE','engine.js'),('APP','app.js')]:
    html=html.replace('/*__'+k+'__*/',(p/f).read_text(encoding='utf-8'))
out=p.parent/'index.html'
out.write_text(html,encoding='utf-8')
print(out)
