"""Rebuild the standalone page. No network or package installation needed."""
from pathlib import Path
base = Path(__file__).resolve().parent
def read(name):
    return (base/'src'/name).read_text(encoding='utf-8')
def build():
    page = read('page.html').replace('/*STYLE*/',read('style.css')).replace('<!--ART-->',read('art.svg')).replace('/*CODE*/','\n'.join(read(n) for n in ['interests.js','storage.js','core.js','profiles.js','practice.js','explore.js','ui.js','lab.js','tutor.js'])+'\nrender();')
    (base/'index.html').write_text(page,encoding='utf-8')
if __name__=='__main__':
    build()
