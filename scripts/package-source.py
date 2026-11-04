"""Create a reproducible source handoff without dependencies, builds or secrets."""
from pathlib import Path
import sys
from zipfile import ZipFile, ZIP_DEFLATED
root=Path(__file__).resolve().parents[1]
target=Path(sys.argv[1]).resolve() if len(sys.argv)>1 else root/'public/placement-path-antigravity.zip'
target.parent.mkdir(parents=True,exist_ok=True)
excluded={'node_modules','dist','.git','.openai','.cache','__pycache__','.sites-runtime'}
with ZipFile(target,'w',ZIP_DEFLATED,compresslevel=6) as z:
    for path in sorted(root.rglob('*')):
        rel=path.relative_to(root)
        if not path.is_file() or any(x in excluded for x in rel.parts): continue
        if path.name.startswith('.env') and path.name!='.env.example': continue
        if path.resolve()==target.resolve(): continue
        if path.suffix=='.zip' and str(rel)!='public/runtime/python_stdlib.zip': continue
        if path.suffix in {'.log','.pyc'}: continue
        z.write(path,'placement-path/'+str(rel))
with ZipFile(target) as z:
    assert z.testzip() is None
    for name in ['package.json','.env.example','server/index.js','client/src/Homepage.jsx','ANTIGRAVITY_PROMPT.md','public/runtime/python_stdlib.zip','client/src/DriveTracking.jsx','shared/driveTracking.js','shared/registrationWorkbook.js','CHANGES-DRIVE-TRACKING.md']:
        assert 'placement-path/'+name in z.namelist(),name
    assert not any('/.env' in n and not n.endswith('.env.example') for n in z.namelist())
print(f'{target.name}: {len(z.namelist())} files, {target.stat().st_size:,} bytes; verified')
