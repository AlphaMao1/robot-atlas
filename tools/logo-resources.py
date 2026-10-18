"""Inspect official website image declarations; no third-party logo services."""
import concurrent.futures, json, re, urllib.request, sys
from html.parser import HTMLParser
from urllib.parse import urljoin

SITES = {
 'ai2-robotics': 'https://ai2robotics.com/',
 'x2-robotics': 'https://x2robot.com/',
 'genesis-ai': 'https://www.genesis.ai/',
 'tesla-optimus': 'https://www.tesla.com/',
 'tuopu': 'https://www.tuopu.com/',
 'schaeffler': 'https://www.schaeffler.com/',
 'harmonic-drive-systems': 'https://www.hds.co.jp/',
 'general-intuition': 'https://www.generalintuition.com/',
 'linkerhand': 'https://www.linkerhand.com/',
 'galaxea-ai': 'https://www.galaxea-ai.com/',
 'spirit-ai': 'https://www.spirit-ai.com/',
 'dyna-robotics': 'https://www.dyna.co/',
 'sunday-robotics': 'https://www.sunday.ai/',
 'covariant': 'https://covariant.ai/',
 'intrinsic': 'https://www.intrinsic.ai/',
 'dh-robotics': 'https://www.dh-robotics.com/',
 'toyota': 'https://global.toyota/',
 'schunk': 'https://schunk.com/',
 'inovance': 'https://www.inovance.com/',
 'estun': 'https://www.estun.com/',
}

def fetch(url):
 req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
 with urllib.request.urlopen(req, timeout=18) as r:
  return r.read(), r.url, r.headers.get('Content-Type', '')

class Images(HTMLParser):
 def __init__(self):
  super().__init__(); self.items = []
 def handle_starttag(self, tag, attrs):
  a = dict(attrs)
  if tag == 'link' and 'icon' in a.get('rel', ''):
   self.items.append(('icon', a.get('href', '')))
  if tag == 'img' and 'logo' in str(a).lower():
   self.items.append(('logo', a.get('src', a.get('data-src', ''))))

def inspect(pair):
 company, url = pair
 try:
  data, final, mime = fetch(url)
  parser = Images(); parser.feed(data.decode('utf-8', 'replace'))
  return {'id': company, 'page': final, 'assets': [(kind, urljoin(final, src)) for kind, src in parser.items if src][:12]}
 except Exception as e:
  return {'id': company, 'error': str(e)}

if __name__ == '__main__':
 with concurrent.futures.ThreadPoolExecutor(max_workers=3) as pool:
  for result in pool.map(inspect, [(k,v) for k,v in SITES.items() if len(sys.argv)==1 or k in sys.argv[1:]]):
   print(json.dumps(result, ensure_ascii=False), flush=True)
