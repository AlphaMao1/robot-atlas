"""Download reviewed official resources, validate image bytes, and audit local coverage."""
import io, json, re, sys
from pathlib import Path
import xml.etree.ElementTree as ET
from PIL import Image
from importlib.machinery import SourceFileLoader

ROOT = Path(__file__).resolve().parents[1]
resources = SourceFileLoader('logo_resources', str(Path(__file__).with_name('logo-resources.py'))).load_module()
# Each CDN URL below is explicitly declared by the corresponding official homepage.
ADDITIONS = {
 'tuopu': ('logo', 'https://www.tuopu.com/wp-content/uploads/2023/05/LOGO-03-1.png'),
 'harmonic-drive-systems': ('logo', 'https://www.hds.co.jp/Portals/0/files/common/images/logo_blue.png'),
 'general-intuition': ('official site icon', 'https://cdn.prod.website-files.com/68b73cd966b9c097c35f357b/68d31bc35b8d5b398f8aa81a_256x256_webclip_general_intuition.png'),
 'linkerhand': ('official favicon', 'https://www.linkerhand.com/favicon.ico'),
 'galaxea-ai': ('logo', 'https://www.galaxea-ai.com/images/logo/logo005.png'),
 'spirit-ai': ('logo', 'https://www.spirit-ai.com/templates/dist/images/logo.svg'),
 'dyna-robotics': ('official site icon', 'https://www.dyna.co/apple-icon.png'),
 'covariant': ('logo', 'https://covariant.ai/covariant-c.svg'),
 'intrinsic': ('official site icon', 'https://cdn.prod.website-files.com/65ef6590d3b13c549fc95d9b/66171366b35d848d5b87d141_favicon-256x256.png'),
 'toyota': ('official site icon', 'https://global.toyota/apple-touch-icon-precomposed.png'),
 'ai2-robotics': ('official site icon', 'https://ai2robotics.com/wp-content/uploads/2023/11/cropped-fav-192x192.png'),
 'x2-robotics': ('official favicon', 'https://x2robot.com/api/images/file/logo.svg'),
 'genesis-ai': ('official site icon', 'https://www.datocms-assets.com/199265/1790235967-genesis-favicon.png?auto=format&h=192&w=192'),
}

def parse_assignment(path, name):
 return json.loads(path.read_text(encoding='utf-8-sig').split(name+'=',1)[1].strip().rstrip(';'))

def verify(path):
 if path.suffix == '.svg':
  root = ET.parse(path).getroot()
  assert root.tag.endswith('svg'), 'not SVG'
  assert not any(x.tag.endswith('script') for x in root.iter()), 'script in SVG'
  return 'SVG'
 with Image.open(path) as im:
  im.verify()
 with Image.open(path) as im:
  assert im.width > 1 and im.height > 1, 'empty image'
  return f'{im.width}x{im.height} {im.format}'

def add_backing(company, path):
 # Preserve the official white artwork and give it a visible neutral backing.
 if company == 'dyna-robotics':
  with Image.open(path) as im:
   im = im.convert('RGBA')
   background = Image.new('RGBA', im.size, '#202731')
   background.alpha_composite(im); background.save(path)
 if company == 'spirit-ai':
  svg = path.read_text(encoding='utf-8')
  if 'data-atlas-backing' not in svg:
   end = svg.index('>') + 1
   svg = svg[:end]+'<rect data-atlas-backing="true" width="103" height="42" fill="#202731"/>'+svg[end:]
   path.write_text(svg, encoding='utf-8')

if __name__ == '__main__':
 logos = parse_assignment(ROOT/'logos.js', 'window.LOGOS')
 companies = parse_assignment(ROOT/'data.js', 'window.ATLAS')['companies']
 evidence = []
 if '--download' in sys.argv:
  for company, (kind, url) in ADDITIONS.items():
   if company in logos:
    continue
   try:
    data, final, mime = resources.fetch(url)
    if 'svg' in mime or data.lstrip().startswith(b'<svg') or b'<svg' in data[:300]:
     path = ROOT/'logos'/f'{company}.svg'; ET.fromstring(data)
     path.write_bytes(data)
    else:
     image = Image.open(io.BytesIO(data)); image.load()
     path = ROOT/'logos'/f'{company}.png'
     image.convert('RGBA').save(path)
    add_backing(company, path)
    details = verify(path); logos[company] = path.relative_to(ROOT).as_posix()
    evidence.append((company, kind, url, details))
    print('ADDED', company, details, flush=True)
   except Exception as error:
    print('SKIP', company, str(error), flush=True)
 failures=[]
 for company, file in list(logos.items()):
  try: verify(ROOT/file)
  except Exception as error:
   failures.append((company, file, str(error))); del logos[company]
 if '--download' in sys.argv:
  (ROOT/'logos.js').write_text('/* Local official logo and site-icon resources; see docs/3d/logo-audit.md. */\nwindow.LOGOS='+json.dumps(logos,ensure_ascii=False)+';\n', encoding='utf-8', newline='\r\n')
 missing = [c for c in companies if c['id'] not in logos]
 evidence = [(company, kind, url, verify(ROOT/logos[company])) for company,(kind,url) in ADDITIONS.items() if company in logos]
 report = ['# Company logo audit', '', 'Verified: 2026-10-18', '', f'- Company records: {len(companies)}', f'- Valid local mappings: {len(logos)} ({len(logos)/len(companies):.1%})', f'- Name-initial fallback: {len(missing)}', f'- Broken mappings removed: {len(failures)}', '', '## Added official resources', '', 'Official homepage declarations were inspected before downloading. Official site icons are identified explicitly. Existing valid assets were preserved. Downloaded raster images were decoded and stored as PNG; SVGs were parsed and checked for scripts. Every mapped local image was validated.', '', '| Company ID | Resource | Source | Validation |', '|---|---|---|---|']
 report += [f'| {c} | {kind} | {url} | {details} |' for c,kind,url,details in evidence]
 report += ['', 'Dyna and Spirit AI use a neutral dark backing to keep their official white artwork visible on the light interface.', '', '## Remaining name-initial fallbacks', '']
 report += [f'- {c["name"]} (`{c["id"]}`)' for c in missing]
 report += ['', '## Invalid mappings', ''] + ([f'- {c}: {file} ({error})' for c,file,error in failures] or ['None.'])
 if '--download' in sys.argv:
  (ROOT/'docs/3d/logo-audit.md').write_text('\n'.join(report)+'\n',encoding='utf-8', newline='\r\n')
 print(json.dumps({'companies':len(companies),'valid':len(logos),'missing':len(missing),'broken':failures}, ensure_ascii=False))
